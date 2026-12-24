import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildAdminBookingAlertEmail,
  buildBookingApprovedEmail,
  buildBookingSubmittedEmail,
  buildPaymentRejectedEmail,
  type BookingEmailData,
} from '../src/lib/email/templates'
import { sendResendEmail } from '../src/lib/email/resend'

const sampleBooking: BookingEmailData = {
  referenceNumber: 'SBL-2026-8440',
  guestName: 'Maria <script>alert(1)</script> Santos',
  guestEmail: 'maria@example.com',
  guestPhone: '+63 917 555 0101',
  roomName: 'The Sanctuary Family Suite',
  checkIn: '2026-12-18',
  checkOut: '2026-12-20',
  nights: 2,
  adultGuests: 4,
  childGuests: 1,
  ratePerNight: 23940,
  extraPersons: 1,
  extraPersonFee: 500,
  securityDeposit: 5000,
  subtotal: 48880,
  totalAmount: 53880,
  amountPaid: 26940,
  remainingBalance: 26940,
  paymentOption: 'half',
  submittedAmount: 26940,
  paymentMethod: 'gcash',
  checkInTime: '14:00',
  checkOutTime: '12:00',
  resortAddress: 'Lian, Batangas, Philippines',
  resortPhone: '+63 917 199 6967',
  resortEmail: 'reservations@seablissbeachresort.org',
}

test('booking submitted email renders itemized quotation and escapes HTML in guest fields', () => {
  const email = buildBookingSubmittedEmail(sampleBooking)
  assert.match(email.subject, /SBL-2026-8440/)
  assert.match(email.html, /Maria &lt;script&gt;alert\(1\)&lt;\/script&gt; Santos/)
  assert.equal(email.html.includes('<script>'), false)
  assert.match(email.html, /50% Down Payment Submitted/)
  assert.match(email.html, /Extra guest fee/)
  assert.match(email.html, /Refundable Security Deposit/)
  assert.match(email.html, /53,880/)
  assert.match(email.html, /26,940/)
  assert.match(email.text, /SBL-2026-8440/)
})

test('booking approved email reflects verified payment and paid-in-full status cleanly', () => {
  const paidInFull = buildBookingApprovedEmail({
    ...sampleBooking,
    guestName: 'Maria Santos',
    amountPaid: 53880,
    remainingBalance: 0,
  })
  assert.match(paidInFull.subject, /Booking Confirmed/)
  assert.match(paidInFull.html, /Payment Verified &amp; Booking Confirmed/)
  assert.match(paidInFull.html, /Guest Details/)
  assert.match(paidInFull.html, /Confirmed Stay Summary/)
  assert.match(paidInFull.html, /Registered Guest:<\/strong> Maria Santos/)
  assert.ok(
    paidInFull.html.indexOf('SBL-2026-8440') < paidInFull.html.indexOf('Guest Details') &&
      paidInFull.html.indexOf('Guest Details') < paidInFull.html.indexOf('Confirmed Stay Summary')
  )
  assert.match(paidInFull.html, /Paid in Full/)
  assert.match(paidInFull.html, /2:00 PM/)
  assert.match(paidInFull.html, /12:00 PM/)
})

test('payment rejected email includes escaped management reason and admin alert links to review page', () => {
  const rejected = buildPaymentRejectedEmail({
    ...sampleBooking,
    rejectionReason: 'Receipt image was blurry <img src=x>',
  })
  assert.match(rejected.subject, /Action Needed/)
  assert.match(rejected.html, /Receipt image was blurry &lt;img src=x&gt;/)

  const alert = buildAdminBookingAlertEmail(sampleBooking)
  assert.match(alert.subject, /SBL-2026-8440/)
  assert.match(alert.html, /\/admin\/payments\/SBL-2026-8440/)
})

test('sendResendEmail skips safely when RESEND_API_KEY is unset and sends expected payload when set', async () => {
  const previousKey = process.env.RESEND_API_KEY
  try {
    delete process.env.RESEND_API_KEY
    const skipped = await sendResendEmail({
      to: 'guest@example.com',
      subject: 'Test',
      html: '<p>Hi</p>',
      text: 'Hi',
    })
    assert.equal(skipped.sent, false)
    assert.equal(skipped.skipped, true)

    process.env.RESEND_API_KEY = 're_test_123'
    let capturedUrl = ''
    let capturedAuth = ''
    let capturedBody = ''

    const mockFetch: typeof fetch = async (input, init) => {
      capturedUrl = String(input)
      const headers = init?.headers as Record<string, string>
      capturedAuth = headers.Authorization
      capturedBody = String(init?.body ?? '')
      return new Response(JSON.stringify({ id: 'email_123' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const result = await sendResendEmail(
      {
        to: 'guest@example.com',
        subject: 'Hello',
        html: '<p>Hello</p>',
        text: 'Hello',
      },
      mockFetch
    )
    assert.equal(result.sent, true)
    assert.equal(result.id, 'email_123')
    assert.equal(capturedUrl, 'https://api.resend.com/emails')
    assert.equal(capturedAuth, 'Bearer re_test_123')
    const parsed = JSON.parse(capturedBody) as { from: string; reply_to: string; to: string[] }
    assert.match(parsed.from, /reservations@seablissbeachresort\.org/)
    assert.equal(parsed.reply_to, 'reservations@seablissbeachresort.org')
    assert.deepEqual(parsed.to, ['guest@example.com'])
  } finally {
    if (previousKey === undefined) delete process.env.RESEND_API_KEY
    else process.env.RESEND_API_KEY = previousKey
  }
})
