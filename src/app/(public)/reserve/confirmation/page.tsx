import Link from 'next/link'
import { Home, Phone, RefreshCw, Mail } from 'lucide-react'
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
  const resortAddress = settings?.address?.trim() || 'Lian, Batangas, Philippines'
  const resortPhone = settings?.contact_phone?.trim() || '+63 917 199 6967'
  const resortEmail = settings?.contact_email?.trim() || 'reservations@seablissbeachresort.org'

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
  const nightsLower = `${booking.pricing.nights} ${booking.pricing.nights === 1 ? 'night' : 'nights'}`

  return (
    <main id="public-content" tabIndex={-1} className="public-confirmation-page">
      <div className="public-container">
        <div className="mx-auto max-w-[640px]">
          {/* Official Seabliss Voucher / Quotation Card — mirrors the branded email layout */}
          <article className="overflow-hidden rounded-xl border border-[#E2DDD4] bg-white shadow-[0_14px_40px_rgba(12,40,54,0.09)] print:rounded-none print:border-[#E2DDD4] print:shadow-none">
            {/* Branded Aegean Navy Header */}
            <header className="border-b-[3px] border-[#C8AA82] bg-[#0C2836] px-6 py-7 text-center text-white sm:px-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#C8AA82]">
                {isApproved ? 'Official Confirmed Booking Voucher' : 'Official Reservation Summary'}
              </p>
              <p className="mt-1.5 font-serif text-3xl font-semibold uppercase tracking-[0.18em] text-white sm:text-[32px]">
                SEABLISS
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#D0DCE1]">
                Beach Resort &bull; Lian, Batangas
              </p>
            </header>

            {/* Voucher Body */}
            <div className="px-6 py-7 sm:px-9 sm:py-8">
              {/* Status Pill */}
              {isApproved ? (
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#065F46]">
                  <span className="size-2 rounded-full bg-[#059669]" aria-hidden="true" />
                  <span>Payment Verified &amp; Booking Confirmed</span>
                </div>
              ) : (
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#92400E]">
                  <span className="size-2 rounded-full bg-[#D97706]" aria-hidden="true" />
                  <span>Pending Payment Verification</span>
                </div>
              )}

              {/* Heading & Personalized Greeting */}
              <h1 className="font-serif text-[28px] font-semibold leading-tight text-[#0C2836] sm:text-[32px]">
                {isApproved
                  ? 'Your Coastal Escape Is Confirmed'
                  : 'We’ve Received Your Booking Request'}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#4E565B]">
                Dear <strong className="font-semibold text-[#15181B]">{booking.guestName}</strong>,
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4E565B]">
                {isApproved ? (
                  <>
                    Great news! Our management team has verified your payment and officially confirmed your
                    reservation at Seabliss Beach Resort. Please present this confirmation and your booking
                    reference upon arrival.
                  </>
                ) : (
                  <>
                    Thank you for choosing Seabliss Beach Resort. We have received your reservation request
                    and payment proof via <strong className="font-semibold text-[#15181B]">{methodLabel}</strong>.
                    Below is your official booking reference and itemized stay quotation for your records.
                  </>
                )}
              </p>

              {/* Email Copy Notice */}
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#195B6D]/20 bg-[#195B6D]/5 px-3.5 py-2 text-xs text-[#195B6D] print:hidden">
                <Mail size={14} className="shrink-0" aria-hidden="true" />
                <span>
                  A copy of this official summary has also been emailed to{' '}
                  <strong className="font-semibold text-[#0C2836]">{booking.guestEmail}</strong>.
                </span>
              </div>

              {/* Booking Reference Box */}
              <div className="mt-6 rounded-[10px] border border-[#E8DDCF] bg-[#FBFBF9] px-4 py-4 text-center sm:px-5">
                <span className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#8A7152]">
                  {isApproved ? 'Confirmed Booking Reference' : 'Your Booking Reference'}
                </span>
                <BookingReferenceBox referenceNumber={booking.referenceNumber} />
                <p
                  className={`mt-1 text-xs ${
                    isApproved ? 'font-semibold text-[#065F46]' : 'text-[#4E565B]'
                  }`}
                >
                  {isApproved
                    ? 'Status: Confirmed • Valid for Check-In'
                    : 'Please save this reference code for verification and check-in.'}
                </p>
              </div>

              {/* Guest Details (right under Booking Reference, before Stay Summary) */}
              <section className="mt-6">
                <h2 className="border-b border-[#E2DDD4] pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#195B6D]">
                  Guest Details
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5">
                  <div>
                    <div className="text-[10.5px] uppercase tracking-[0.06em] text-[#7A8287]">Name</div>
                    <div className="mt-0.5 text-[15px] font-bold text-[#0C2836]">{booking.guestName}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] uppercase tracking-[0.06em] text-[#7A8287]">Contact</div>
                    <div className="mt-0.5 text-[13.5px] font-semibold text-[#15181B]">
                      {booking.guestPhone}
                    </div>
                    <div className="text-xs text-[#4E565B] break-all">{booking.guestEmail}</div>
                  </div>
                </div>
              </section>

              {/* Stay Details / Confirmed Stay Summary */}
              <section className="mt-6">
                <h2 className="border-b border-[#E2DDD4] pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#195B6D]">
                  {isApproved ? 'Confirmed Stay Summary' : 'Stay Details'}
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-4">
                  <div>
                    <div className="text-[10.5px] uppercase tracking-[0.06em] text-[#7A8287]">
                      Accommodation
                    </div>
                    <div className="mt-0.5 text-[13.5px] font-semibold text-[#15181B]">
                      {booking.roomName}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10.5px] uppercase tracking-[0.06em] text-[#7A8287]">
                      Guests &amp; Duration
                    </div>
                    <div className="mt-0.5 text-[13.5px] font-semibold text-[#15181B]">
                      {adultLabel}
                      {childLabel} ({nightsLabel})
                    </div>
                  </div>
                  <div>
                    <div className="text-[10.5px] uppercase tracking-[0.06em] text-[#7A8287]">Check-In</div>
                    <div className="mt-0.5 text-[13.5px] font-semibold text-[#15181B]">
                      {formatDate(booking.checkIn)} ({checkInTime})
                    </div>
                  </div>
                  <div>
                    <div className="text-[10.5px] uppercase tracking-[0.06em] text-[#7A8287]">Check-Out</div>
                    <div className="mt-0.5 text-[13.5px] font-semibold text-[#15181B]">
                      {formatDate(booking.checkOut)} ({checkOutTime})
                    </div>
                  </div>
                </div>
              </section>

              {/* Official Quotation & Payment Breakdown */}
              <section className="mt-6">
                <h2 className="border-b border-[#E2DDD4] pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#195B6D]">
                  {isApproved ? 'Verified Payment Summary' : 'Official Quotation & Payment Breakdown'}
                </h2>
                <table className="mt-2 w-full border-collapse text-[13.5px]">
                  <tbody>
                    <tr className="border-b border-[#F0EDE6]">
                      <td className="py-2.5 pr-3 text-[#4E565B]">
                        {booking.roomName} ({nightsLower} &times; {formatPeso(booking.pricing.ratePerNight)})
                      </td>
                      <td className="py-2.5 text-right font-semibold tabular-nums whitespace-nowrap text-[#15181B]">
                        {formatPeso(booking.pricing.baseAmount)}
                      </td>
                    </tr>

                    {booking.pricing.extraPersonTotal > 0 && (
                      <tr className="border-b border-[#F0EDE6]">
                        <td className="py-2.5 pr-3 text-[#4E565B]">
                          Extra guest fee ({booking.pricing.extraPersons}{' '}
                          {booking.pricing.extraPersons === 1 ? 'guest' : 'guests'} &times; {nightsLower})
                        </td>
                        <td className="py-2.5 text-right font-semibold tabular-nums whitespace-nowrap text-[#15181B]">
                          {formatPeso(booking.pricing.extraPersonTotal)}
                        </td>
                      </tr>
                    )}

                    {booking.pricing.securityDeposit > 0 && (
                      <tr className="border-b border-[#F0EDE6]">
                        <td className="py-2.5 pr-3 text-[#4E565B]">Refundable Security Deposit</td>
                        <td className="py-2.5 text-right font-semibold tabular-nums whitespace-nowrap text-[#15181B]">
                          {formatPeso(booking.pricing.securityDeposit)}
                        </td>
                      </tr>
                    )}

                    <tr className="border-y-[1.5px] border-[#0C2836]">
                      <td className="py-3 pr-3 text-[14.5px] font-bold text-[#0C2836]">
                        Total Stay Amount
                      </td>
                      <td className="py-3 text-right text-[14.5px] font-bold tabular-nums whitespace-nowrap text-[#0C2836]">
                        {formatPeso(booking.pricing.totalAmount)}
                      </td>
                    </tr>

                    <tr>
                      <td className="pt-3 pb-1.5 pr-3 font-semibold text-[#065F46]">
                        {isApproved
                          ? `Verified Payment Received (${methodLabel})`
                          : booking.paymentOption === 'half'
                            ? `50% Down Payment Submitted via ${methodLabel} (Under Review)`
                            : `Payment Submitted via ${methodLabel} (Under Review)`}
                      </td>
                      <td className="pt-3 pb-1.5 text-right font-bold tabular-nums whitespace-nowrap text-[#065F46]">
                        {formatPeso(isApproved ? booking.amountPaid : submittedAmount)}
                      </td>
                    </tr>

                    <tr>
                      <td className="pt-1 pb-1 pr-3 font-bold text-[#0C2836]">
                        {isApproved ? 'Remaining Balance Due' : 'Remaining Balance After Verification'}
                      </td>
                      <td className="pt-1 pb-1 text-right font-bold tabular-nums whitespace-nowrap text-[#0C2836]">
                        {expectedRemaining <= 0
                          ? `${formatPeso(0)} (Paid in Full)`
                          : formatPeso(expectedRemaining)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </section>

              {/* Callout Box — mirrors the exact left-border callout from the email */}
              {isApproved ? (
                <div className="mt-6 rounded-r-lg border-l-[3px] border-[#059669] bg-[#F4FBF8] px-4 py-3.5 text-[12.5px] leading-relaxed text-[#4E565B]">
                  <p className="mb-1.5 text-[13px] font-bold text-[#0C2836]">
                    Arrival &amp; Check-In Information
                  </p>
                  <p>
                    <strong className="text-[#15181B]">Registered Guest:</strong> {booking.guestName}
                  </p>
                  <p className="mt-1">
                    <strong className="text-[#15181B]">Location:</strong> {resortAddress}
                  </p>
                  <p className="mt-1">
                    <strong className="text-[#15181B]">Check-In:</strong> From {checkInTime} &bull;{' '}
                    <strong className="text-[#15181B]">Check-Out:</strong> Until {checkOutTime}
                  </p>
                  <p className="mt-1">
                    <strong className="text-[#15181B]">What to Bring:</strong> Valid government ID &amp;
                    Booking Reference <strong className="text-[#0C2836]">{booking.referenceNumber}</strong>
                  </p>
                </div>
              ) : (
                <div className="mt-6 rounded-r-lg border-l-[3px] border-[#195B6D] bg-[#F7F9FA] px-4 py-3.5 text-[12.5px] leading-relaxed text-[#4E565B]">
                  <p className="mb-1 text-[13px] font-bold text-[#0C2836]">What Happens Next?</p>
                  <p>
                    Our reservations team is currently verifying your payment proof. Once verified, you will
                    automatically receive your{' '}
                    <strong className="text-[#15181B]">Official Confirmed Booking Voucher</strong> via email
                    at <strong className="text-[#15181B]">{booking.guestEmail}</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* Branded Resort Footer */}
            <footer className="border-t border-[#E2DDD4] bg-[#FBFBF9] px-6 py-5 text-center text-xs text-[#667075]">
              <p className="font-bold text-[#0C2836]">Seabliss Beach Resort</p>
              <p className="mt-0.5">
                {resortAddress} &bull; {resortPhone}
              </p>
              <p className="mt-1 font-semibold text-[#195B6D]">
                www.seablissbeachresort.org &bull; {resortEmail}
              </p>
            </footer>
          </article>

          {/* Action Buttons below the Voucher Card (hidden when printing) */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row print:hidden">
            <PrintQuotationButton />
            <Link href="/" className="public-button public-button-teal flex-1">
              <Home size={16} aria-hidden="true" />
              <span>Return to Homepage</span>
            </Link>
            <a href={links.management} className="public-button public-button-outline flex-1">
              <Phone size={16} aria-hidden="true" />
              <span>Contact Concierge</span>
            </a>
          </div>

          <div className="mt-4 text-center print:hidden">
            <Link href="/reserve?new=1" className="public-text-link">
              Start Another Request
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
