import { Printer, X } from 'lucide-react';
import { FIRM_LOGO_URL } from '../../data/studioData';
import {
  formatCurrency,
  InvoiceRecord,
  QuotationRecord,
  StudioSettingsRecord,
} from '../../types';

interface DocumentPreviewModalProps {
  mode: 'quotation' | 'invoice';
  quotation?: QuotationRecord | null;
  invoice?: InvoiceRecord | null;
  settings: StudioSettingsRecord;
  onClose: () => void;
}

export function DocumentPreviewModal({
  mode,
  quotation,
  invoice,
  settings,
  onClose,
}: DocumentPreviewModalProps) {
  const docData = mode === 'quotation' ? quotation : invoice;
  if (!docData) return null;

  const docNumber =
    mode === 'quotation'
      ? (quotation as QuotationRecord).quoteNumber
      : (invoice as InvoiceRecord).invoiceNumber;

  const discountAmount = (docData.subtotal * (docData.discountPercent || 0)) / 100;
  const balanceDue =
    mode === 'invoice'
      ? Math.max(0, docData.total - ((invoice as InvoiceRecord).amountPaid || 0))
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${mode === 'quotation' ? 'Quotation' : 'Invoice'} preview`}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full max-h-[92vh] overflow-y-auto my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toolbar (hidden in print) */}
        <div className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-4 no-print">
          <div className="text-sm font-medium text-slate-800">
            {mode === 'quotation' ? 'Commercial Quotation' : 'Tax Invoice'} ·{' '}
            <span className="font-mono">{docNumber}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              aria-label="Close document preview"
              onClick={onClose}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Sheet */}
        <div id="printable-document" className="p-8 sm:p-12 bg-white text-slate-900">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between gap-6 pb-8 border-b border-slate-200">
            <div className="flex items-start gap-4">
              <img
                src={FIRM_LOGO_URL}
                alt="N3Rah Tech logo"
                className="w-14 h-14 object-contain shrink-0 rounded-full"
              />
              <div>
                <div className="font-display text-2xl font-bold tracking-tight text-slate-900">
                  {settings.studioName}
                </div>
                <div className="text-xs text-slate-600 mt-1 space-y-0.5 max-w-xs">
                  <div className="font-medium text-slate-800">
                    {settings.legalEntity}
                  </div>
                  <div>{settings.address}</div>
                  <div>
                    {settings.email} · {settings.phone}
                  </div>
                  {settings.taxId && (
                    <div className="font-mono pt-0.5">
                      GSTIN / Tax ID: {settings.taxId}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="sm:text-right">
              <div className="font-display text-xl font-semibold text-slate-900 uppercase tracking-wide">
                {mode === 'quotation' ? 'Quotation' : 'Tax Invoice'}
              </div>
              <div className="font-mono text-sm font-semibold text-blue-700 mt-1">
                {docNumber}
              </div>
              <div className="text-xs text-slate-600 mt-3 space-y-1 font-mono tabular-nums">
                {mode === 'quotation' ? (
                  <div>
                    Valid Until: {(quotation as QuotationRecord).validUntil || '—'}
                  </div>
                ) : (
                  <>
                    <div>
                      Issue Date: {(invoice as InvoiceRecord).issueDate || '—'}
                    </div>
                    <div>
                      Due Date: {(invoice as InvoiceRecord).dueDate || '—'}
                    </div>
                  </>
                )}
                <div className="capitalize">
                  Status: {docData.status.replace('_', ' ')}
                </div>
              </div>
            </div>
          </div>

          {/* Client & Project Block */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200 text-xs">
            <div>
              <div className="font-semibold text-slate-500 mb-1.5">
                {mode === 'quotation' ? 'Prepared For' : 'Billed To'}
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {docData.clientName}
              </div>
              {docData.clientCompany && (
                <div className="text-slate-700 font-medium mt-0.5">
                  {docData.clientCompany}
                </div>
              )}
              {docData.clientEmail && (
                <div className="text-slate-600 mt-0.5">{docData.clientEmail}</div>
              )}
              {docData.clientAddress && (
                <div className="text-slate-600 mt-0.5 whitespace-pre-line">
                  {docData.clientAddress}
                </div>
              )}
              {mode === 'invoice' && (invoice as InvoiceRecord).clientTaxId && (
                <div className="font-mono text-slate-700 mt-1">
                  Client GSTIN: {(invoice as InvoiceRecord).clientTaxId}
                </div>
              )}
            </div>

            <div className="sm:text-right">
              <div className="font-semibold text-slate-500 mb-1.5">
                Engagement Reference
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {docData.projectTitle}
              </div>
              <div className="text-slate-600 mt-1">
                Billing Currency: {docData.currency}
              </div>
              {mode === 'invoice' && (invoice as InvoiceRecord).paymentMethod && (
                <div className="text-slate-600 mt-0.5">
                  Preferred Mode: {(invoice as InvoiceRecord).paymentMethod}
                </div>
              )}
            </div>
          </div>

          {/* Line Items Table */}
          <div className="py-6">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-300 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">Description</th>
                  <th className="py-2.5 px-3 font-semibold text-right">SAC</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Qty</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Rate</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {docData.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3.5 pr-4 text-slate-800">
                      {item.description}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-500 tabular-nums">
                      {item.sacCode || '998314'}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                      {formatCurrency(item.unitPrice, docData.currency)}
                    </td>
                    <td className="py-3.5 pl-3 text-right font-mono font-medium text-slate-900 tabular-nums">
                      {formatCurrency(
                        item.quantity * item.unitPrice,
                        docData.currency
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end pt-2 pb-8 border-b border-slate-200">
            <div className="w-full sm:w-80 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(docData.subtotal, docData.currency)}
                </span>
              </div>
              {docData.discountPercent > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Discount ({docData.discountPercent}%)</span>
                  <span className="font-mono tabular-nums">
                    - {formatCurrency(discountAmount, docData.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>GST / Tax ({docData.taxRate}%)</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(docData.taxAmount, docData.currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-slate-300 text-base font-semibold text-slate-900">
                <span>Grand Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(docData.total, docData.currency)}
                </span>
              </div>
              {mode === 'invoice' && (
                <>
                  <div className="flex justify-between text-emerald-700 text-xs pt-1">
                    <span>Amount Received</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(
                        (invoice as InvoiceRecord).amountPaid || 0,
                        docData.currency
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-slate-900 text-sm">
                    <span>Balance Due</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(balanceDue, docData.currency)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Payment Details & Terms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 text-xs text-slate-600">
            <div>
              <div className="font-semibold text-slate-900 mb-2">
                Remittance & Payment Details
              </div>
              <div className="space-y-1 font-mono">
                <div>Bank: {settings.bankName}</div>
                <div>Account Name: {settings.accountName}</div>
                <div>Account No: {settings.accountNumber}</div>
                <div>IFSC / SWIFT: {settings.ifscOrSwift}</div>
                {settings.upiId && <div>UPI ID: {settings.upiId}</div>}
              </div>
            </div>

            <div>
              <div className="font-semibold text-slate-900 mb-2">
                {mode === 'quotation'
                  ? 'Commercial Terms & Conditions'
                  : 'Notes & Settlement Terms'}
              </div>
              <p className="leading-relaxed whitespace-pre-line">
                {mode === 'quotation'
                  ? (quotation as QuotationRecord).terms || settings.defaultTerms
                  : (invoice as InvoiceRecord).notes || settings.defaultTerms}
              </p>
            </div>
          </div>

          <div className="mt-10 pt-4 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400">
            <span>Generated by {settings.studioName} Operations Console</span>
            <span>Computer-generated document · Valid without wet signature</span>
          </div>
        </div>
      </div>
    </div>
  );
}
