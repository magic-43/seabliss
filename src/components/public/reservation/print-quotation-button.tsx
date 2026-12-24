'use client'

import { Printer } from 'lucide-react'

export default function PrintQuotationButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="public-button public-button-outline flex-1 print:hidden"
    >
      <Printer size={16} aria-hidden="true" />
      <span>Print / Save Quotation</span>
    </button>
  )
}
