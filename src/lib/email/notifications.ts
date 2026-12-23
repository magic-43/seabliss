import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { DEFAULT_ADMIN_EMAIL, sendResendEmail, type SendEmailResult } from './resend'
import {
  buildAdminBookingAlertEmail,
  buildBookingApprovedEmail,
  buildBookingSubmittedEmail,
  buildPaymentRejectedEmail,
  type BookingEmailData,
} from './templates'
import type { PaymentMethod } from '@/lib/types/database.types'

const DEFAULT_SITE_URL = 'https://www.seablissbeachresort.org'

interface BookingWithRelations {
  id: string
  reference_number: string
  guest_name: string
  guest_email: string
  guest_phone: string
  adult_guests: number
  child_guests: number
  check_in: string
  check_out: string
  nights: number
  rate_per_night: number
  extra_person_fee: number
  extra_persons: number
  security_deposit: number
  subtotal: number
  total_amount: number
  payment_option: 'full' | 'half'
  amount_paid: number
  remaining_balance: number
  status: string
  rooms: { name: string } | null
  payment_submissions?: Array<{
    id: string
    payment_method: PaymentMethod
    amount_claimed: number
    review_status: string
    rejection_reason: string | null
    created_at: string
  }>
}

async function loadEmailContextByBookingId(bookingId: string) {
  const supabase = createAdminClient()
  const [{ data: booking, error: bookingError }, { data: settings }] = await Promise.all([
    supabase
      .from('bookings')
      .select('*, rooms(name), payment_submissions(id, payment_method, amount_claimed, review_status, rejection_reason, created_at)')
      .eq('id', bookingId)
      .maybeSingle(),
    supabase
      .from('resort_settings')
      .select('check_in_time, check_out_time, address, contact_phone, contact_email')
      .eq('id', 1)
      .maybeSingle(),
  ])

  if (bookingError || !booking) {
    console.error('[email] Could not load booking for email notification:', bookingError)
    return null
  }

  return { booking: booking as unknown as BookingWithRelations, settings }
}

async function loadEmailContextByReference(referenceNumber: string) {
  const supabase = createAdminClient()
  const [{ data: booking, error: bookingError }, { data: settings }] = await Promise.all([
    supabase
      .from('bookings')
      .select('*, rooms(name), payment_submissions(id, payment_method, amount_claimed, review_status, rejection_reason, created_at)')
      .eq('reference_number', referenceNumber)
      .maybeSingle(),
    supabase
      .from('resort_settings')
      .select('check_in_time, check_out_time, address, contact_phone, contact_email')
      .eq('id', 1)
      .maybeSingle(),
  ])

  if (bookingError || !booking) {
    console.error('[email] Could not load booking by reference:', bookingError)
    return null
  }

  return { booking: booking as unknown as BookingWithRelations, settings }
}

function toBookingEmailData(
  booking: BookingWithRelations,
  settings: {
    check_in_time: string
    check_out_time: string
    address: string | null
    contact_phone: string | null
    contact_email: string | null
  } | null,
  overrides?: {
    submittedAmount?: number
    paymentMethod?: PaymentMethod
    rejectionReason?: string | null
  }
): BookingEmailData {
  const latestSubmission = [...(booking.payment_submissions ?? [])].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
  )[0]

  return {
    referenceNumber: booking.reference_number,
    guestName: booking.guest_name,
    guestEmail: booking.guest_email,
    guestPhone: booking.guest_phone,
    roomName: booking.rooms?.name ?? 'Seabliss Accommodation',
    checkIn: booking.check_in,
    checkOut: booking.check_out,
    nights: booking.nights,
    adultGuests: booking.adult_guests,
    childGuests: booking.child_guests,
    ratePerNight: booking.rate_per_night,
    extraPersons: booking.extra_persons,
    extraPersonFee: booking.extra_person_fee,
    securityDeposit: booking.security_deposit,
    subtotal: booking.subtotal,
    totalAmount: booking.total_amount,
    amountPaid: booking.amount_paid,
    remainingBalance: booking.remaining_balance,
    paymentOption: booking.payment_option,
    submittedAmount: overrides?.submittedAmount ?? latestSubmission?.amount_claimed,
    paymentMethod: overrides?.paymentMethod ?? latestSubmission?.payment_method,
    rejectionReason: overrides?.rejectionReason ?? latestSubmission?.rejection_reason,
    checkInTime: settings?.check_in_time,
    checkOutTime: settings?.check_out_time,
    resortAddress: settings?.address,
    resortPhone: settings?.contact_phone,
    resortEmail: settings?.contact_email,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL,
  }
}

