import { formatDate, formatPeso } from '../format'
import { formatStayTime } from '../public/content'
import type { PaymentMethod, PaymentOption } from '../types/database.types'

export interface BookingEmailData {
  referenceNumber: string
  guestName: string
  guestEmail: string
  guestPhone: string
  roomName: string
  checkIn: string
  checkOut: string
  nights: number
  adultGuests: number
  childGuests: number
  ratePerNight: number
  extraPersons: number
  extraPersonFee: number
  securityDeposit: number
  subtotal: number
  totalAmount: number
  amountPaid: number
  remainingBalance: number
  paymentOption: PaymentOption
  submittedAmount?: number
  paymentMethod?: PaymentMethod
  rejectionReason?: string | null
  checkInTime?: string | null
  checkOutTime?: string | null
  resortAddress?: string | null
  resortPhone?: string | null
  resortEmail?: string | null
  siteUrl?: string
}

export interface RenderedEmail {
  subject: string
  html: string
  text: string
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatPaymentMethod(method?: PaymentMethod): string {
  if (method === 'gcash') return 'GCash'
  if (method === 'bank_transfer') return 'Bank Transfer'
  return 'Online Transfer'
}

function formatGuestCount(adults: number, children: number): string {
  const adultPart = `${adults} ${adults === 1 ? 'Adult' : 'Adults'}`
  if (children <= 0) return adultPart
  return `${adultPart}, ${children} ${children === 1 ? 'Child' : 'Children'}`
}

function formatTimeOrFallback(raw: string | null | undefined, fallback: string): string {
  if (!raw) return fallback
  return formatStayTime(raw) ?? fallback
}

function wrapEmailLayout(params: {
  eyebrow: string
  preheader: string
  bodyHtml: string
  resortAddress: string
  resortPhone: string
  resortEmail: string
  siteUrl: string
}): string {
  const safeSiteUrl = escapeHtml(params.siteUrl)
  const displayDomain = escapeHtml(params.siteUrl.replace(/^https?:\/\//, ''))

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Seabliss Beach Resort</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F2ED;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#15181B;line-height:1.6;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(params.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4F2ED;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E2DDD4;border-radius:12px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td align="center" style="background-color:#0C2836;padding:28px 24px;border-bottom:3px solid #C8AA82;">
              <div style="font-size:10px;font-weight:700;letter-spacing:2.4px;text-transform:uppercase;color:#C8AA82;margin-bottom:6px;">
                ${escapeHtml(params.eyebrow)}
              </div>
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:600;letter-spacing:4px;text-transform:uppercase;color:#FFFFFF;line-height:1.1;">
                SEABLISS
              </div>
              <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#D0DCE1;margin-top:5px;">
                Beach Resort &bull; Lian, Batangas
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:30px 28px 26px;">
              ${params.bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#FBFBF9;border-top:1px solid #E2DDD4;padding:20px 24px;font-size:12px;color:#667075;">
              <div style="font-weight:700;color:#0C2836;margin-bottom:4px;">Seabliss Beach Resort</div>
              <div>${escapeHtml(params.resortAddress)}${params.resortPhone ? ` &bull; ${escapeHtml(params.resortPhone)}` : ''}</div>
              <div style="margin-top:6px;">
                <a href="${safeSiteUrl}" style="color:#195B6D;text-decoration:none;font-weight:600;">${displayDomain}</a>
                &nbsp;&bull;&nbsp;
                <a href="mailto:${escapeHtml(params.resortEmail)}" style="color:#195B6D;text-decoration:none;font-weight:600;">${escapeHtml(params.resortEmail)}</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function buildGuestDetailsHtml(data: BookingEmailData): string {
  return `
  <div style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#195B6D;padding-bottom:6px;border-bottom:1px solid #E2DDD4;margin-bottom:12px;">
    Guest Details
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;font-size:13.5px;">
    <tr>
      <td width="50%" valign="top" style="padding:0 10px 0 0;">
        <div style="font-size:10.5px;text-transform:uppercase;letter-spacing:0.6px;color:#7A8287;">Name</div>
        <div style="font-weight:700;font-size:14.5px;color:#0C2836;margin-top:2px;">${escapeHtml(data.guestName)}</div>
      </td>
      <td width="50%" valign="top" style="padding:0 0 0 10px;">
        <div style="font-size:10.5px;text-transform:uppercase;letter-spacing:0.6px;color:#7A8287;">Contact</div>
        <div style="font-weight:600;color:#15181B;margin-top:2px;">${escapeHtml(data.guestPhone)}</div>
        <div style="font-size:12px;color:#4E565B;margin-top:1px;">${escapeHtml(data.guestEmail)}</div>
      </td>
    </tr>
  </table>`
}

function buildStayDetailsHtml(
  data: BookingEmailData,
  checkInTime: string,
  checkOutTime: string,
  sectionHeading = 'Stay Details'
): string {
  const nightsLabel = `${data.nights} ${data.nights === 1 ? 'Night' : 'Nights'}`
  return `
  <div style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#195B6D;padding-bottom:6px;border-bottom:1px solid #E2DDD4;margin-bottom:12px;">
    ${escapeHtml(sectionHeading)}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;font-size:13.5px;">
    <tr>
      <td width="50%" valign="top" style="padding:0 10px 12px 0;">
        <div style="font-size:10.5px;text-transform:uppercase;letter-spacing:0.6px;color:#7A8287;">Accommodation</div>
        <div style="font-weight:600;color:#15181B;margin-top:2px;">${escapeHtml(data.roomName)}</div>
      </td>
      <td width="50%" valign="top" style="padding:0 0 12px 10px;">
        <div style="font-size:10.5px;text-transform:uppercase;letter-spacing:0.6px;color:#7A8287;">Guests &amp; Duration</div>
        <div style="font-weight:600;color:#15181B;margin-top:2px;">${escapeHtml(formatGuestCount(data.adultGuests, data.childGuests))} (${nightsLabel})</div>
      </td>
    </tr>
    <tr>
      <td width="50%" valign="top" style="padding:0 10px 0 0;">
        <div style="font-size:10.5px;text-transform:uppercase;letter-spacing:0.6px;color:#7A8287;">Check-In</div>
        <div style="font-weight:600;color:#15181B;margin-top:2px;">${escapeHtml(formatDate(data.checkIn))} (${escapeHtml(checkInTime)})</div>
      </td>
      <td width="50%" valign="top" style="padding:0 0 0 10px;">
        <div style="font-size:10.5px;text-transform:uppercase;letter-spacing:0.6px;color:#7A8287;">Check-Out</div>
        <div style="font-weight:600;color:#15181B;margin-top:2px;">${escapeHtml(formatDate(data.checkOut))} (${escapeHtml(checkOutTime)})</div>
      </td>
    </tr>
  </table>`
}

function buildChargesRowsHtml(data: BookingEmailData): string {
  const roomSubtotal = data.ratePerNight * data.nights
  const extraGuestTotal = data.extraPersons * data.extraPersonFee * data.nights
  const nightsText = `${data.nights} ${data.nights === 1 ? 'night' : 'nights'}`

  const rows: string[] = [
    `<tr>
      <td style="padding:8px 0;border-bottom:1px solid #F0EDE6;color:#4E565B;">${escapeHtml(data.roomName)} (${nightsText} &times; ${escapeHtml(formatPeso(data.ratePerNight))})</td>
      <td align="right" style="padding:8px 0;border-bottom:1px solid #F0EDE6;font-weight:600;color:#15181B;white-space:nowrap;">${escapeHtml(formatPeso(roomSubtotal))}</td>
    </tr>`,
  ]

  if (extraGuestTotal > 0) {
    rows.push(`<tr>
      <td style="padding:8px 0;border-bottom:1px solid #F0EDE6;color:#4E565B;">Extra guest fee (${data.extraPersons} ${data.extraPersons === 1 ? 'guest' : 'guests'} &times; ${nightsText})</td>
      <td align="right" style="padding:8px 0;border-bottom:1px solid #F0EDE6;font-weight:600;color:#15181B;white-space:nowrap;">${escapeHtml(formatPeso(extraGuestTotal))}</td>
    </tr>`)
  }

  if (data.securityDeposit > 0) {
    rows.push(`<tr>
      <td style="padding:8px 0;border-bottom:1px solid #F0EDE6;color:#4E565B;">Refundable Security Deposit</td>
      <td align="right" style="padding:8px 0;border-bottom:1px solid #F0EDE6;font-weight:600;color:#15181B;white-space:nowrap;">${escapeHtml(formatPeso(data.securityDeposit))}</td>
    </tr>`)
  }

  rows.push(`<tr>
    <td style="padding:12px 0;border-top:1.5px solid #0C2836;border-bottom:1.5px solid #0C2836;font-weight:700;color:#0C2836;font-size:14.5px;">Total Stay Amount</td>
    <td align="right" style="padding:12px 0;border-top:1.5px solid #0C2836;border-bottom:1.5px solid #0C2836;font-weight:700;color:#0C2836;font-size:14.5px;white-space:nowrap;">${escapeHtml(formatPeso(data.totalAmount))}</td>
  </tr>`)

  return rows.join('')
}

/**
 * Email 1: Instant Booking Summary & Official Quotation
 * Sent automatically when a guest submits their booking and payment proof.
 */
export function buildBookingSubmittedEmail(data: BookingEmailData): RenderedEmail {
  const checkInTime = formatTimeOrFallback(data.checkInTime, '2:00 PM')
  const checkOutTime = formatTimeOrFallback(data.checkOutTime, '12:00 PM')
  const resortAddress = data.resortAddress?.trim() || 'Lian, Batangas, Philippines'
  const resortPhone = data.resortPhone?.trim() || '+63 917 199 6967'
  const resortEmail = data.resortEmail?.trim() || 'reservations@seablissbeachresort.org'
  const siteUrl = data.siteUrl?.trim() || 'https://www.seablissbeachresort.org'

  const submitted = data.submittedAmount ?? (data.paymentOption === 'half' ? Math.ceil(data.totalAmount / 2) : data.totalAmount)
  const expectedRemaining = Math.max(0, data.totalAmount - submitted)
  const paymentLabel = data.paymentOption === 'half' ? '50% Down Payment Submitted (Under Review)' : 'Payment Submitted (Under Review)'
  const methodLabel = formatPaymentMethod(data.paymentMethod)

  const bodyHtml = `
    <div style="display:inline-block;background-color:#FFFBEB;border:1px solid #FDE68A;color:#92400E;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;padding:6px 14px;border-radius:999px;margin-bottom:16px;">
      Pending Payment Verification
    </div>

    <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:600;color:#0C2836;margin:0 0 10px;line-height:1.25;">
      We&rsquo;ve Received Your Booking Request
    </h1>

    <p style="font-size:14px;color:#4E565B;margin:0 0 22px;">
      Dear <strong style="color:#15181B;">${escapeHtml(data.guestName)}</strong>,<br /><br />
      Thank you for choosing Seabliss Beach Resort. We have received your reservation request and payment proof via
      <strong>${escapeHtml(methodLabel)}</strong>. Below is your official booking reference and itemized stay quotation for your records.
    </p>

    <div style="background-color:#FBFBF9;border:1px solid #E8DDCF;border-radius:10px;padding:16px 18px;text-align:center;margin-bottom:24px;">
      <div style="font-size:10.5px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#8A7152;margin-bottom:6px;">
        Your Booking Reference
      </div>
      <div style="font-family:'Courier New',Courier,monospace;font-size:24px;font-weight:700;letter-spacing:2px;color:#0C2836;">
        ${escapeHtml(data.referenceNumber)}
      </div>
      <div style="font-size:11.5px;color:#4E565B;margin-top:4px;">
        Please save this reference code for verification and check-in.
      </div>
    </div>

    ${buildGuestDetailsHtml(data)}

    ${buildStayDetailsHtml(data, checkInTime, checkOutTime, 'Stay Details')}

    <div style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#195B6D;padding-bottom:6px;border-bottom:1px solid #E2DDD4;margin-bottom:8px;">
      Official Quotation &amp; Payment Breakdown
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;font-size:13.5px;">
      ${buildChargesRowsHtml(data)}
      <tr>
        <td style="padding:10px 0 6px;color:#065F46;font-weight:600;">${escapeHtml(paymentLabel)}</td>
        <td align="right" style="padding:10px 0 6px;color:#065F46;font-weight:700;white-space:nowrap;">${escapeHtml(formatPeso(submitted))}</td>
      </tr>
      <tr>
        <td style="padding:4px 0 0;color:#0C2836;font-weight:700;">Remaining Balance After Verification</td>
        <td align="right" style="padding:4px 0 0;color:#0C2836;font-weight:700;white-space:nowrap;">${escapeHtml(formatPeso(expectedRemaining))}</td>
      </tr>
    </table>

    <div style="background-color:#F7F9FA;border-left:3px solid #195B6D;border-radius:0 8px 8px 0;padding:14px 16px;margin-bottom:8px;">
      <div style="font-size:13px;font-weight:700;color:#0C2836;margin-bottom:4px;">What Happens Next?</div>
      <p style="font-size:12.5px;color:#4E565B;margin:0;">
        Our reservations team is currently verifying your payment proof. Once verified, you will automatically receive your
        <strong>Official Confirmed Booking Voucher</strong> via email. If you have any questions, simply reply directly to this email.
      </p>
    </div>`

  const subject = `Booking Request & Quotation Received — Ref #${data.referenceNumber}`
  const html = wrapEmailLayout({
    eyebrow: 'Official Reservation Summary',
    preheader: `We received your Seabliss booking request #${data.referenceNumber} for ${data.roomName}.`,
    bodyHtml,
    resortAddress,
    resortPhone,
    resortEmail,
    siteUrl,
  })

  const text = [
    `SEABLISS BEACH RESORT — BOOKING REQUEST & OFFICIAL QUOTATION`,
    ``,
    `Dear ${data.guestName},`,
    `We have received your reservation request and payment proof (${methodLabel}).`,
    ``,
    `Booking Reference: ${data.referenceNumber}`,
    `Status: Pending Payment Verification`,
    ``,
    `GUEST DETAILS`,
    `Name: ${data.guestName}`,
    `Phone: ${data.guestPhone}`,
    `Email: ${data.guestEmail}`,
    ``,
    `STAY DETAILS`,
    `Accommodation: ${data.roomName}`,
    `Check-In: ${formatDate(data.checkIn)} (${checkInTime})`,
    `Check-Out: ${formatDate(data.checkOut)} (${checkOutTime})`,
    `Guests: ${formatGuestCount(data.adultGuests, data.childGuests)} (${data.nights} ${data.nights === 1 ? 'night' : 'nights'})`,
    ``,
    `QUOTATION & PAYMENT SUMMARY`,
    `Total Stay Amount: ${formatPeso(data.totalAmount)}`,
    `${paymentLabel}: ${formatPeso(submitted)}`,
    `Remaining Balance After Verification: ${formatPeso(expectedRemaining)}`,
    ``,
    `Our reservations team is verifying your payment receipt and will email your Official Confirmed Booking Voucher once approved.`,
    ``,
    `Seabliss Beach Resort | ${resortAddress}`,
    `${resortPhone} | ${resortEmail} | ${siteUrl}`,
  ].join('\n')

  return { subject, html, text }
}

/**
 * Email 2: Official Confirmed Booking Voucher
 * Sent automatically when management approves a payment in the Admin Dashboard.
 */
export function buildBookingApprovedEmail(data: BookingEmailData): RenderedEmail {
  const checkInTime = formatTimeOrFallback(data.checkInTime, '2:00 PM')
  const checkOutTime = formatTimeOrFallback(data.checkOutTime, '12:00 PM')
  const resortAddress = data.resortAddress?.trim() || 'Lian, Batangas, Philippines'
  const resortPhone = data.resortPhone?.trim() || '+63 917 199 6967'
  const resortEmail = data.resortEmail?.trim() || 'reservations@seablissbeachresort.org'
  const siteUrl = data.siteUrl?.trim() || 'https://www.seablissbeachresort.org'

  const balanceText = data.remainingBalance <= 0
    ? `${formatPeso(0)} (Paid in Full)`
    : formatPeso(data.remainingBalance)

  const bodyHtml = `
    <div style="display:inline-block;background-color:#ECFDF5;border:1px solid #A7F3D0;color:#065F46;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;padding:6px 14px;border-radius:999px;margin-bottom:16px;">
      &#10003; Payment Verified &amp; Booking Confirmed
    </div>

    <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:600;color:#0C2836;margin:0 0 10px;line-height:1.25;">
      Your Coastal Escape Is Confirmed
    </h1>

    <p style="font-size:14px;color:#4E565B;margin:0 0 22px;">
      Dear <strong style="color:#15181B;">${escapeHtml(data.guestName)}</strong>,<br /><br />
      Great news! Our management team has verified your payment and officially confirmed your reservation at
      Seabliss Beach Resort. Please present this confirmation email and your booking reference upon arrival.
    </p>

    <div style="background-color:#FBFBF9;border:1px solid #E8DDCF;border-radius:10px;padding:16px 18px;text-align:center;margin-bottom:24px;">
      <div style="font-size:10.5px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#8A7152;margin-bottom:6px;">
        Confirmed Booking Reference
      </div>
      <div style="font-family:'Courier New',Courier,monospace;font-size:24px;font-weight:700;letter-spacing:2px;color:#0C2836;">
        ${escapeHtml(data.referenceNumber)}
      </div>
      <div style="font-size:11.5px;color:#065F46;font-weight:600;margin-top:4px;">
        Status: Confirmed &bull; Valid for Check-In
      </div>
    </div>

    ${buildGuestDetailsHtml(data)}

    ${buildStayDetailsHtml(data, checkInTime, checkOutTime, 'Confirmed Stay Summary')}

    <div style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#195B6D;padding-bottom:6px;border-bottom:1px solid #E2DDD4;margin-bottom:8px;">
      Verified Payment Summary
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;font-size:13.5px;">
      ${buildChargesRowsHtml(data)}
      <tr>
        <td style="padding:10px 0 6px;color:#065F46;font-weight:600;">Verified Payment Received</td>
        <td align="right" style="padding:10px 0 6px;color:#065F46;font-weight:700;white-space:nowrap;">${escapeHtml(formatPeso(data.amountPaid))}</td>
      </tr>
      <tr>
        <td style="padding:4px 0 0;color:#0C2836;font-weight:700;">Remaining Balance Due</td>
        <td align="right" style="padding:4px 0 0;color:#0C2836;font-weight:700;white-space:nowrap;">${escapeHtml(balanceText)}</td>
      </tr>
    </table>

    <div style="background-color:#F4FBF8;border-left:3px solid #059669;border-radius:0 8px 8px 0;padding:14px 16px;margin-bottom:8px;">
      <div style="font-size:13px;font-weight:700;color:#0C2836;margin-bottom:6px;">Arrival &amp; Check-In Information</div>
      <p style="font-size:12.5px;color:#4E565B;margin:0 0 4px;"><strong>Registered Guest:</strong> ${escapeHtml(data.guestName)}</p>
      <p style="font-size:12.5px;color:#4E565B;margin:0 0 4px;"><strong>Location:</strong> ${escapeHtml(resortAddress)}</p>
      <p style="font-size:12.5px;color:#4E565B;margin:0 0 4px;"><strong>Check-In:</strong> From ${escapeHtml(checkInTime)} &bull; <strong>Check-Out:</strong> Until ${escapeHtml(checkOutTime)}</p>
      <p style="font-size:12.5px;color:#4E565B;margin:0;"><strong>What to Bring:</strong> Valid government ID &amp; Booking Reference <strong>${escapeHtml(data.referenceNumber)}</strong></p>
    </div>`

  const subject = `Booking Confirmed! Your Stay at Seabliss Beach Resort — Ref #${data.referenceNumber}`
  const html = wrapEmailLayout({
    eyebrow: 'Official Confirmed Booking Voucher',
    preheader: `Payment verified! Your stay at Seabliss Beach Resort (#${data.referenceNumber}) is officially confirmed.`,
    bodyHtml,
    resortAddress,
    resortPhone,
    resortEmail,
    siteUrl,
  })

  const text = [
    `SEABLISS BEACH RESORT — OFFICIAL CONFIRMED BOOKING VOUCHER`,
    ``,
    `Dear ${data.guestName},`,
    `Great news! Your payment has been verified and your stay at Seabliss Beach Resort is officially confirmed.`,
    ``,
    `Confirmed Booking Reference: ${data.referenceNumber}`,
    `Status: Confirmed`,
    ``,
    `GUEST DETAILS`,
    `Name: ${data.guestName}`,
    `Phone: ${data.guestPhone}`,
    `Email: ${data.guestEmail}`,
    ``,
    `CONFIRMED STAY SUMMARY`,
    `Accommodation: ${data.roomName}`,
    `Check-In: ${formatDate(data.checkIn)} (from ${checkInTime})`,
    `Check-Out: ${formatDate(data.checkOut)} (until ${checkOutTime})`,
    `Guests: ${formatGuestCount(data.adultGuests, data.childGuests)} (${data.nights} ${data.nights === 1 ? 'night' : 'nights'})`,
    ``,
    `VERIFIED PAYMENT SUMMARY`,
    `Total Stay Amount: ${formatPeso(data.totalAmount)}`,
    `Verified Payment Received: ${formatPeso(data.amountPaid)}`,
    `Remaining Balance Due: ${balanceText}`,
    ``,
    `ARRIVAL INFORMATION`,
    `Location: ${resortAddress}`,
    `Please bring a valid government ID and your booking reference (${data.referenceNumber}).`,
    ``,
    `Seabliss Beach Resort | ${resortPhone} | ${resortEmail} | ${siteUrl}`,
  ].join('\n')

  return { subject, html, text }
}

/**
 * Payment Receipt Follow-Up / Needs Attention Email
 * Sent automatically if management rejects a payment receipt so the guest knows what to fix.
 */
export function buildPaymentRejectedEmail(data: BookingEmailData): RenderedEmail {
  const resortAddress = data.resortAddress?.trim() || 'Lian, Batangas, Philippines'
  const resortPhone = data.resortPhone?.trim() || '+63 917 199 6967'
  const resortEmail = data.resortEmail?.trim() || 'reservations@seablissbeachresort.org'
  const siteUrl = data.siteUrl?.trim() || 'https://www.seablissbeachresort.org'
  const reason = data.rejectionReason?.trim() || 'We were unable to match the submitted receipt with our payment records.'

  const bodyHtml = `
    <div style="display:inline-block;background-color:#FEF2F2;border:1px solid #FECACA;color:#991B1B;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;padding:6px 14px;border-radius:999px;margin-bottom:16px;">
      Payment Receipt Needs Attention
    </div>

    <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:600;color:#0C2836;margin:0 0 10px;line-height:1.25;">
      Action Needed for Your Reservation
    </h1>

    <p style="font-size:14px;color:#4E565B;margin:0 0 20px;">
      Dear <strong style="color:#15181B;">${escapeHtml(data.guestName)}</strong>,<br /><br />
      Our reservations team reviewed the payment receipt submitted for your stay in
      <strong>${escapeHtml(data.roomName)}</strong> (Reference <strong>${escapeHtml(data.referenceNumber)}</strong>),
      and could not verify it yet.
    </p>

    <div style="background-color:#FEF2F2;border-left:3px solid #DC2626;border-radius:0 8px 8px 0;padding:14px 16px;margin-bottom:22px;">
      <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#991B1B;margin-bottom:4px;">Note from Management</div>
      <p style="font-size:13.5px;color:#7F1D1D;margin:0;">${escapeHtml(reason)}</p>
    </div>

    <p style="font-size:13.5px;color:#4E565B;margin:0;">
      Please reply directly to this email with a clear copy of your payment receipt or contact us at
      <strong>${escapeHtml(resortPhone)}</strong> quoting reference <strong>${escapeHtml(data.referenceNumber)}</strong>
      so we can finalize your reservation right away.
    </p>`

  const subject = `Action Needed: Payment Receipt Review — Ref #${data.referenceNumber}`
  const html = wrapEmailLayout({
    eyebrow: 'Reservation Update',
    preheader: `We need your help verifying the payment receipt for booking #${data.referenceNumber}.`,
    bodyHtml,
    resortAddress,
    resortPhone,
    resortEmail,
    siteUrl,
  })

  const text = [
    `SEABLISS BEACH RESORT — ACTION NEEDED FOR YOUR RESERVATION`,
    ``,
    `Dear ${data.guestName},`,
    `Our reservations team reviewed the payment receipt for booking #${data.referenceNumber} (${data.roomName}) and could not verify it yet.`,
    ``,
    `Note from Management:`,
    reason,
    ``,
    `Please reply directly to this email with a clear receipt or reach us at ${resortPhone} quoting reference ${data.referenceNumber}.`,
    ``,
    `Seabliss Beach Resort | ${resortAddress}`,
    `${resortEmail} | ${siteUrl}`,
  ].join('\n')

  return { subject, html, text }
}

/**
 * Internal Admin Notification Email
 * Sent to reservations@seablissbeachresort.org whenever a guest uploads payment proof.
 */
export function buildAdminBookingAlertEmail(data: BookingEmailData): RenderedEmail {
  const siteUrl = (data.siteUrl?.trim() || 'https://www.seablissbeachresort.org').replace(/\/$/, '')
  const reviewUrl = `${siteUrl}/admin/payments/${encodeURIComponent(data.referenceNumber)}`
  const submitted = data.submittedAmount ?? 0
  const methodLabel = formatPaymentMethod(data.paymentMethod)

  const bodyHtml = `
    <div style="display:inline-block;background-color:#E6F0F2;border:1px solid #C5DCE1;color:#195B6D;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;padding:6px 14px;border-radius:999px;margin-bottom:16px;">
      New Payment Proof Uploaded
    </div>

    <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:600;color:#0C2836;margin:0 0 12px;">
      Booking #${escapeHtml(data.referenceNumber)} Ready for Review
    </h1>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:22px;font-size:13.5px;">
      <tr><td style="padding:7px 0;border-bottom:1px solid #F0EDE6;color:#4E565B;">Guest</td><td align="right" style="padding:7px 0;border-bottom:1px solid #F0EDE6;font-weight:600;">${escapeHtml(data.guestName)}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #F0EDE6;color:#4E565B;">Email</td><td align="right" style="padding:7px 0;border-bottom:1px solid #F0EDE6;font-weight:600;">${escapeHtml(data.guestEmail)}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #F0EDE6;color:#4E565B;">Phone</td><td align="right" style="padding:7px 0;border-bottom:1px solid #F0EDE6;font-weight:600;">${escapeHtml(data.guestPhone)}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #F0EDE6;color:#4E565B;">Accommodation</td><td align="right" style="padding:7px 0;border-bottom:1px solid #F0EDE6;font-weight:600;">${escapeHtml(data.roomName)}</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #F0EDE6;color:#4E565B;">Dates</td><td align="right" style="padding:7px 0;border-bottom:1px solid #F0EDE6;font-weight:600;">${escapeHtml(formatDate(data.checkIn))} &rarr; ${escapeHtml(formatDate(data.checkOut))} (${data.nights}n)</td></tr>
      <tr><td style="padding:7px 0;border-bottom:1px solid #F0EDE6;color:#4E565B;">Total Stay Amount</td><td align="right" style="padding:7px 0;border-bottom:1px solid #F0EDE6;font-weight:600;">${escapeHtml(formatPeso(data.totalAmount))}</td></tr>
      <tr><td style="padding:7px 0;color:#065F46;font-weight:600;">Claimed Payment (${escapeHtml(methodLabel)})</td><td align="right" style="padding:7px 0;color:#065F46;font-weight:700;">${escapeHtml(formatPeso(submitted))}</td></tr>
    </table>

    <div style="text-align:center;margin:20px 0 6px;">
      <a href="${escapeHtml(reviewUrl)}" style="display:inline-block;background-color:#195B6D;color:#FFFFFF;text-decoration:none;font-size:13.5px;font-weight:600;padding:12px 24px;border-radius:8px;">
        Review &amp; Approve in Admin
      </a>
    </div>`

  const subject = `[New Booking] ${data.guestName} — ${data.roomName} (#${data.referenceNumber})`
  const html = wrapEmailLayout({
    eyebrow: 'Management Notification',
    preheader: `${data.guestName} uploaded ${formatPeso(submitted)} via ${methodLabel} for ${data.roomName}.`,
    bodyHtml,
    resortAddress: data.resortAddress?.trim() || 'Lian, Batangas, Philippines',
    resortPhone: data.resortPhone?.trim() || '+63 917 199 6967',
    resortEmail: data.resortEmail?.trim() || 'reservations@seablissbeachresort.org',
    siteUrl,
  })

  const text = [
    `NEW PAYMENT PROOF UPLOADED — #${data.referenceNumber}`,
    `Guest: ${data.guestName} (${data.guestEmail} / ${data.guestPhone})`,
    `Accommodation: ${data.roomName}`,
    `Dates: ${formatDate(data.checkIn)} to ${formatDate(data.checkOut)} (${data.nights} nights)`,
    `Total: ${formatPeso(data.totalAmount)}`,
    `Claimed Payment: ${formatPeso(submitted)} via ${methodLabel}`,
    `Review in Admin: ${reviewUrl}`,
  ].join('\n')

  return { subject, html, text }
}
