'use client'

import { useState } from 'react'
import { Mail, Loader2 } from 'lucide-react'
import { adminResendBookingEmailAction } from '@/app/actions/admin'
import type { BookingStatus } from '@/lib/types/database.types'
import { FormFeedback, type FormStatus } from '@/components/admin/ui'

export function ResendBookingEmailButton({
  referenceNumber,
  bookingStatus,
}: {
  referenceNumber: string
  bookingStatus: BookingStatus
}) {
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<FormStatus>(null)

  const isConfirmed = bookingStatus === 'approved' || bookingStatus === 'completed'
  const label = isConfirmed ? 'Resend confirmation email' : 'Resend quotation email'

  async function handleResend() {
    if (sending) return
    setSending(true)
    setStatus(null)
    try {
      const result = await adminResendBookingEmailAction(referenceNumber)
      if (!result.success) {
        setStatus({ type: 'error', message: result.error })
        return
      }
      setStatus({
        type: 'success',
        message:
          result.data.emailType === 'confirmation'
            ? 'Official confirmation email sent to guest.'
            : 'Booking quotation & summary email sent to guest.',
      })
    } catch {
      setStatus({ type: 'error', message: 'Could not send email. Please try again.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-2.5 border-t border-admin-border pt-4">
      <FormFeedback status={status} />
      <button
        type="button"
        disabled={sending}
        onClick={() => void handleResend()}
        className="admin-button-secondary w-full"
      >
        {sending ? (
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <Mail aria-hidden="true" className="size-4" />
        )}
        {sending ? 'Sending email…' : label}
      </button>
    </div>
  )
}
