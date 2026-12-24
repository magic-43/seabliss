import Link from 'next/link'
import { CheckCircle2, ShieldCheck, Phone, Home, RefreshCw, Mail } from 'lucide-react'
import { PricingBreakdown } from '@/components/public/reservation/booking-summary'
import BookingReferenceBox from '@/components/public/reservation/booking-reference-box'
import PrintQuotationButton from '@/components/public/reservation/print-quotation-button'
import { getOwnedReservation } from '@/lib/public/reservation-data'
import { getPublicResortData } from '@/lib/public/data'
import { formatStayTime, getContactLinks } from '@/lib/public/content'
import { formatDate, formatPeso } from '@/lib/format'

export const metadata = {
  title: 'Official Reservation Summary & Quotation | Seabliss Beach Resort',
  robots: { index: false, follow: false },
  alternates: { canonical: '/reserve/confirmation' },
}

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const flowId = typeof params.request === 'string' ? params.request : ''
  const { settings } = await getPublicResortData()
  const links = getContactLinks(settings)

  let booking
  try {
    booking = await getOwnedReservation(flowId)
  } catch {
    booking = null
  }

  if (!booking || !booking.submitted) {
    return (
      <main id="public-content" tabIndex={-1} className="public-confirmation-page">
        <div className="public-container">
          <div className="public-confirmation-receipt-card public-confirmation-empty text-center">
            <span className="public-eyebrow">YOUR REQUEST</span>
            <h1>
              {booking ? 'Payment Proof Is Still Needed' : 'Your Submission Details Are Private'}
            </h1>
            <p className="public-confirmation-message">
              {booking
                ? 'Your booking request is recorded, but no pending or approved payment proof is available. Continue in the original browser to submit or check your receipt.'
                : 'Open this page in the browser used for your request. Its private access expires after 24 hours. Contact management with your booking reference if you need help.'}
            </p>
            <div className="public-confirmation-actions">
              {booking && (
                <Link
                  href={'/reserve?request=' + encodeURIComponent(flowId)}
                  className="public-button public-button-teal"
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  <span>Resume Payment</span>
                </Link>
              )}
              <a href={links.management} className="public-button public-button-outline">
                Contact Management
              </a>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const isApproved = booking.paymentReviewStatus === 'approved'
  const checkInTime = (settings?.check_in_time ? formatStayTime(settings.check_in_time) : null) ?? '2:00 PM'
  const checkOutTime = (settings?.check_out_time ? formatStayTime(settings.check_out_time) : null) ?? '12:00 PM'
  const methodLabel =
    booking.paymentMethod === 'gcash'
      ? 'GCash'
      : booking.paymentMethod === 'bank_transfer'
        ? 'Bank Transfer'
        : 'Online Transfer'
  const submittedAmount = booking.submittedAmount ?? booking.pricing.amountDue
  const expectedRemaining = isApproved
    ? booking.remainingBalance
    : Math.max(0, booking.pricing.totalAmount - submittedAmount)
  const adultLabel = `${booking.adultGuests} ${booking.adultGuests === 1 ? 'Adult' : 'Adults'}`
  const childLabel =
    booking.childGuests > 0
      ? `, ${booking.childGuests} ${booking.childGuests === 1 ? 'Child' : 'Children'}`
      : ''
  const nightsLabel = `${booking.pricing.nights} ${booking.pricing.nights === 1 ? 'Night' : 'Nights'}`

  return (
    <main id="public-content" tabIndex={-1} className="public-confirmation-page">
      <div className="public-container">
        <div className="public-confirmation-receipt-card">
          {/* Centered acknowledgement with checkmark */}
          <div className="public-confirmation-head text-center">
            <div className="public-confirmation-icon-wrap" aria-hidden="true">
              <CheckCircle2 size={36} />
            </div>
            <h1 className="public-confirmation-title">
              {isApproved
                ? 'Your Coastal Escape Is Confirmed!'
                : 'Booking Request & Quotation Received!'}
            </h1>
            <p className="public-confirmation-message">
              Dear <strong className="text-[#0c2836]">{booking.guestName}</strong>,{' '}
              {isApproved
                ? 'great news! Our management team has verified your payment and officially confirmed your reservation at Seabliss Beach Resort. Please present this confirmation and your booking reference upon arrival.'
                : `thank you for choosing Seabliss Beach Resort. We have received your reservation request and payment proof via ${methodLabel}. Below is your official booking reference and itemized stay quotation for your records.`}
            </p>
            <div className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-[#195b6d]/20 bg-[#195b6d]/5 px-4 py-1.5 text-xs font-medium text-[#195b6d]">
              <Mail size={14} className="shrink-0" aria-hidden="true" />
              <span>
                A copy of this official summary has also been emailed to{' '}
                <strong className="font-semibold text-[#0c2836]">{booking.guestEmail}</strong>
              </span>
            </div>
          </div>

          {/* Reference Card with selectable code & copy button */}
          <div className="public-confirmation-ref-box text-center">
            <span className="public-ref-label">
              {isApproved ? 'CONFIRMED BOOKING REFERENCE' : 'YOUR BOOKING REFERENCE'}
            </span>
            <BookingReferenceBox referenceNumber={booking.referenceNumber} />
            <p className="public-ref-hint">
              {isApproved
                ? 'Status: Confirmed · Valid for Check-In'
                : 'Please save this reference code for your records and check-in verification.'}
            </p>
          </div>

          {/* Guest Details Section (right under Booking Reference, before Stay Summary) */}
          <div className="public-confirmation-details-box">
            <h3 className="public-details-box-title">Guest Details</h3>
            <dl className="public-review-details">
              <div>
                <dt>Name</dt>
                <dd>
                  <strong className="text-[#0c2836]">{booking.guestName}</strong>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{booking.guestEmail}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{booking.guestPhone}</dd>
              </div>
            </dl>
          </div>

          {/* Payment Status Banner */}
          <div className="public-confirmation-status-banner">
            <div className="public-status-icon" aria-hidden="true">
              <ShieldCheck size={22} />
            </div>
            <div className="public-status-text">
              <h2>
                {isApproved
                  ? 'Payment Verified & Booking Confirmed'
                  : 'Pending Payment Verification'}
              </h2>
              <p>
                {isApproved
                  ? 'Your payment proof has been verified by management and your accommodation is confirmed.'
                  : 'Our reservations team is verifying your uploaded payment receipt and will email your official confirmed voucher once approved.'}
              </p>
            </div>
          </div>

          {/* Official Quotation & Stay Summary */}
          <div className="public-confirmation-details-box">
            <h3 className="public-details-box-title">
              {isApproved ? 'Confirmed Stay & Payment Summary' : 'Official Quotation & Stay Summary'}
            </h3>
            <dl className="public-review-details">
              <div>
                <dt>Accommodation</dt>
                <dd><strong>{booking.roomName}</strong></dd>
              </div>
              <div>
                <dt>Guests &amp; Duration</dt>
                <dd>
                  {adultLabel}
                  {childLabel} ({nightsLabel})
                </dd>
              </div>
              <div>
                <dt>Check-In</dt>
                <dd>
                  {formatDate(booking.checkIn)} ({checkInTime})
                </dd>
              </div>
              <div>
                <dt>Check-Out</dt>
                <dd>
                  {formatDate(booking.checkOut)} ({checkOutTime})
                </dd>
              </div>
              <div>
                <dt>Payment Method</dt>
                <dd>{methodLabel}</dd>
              </div>
            </dl>

            <div className="public-confirmation-pricing-wrap">
              <PricingBreakdown pricing={booking.pricing} />

              <div className="mt-4 space-y-2 border-t border-[#d7ccbd] pt-4 text-sm">
                <div className="flex items-baseline justify-between gap-4 text-emerald-800">
                  <span className="font-semibold">
                    {isApproved
                      ? 'Verified Payment Received'
                      : booking.paymentOption === 'half'
                        ? '50% Down Payment Submitted (Under Review)'
                        : 'Payment Submitted (Under Review)'}
                  </span>
                  <strong className="tabular-nums">
                    {formatPeso(isApproved ? booking.amountPaid : submittedAmount)}
                  </strong>
                </div>
                <div className="flex items-baseline justify-between gap-4 text-[#0c2836]">
                  <span className="font-semibold">
                    {isApproved ? 'Remaining Balance Due' : 'Remaining Balance After Verification'}
                  </span>
                  <strong className="tabular-nums">
                    {expectedRemaining <= 0
                      ? `${formatPeso(0)} (Paid in Full)`
                      : formatPeso(expectedRemaining)}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Follow-up Sequence: What Happens Next */}
          <div className="public-confirmation-steps-box">
            <h3 className="public-steps-box-title">
              {isApproved ? 'Arrival & Check-In Information' : 'What Happens Next'}
            </h3>
            <div className="public-next-steps-list">
              {!isApproved && (
                <div className="public-next-step-item">
                  <div className="public-step-badge" aria-hidden="true">1</div>
                  <div>
                    <h4>Management Verification</h4>
                    <p>Our team verifies your submitted payment proof against bank or GCash records.</p>
                  </div>
                </div>
              )}

              <div className="public-next-step-item">
                <div className="public-step-badge" aria-hidden="true">{isApproved ? '1' : '2'}</div>
                <div>
                  <h4>{isApproved ? 'Official Voucher on File' : 'Official Email Confirmation'}</h4>
                  <p>
                    {isApproved
                      ? `Registered under ${booking.guestName} with confirmation sent to ${booking.guestEmail}.`
                      : `Once verified, your official Confirmed Booking Voucher will automatically be emailed to ${booking.guestEmail}.`}
                  </p>
                </div>
              </div>

              <div className="public-next-step-item">
                <div className="public-step-badge" aria-hidden="true">{isApproved ? '2' : '3'}</div>
                <div>
                  <h4>Arrival in Lian, Batangas</h4>
                  <p>
                    Check-in begins at {checkInTime} (check-out until {checkOutTime}). Bring a valid government ID and booking reference <strong>{booking.referenceNumber}</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="public-confirmation-actions-row print:hidden">
            <PrintQuotationButton />
            <Link href="/" className="public-button public-button-teal">
              <Home size={16} aria-hidden="true" />
              <span>Return to Homepage</span>
            </Link>
            <a href={links.management} className="public-button public-button-outline">
              <Phone size={16} aria-hidden="true" />
              <span>Contact Concierge</span>
            </a>
          </div>

          <div className="public-confirmation-sub-action text-center print:hidden">
            <Link href="/reserve?new=1" className="public-text-link">
              Start Another Request
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
