const RESEND_ENDPOINT = 'https://api.resend.com/emails'

export const DEFAULT_FROM_EMAIL = 'Seabliss Beach Resort <reservations@seablissbeachresort.org>'
export const DEFAULT_REPLY_TO = 'reservations@seablissbeachresort.org'
export const DEFAULT_ADMIN_EMAIL = 'reservations@seablissbeachresort.org'

export interface SendEmailPayload {
  to: string | string[]
  subject: string
  html: string
  text: string
  from?: string
  replyTo?: string
}

export interface SendEmailResult {
  sent: boolean
  skipped?: boolean
  id?: string
  error?: string
}

export async function sendResendEmail(
  payload: SendEmailPayload,
  fetchImpl: typeof fetch = fetch
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    console.warn('[email] RESEND_API_KEY is not configured; skipping email send.')
    return { sent: false, skipped: true, error: 'Email service is not configured.' }
  }

  const from = payload.from || process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL
  const replyTo = payload.replyTo || process.env.RESEND_REPLY_TO?.trim() || DEFAULT_REPLY_TO

  try {
    const response = await fetchImpl(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(payload.to) ? payload.to : [payload.to],
        reply_to: replyTo,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      console.error(`[email] Resend API error (${response.status}):`, errorText)
      return {
        sent: false,
        error: `Email provider returned status ${response.status}.`,
      }
    }

    const data = (await response.json().catch(() => null)) as { id?: string } | null
    return { sent: true, id: data?.id }
  } catch (error) {
    console.error('[email] Failed to send email via Resend:', error)
    return {
      sent: false,
      error: error instanceof Error ? error.message : 'Unexpected email delivery error.',
    }
  }
}