/**
 * Fires after a guest uploads their payment proof.
 * Never throws so booking submission cannot fail due to email provider issues.
 */
export async function notifyBookingProofSubmitted(
  bookingId: string,
  submission: { paymentMethod: PaymentMethod; amountClaimed: number }
): Promise<void> {
  try {
    const context = await loadEmailContextByBookingId(bookingId)
    if (!context) return

    const emailData = toBookingEmailData(context.booking, context.settings, {
      paymentMethod: submission.paymentMethod,
      submittedAmount: submission.amountClaimed,
    })

    const guestEmail = buildBookingSubmittedEmail(emailData)
    const adminEmail = buildAdminBookingAlertEmail(emailData)
    const adminRecipient = process.env.RESEND_ADMIN_NOTIFY_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL

    await Promise.allSettled([
      sendResendEmail({
        to: emailData.guestEmail,
        subject: guestEmail.subject,
        html: guestEmail.html,
        text: guestEmail.text,
      }),
      sendResendEmail({
        to: adminRecipient,
        subject: adminEmail.subject,
        html: adminEmail.html,
        text: adminEmail.text,
        replyTo: emailData.guestEmail,
      }),
    ])
  } catch (error) {
    console.error('[email] notifyBookingProofSubmitted failed:', error)
  }
}

/**
 * Fires after an admin approves or rejects a payment submission.
 * Never throws so admin review cannot fail due to email provider issues.
 */
export async function notifyPaymentReviewed(
  paymentSubmissionId: string,
  decision: 'approved' | 'rejected',
  rejectionReason?: string
): Promise<void> {
  try {
    const supabase = createAdminClient()
    const { data: submission, error } = await supabase
      .from('payment_submissions')
      .select('booking_id, payment_method, amount_claimed, rejection_reason')
      .eq('id', paymentSubmissionId)
      .maybeSingle()

    if (error || !submission) {
      console.error('[email] Could not look up reviewed payment submission:', error)
      return
    }

    const context = await loadEmailContextByBookingId(submission.booking_id)
    if (!context) return

    const emailData = toBookingEmailData(context.booking, context.settings, {
      paymentMethod: submission.payment_method,
      submittedAmount: submission.amount_claimed,
      rejectionReason: rejectionReason ?? submission.rejection_reason,
    })

    const rendered = decision === 'approved'
      ? buildBookingApprovedEmail(emailData)
      : buildPaymentRejectedEmail(emailData)

    await sendResendEmail({
      to: emailData.guestEmail,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    })
  } catch (error) {
    console.error('[email] notifyPaymentReviewed failed:', error)
  }
}

/**
 * Allows admins to resend the appropriate guest email (Confirmed Voucher or Quotation Summary) on demand.
 */
export async function resendGuestBookingEmail(
  referenceNumber: string
): Promise<SendEmailResult & { emailType?: 'confirmation' | 'quotation' }> {
  const context = await loadEmailContextByReference(referenceNumber)
  if (!context) {
    return { sent: false, error: 'Reservation could not be found.' }
  }

  const emailData = toBookingEmailData(context.booking, context.settings)
  const isConfirmed = context.booking.status === 'approved' || context.booking.status === 'completed'

  const rendered = isConfirmed
    ? buildBookingApprovedEmail(emailData)
    : buildBookingSubmittedEmail(emailData)

  const result = await sendResendEmail({
    to: emailData.guestEmail,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
  })

  return {
    ...result,
    emailType: isConfirmed ? 'confirmation' : 'quotation',
  }
}
