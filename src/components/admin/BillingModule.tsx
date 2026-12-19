import React, { useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { CheckCircle2, Eye, Plus, Search, Trash2, X } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../../firebase';
import {
  CurrencyCode,
  formatCurrency,
  InvoiceRecord,
  InvoiceStatus,
  LineItem,
  StudioSettingsRecord,
} from '../../types';
import { DocumentPreviewModal } from './DocumentPreviewModal';

interface BillingModuleProps {
  invoices: InvoiceRecord[];
  settings: StudioSettingsRecord;
}

const INVOICE_STATUSES: { key: InvoiceStatus; label: string; tone: string }[] = [
  { key: 'draft', label: 'Draft', tone: 'text-slate-600' },
  { key: 'sent', label: 'Sent', tone: 'text-blue-700' },
  { key: 'partially_paid', label: 'Partially Paid', tone: 'text-amber-700' },
  { key: 'paid', label: 'Paid', tone: 'text-emerald-700' },
  { key: 'overdue', label: 'Overdue', tone: 'text-red-700' },
  { key: 'cancelled', label: 'Cancelled', tone: 'text-slate-400' },
];

const PAYMENT_METHODS = [
  'Bank Transfer (NEFT / IMPS)',
  'UPI Business Transfer',
  'Razorpay Payment Link',
  'International Wire / Wise',
];

function nextInvoiceNumber(existing: InvoiceRecord[]): string {
  const year = new Date().getFullYear();
  return `INV-${year}-${String(existing.length + 1).padStart(3, '0')}`;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function plusDaysISO(days: number): string {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
}

export function BillingModule({ invoices, settings }: BillingModuleProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');
  const [search, setSearch] = useState('');
  const [previewDoc, setPreviewDoc] = useState<InvoiceRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Payment modal state
  const [paymentTarget, setPaymentTarget] = useState<InvoiceRecord | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('0');
  const [savingPayment, setSavingPayment] = useState(false);

  // Builder modal state
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientTaxId, setClientTaxId] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [status, setStatus] = useState<InvoiceStatus>('sent');
  const [issueDate, setIssueDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(plusDaysISO(7));
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [taxRate, setTaxRate] = useState(settings.defaultTaxRate);
  const [amountPaid, setAmountPaid] = useState(0);
  const [notes, setNotes] = useState(settings.defaultTerms);
  const [items, setItems] = useState<LineItem[]>([]);
  const [saving, setSaving] = useState(false);

  const revenueSummary = useMemo(() => {
    const active = invoices.filter(
      (i) => i.currency !== 'USD' && i.status !== 'cancelled'
    );
    const totalBilled = active.reduce((sum, i) => sum + (i.total || 0), 0);
    const collected = active.reduce((sum, i) => sum + (i.amountPaid || 0), 0);
    const outstanding = active
      .filter((i) => i.status !== 'draft')
      .reduce((sum, i) => sum + Math.max(0, i.total - (i.amountPaid || 0)), 0);
    const overdue = active
      .filter((i) => i.status === 'overdue')
      .reduce((sum, i) => sum + Math.max(0, i.total - (i.amountPaid || 0)), 0);

    return { totalBilled, collected, outstanding, overdue };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q) ||
        inv.clientCompany.toLowerCase().includes(q) ||
        inv.projectTitle.toLowerCase().includes(q)
      );
    });
  }, [invoices, statusFilter, search]);

  const openNewBuilder = () => {
    setEditingId(null);
    setInvoiceNumber(nextInvoiceNumber(invoices));
    setClientName('');
    setClientEmail('');
    setClientCompany('');
    setClientAddress('');
    setClientTaxId('');
    setProjectTitle('');
    setCurrency('INR');
    setStatus('sent');
    setIssueDate(todayISO());
    setDueDate(plusDaysISO(7));
    setPaymentMethod(PAYMENT_METHODS[0]);
    setDiscountPercent(0);
    setTaxRate(settings.defaultTaxRate);
    setAmountPaid(0);
    setNotes(settings.defaultTerms);
    setItems([
      {
        id: `inv_item_${Date.now()}`,
        description: 'Milestone 1 — Discovery, Architecture & Initial Engineering',
        sacCode: '998314',
        quantity: 1,
        unitPrice: 25000,
      },
    ]);
    setBuilderOpen(true);
  };

  const openEditBuilder = (inv: InvoiceRecord) => {
    setEditingId(inv.id);
    setInvoiceNumber(inv.invoiceNumber);
    setClientName(inv.clientName);
    setClientEmail(inv.clientEmail);
    setClientCompany(inv.clientCompany);
    setClientAddress(inv.clientAddress);
    setClientTaxId(inv.clientTaxId);
    setProjectTitle(inv.projectTitle);
    setCurrency(inv.currency);
    setStatus(inv.status);
    setIssueDate(inv.issueDate);
    setDueDate(inv.dueDate);
    setPaymentMethod(inv.paymentMethod || PAYMENT_METHODS[0]);
    setDiscountPercent(inv.discountPercent);
    setTaxRate(inv.taxRate);
    setAmountPaid(inv.amountPaid);
    setNotes(inv.notes);
    setItems(inv.items.length > 0 ? inv.items : []);
    setBuilderOpen(true);
  };

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0),
    [items]
  );
  const afterDiscount = Math.max(0, subtotal - (subtotal * discountPercent) / 100);
  const taxAmount = Math.round((afterDiscount * taxRate) / 100);
  const total = Math.round(afterDiscount + taxAmount);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanItems = items
      .filter((i) => i.description.trim().length > 0)
      .slice(0, 20)
      .map((i) => ({
        id: i.id.slice(0, 40),
        description: i.description.trim().slice(0, 240),
        sacCode: (i.sacCode || '998314').trim().slice(0, 20),
        quantity: Math.max(1, Number(i.quantity) || 1),
        unitPrice: Math.max(0, Number(i.unitPrice) || 0),
      }));

    if (cleanItems.length === 0 || clientName.trim().length < 2) return;

    setSaving(true);
    const safePaid = Math.max(0, Math.min(total, Number(amountPaid) || 0));
    const computedStatus: InvoiceStatus =
      status === 'cancelled' || status === 'draft'
        ? status
        : safePaid >= total && total > 0
          ? 'paid'
          : safePaid > 0
            ? 'partially_paid'
            : status;

    const payload = {
      invoiceNumber: invoiceNumber
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9-]/g, '')
        .slice(0, 40),
      quotationId: '',
      leadId: '',
      clientName: clientName.trim().slice(0, 120),
      clientEmail: clientEmail.trim().toLowerCase().slice(0, 160),
      clientCompany: clientCompany.trim().slice(0, 120),
      clientAddress: clientAddress.trim().slice(0, 300),
      clientTaxId: clientTaxId.trim().toUpperCase().slice(0, 40),
      projectTitle: projectTitle.trim().slice(0, 160),
      currency,
      items: cleanItems,
      subtotal,
      discountPercent: Math.max(0, Math.min(100, Number(discountPercent) || 0)),
      taxRate: Math.max(0, Math.min(50, Number(taxRate) || 0)),
      taxAmount,
      total,
      amountPaid: safePaid,
      status: computedStatus,
      issueDate: issueDate.slice(0, 40),
      dueDate: dueDate.slice(0, 40),
      paymentMethod: paymentMethod.slice(0, 80),
      notes: notes.trim().slice(0, 2000),
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'invoices', editingId), payload);
      } else {
        await addDoc(collection(db, 'invoices'), {
          ...payload,
          createdBy: auth.currentUser?.uid || 'admin',
          createdAt: serverTimestamp(),
        });
      }
      setBuilderOpen(false);
    } catch (error) {
      handleFirestoreError(
        error,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        editingId ? `invoices/${editingId}` : 'invoices'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentTarget) return;
    setSavingPayment(true);
    const nextPaid = Math.max(
      0,
      Math.min(paymentTarget.total, Number(paymentAmount) || 0)
    );
    const nextStatus: InvoiceStatus =
      nextPaid >= paymentTarget.total
        ? 'paid'
        : nextPaid > 0
          ? 'partially_paid'
          : 'sent';

    try {
      await updateDoc(doc(db, 'invoices', paymentTarget.id), {
        amountPaid: nextPaid,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setPaymentTarget(null);
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `invoices/${paymentTarget.id}`
      );
    } finally {
      setSavingPayment(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'invoices', id));
      setConfirmDeleteId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `invoices/${id}`);
    }
  };

  const getStatusMeta = (s: InvoiceStatus) =>
    INVOICE_STATUSES.find((st) => st.key === s) ?? INVOICE_STATUSES[0];

  return (
    <div className="space-y-6">
      {/* Financial Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Total Billed (INR)
          </div>
          <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums mt-1.5">
            {formatCurrency(revenueSummary.totalBilled, 'INR')}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Collected Revenue
          </div>
          <div className="font-mono text-xl font-semibold text-emerald-700 tabular-nums mt-1.5">
            {formatCurrency(revenueSummary.collected, 'INR')}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Outstanding Balance
          </div>
          <div className="font-mono text-xl font-semibold text-amber-700 tabular-nums mt-1.5">
            {formatCurrency(revenueSummary.outstanding, 'INR')}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Overdue Receivables
          </div>
          <div className="font-mono text-xl font-semibold text-red-700 tabular-nums mt-1.5">
            {formatCurrency(revenueSummary.overdue, 'INR')}
          </div>
        </div>
      </div>

      {/* Filter & Actions Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({invoices.length})
          </button>
          {INVOICE_STATUSES.map((st) => (
            <button
              key={st.key}
              type="button"
              onClick={() => setStatusFilter(st.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === st.key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st.label} (
              {invoices.filter((i) => i.status === st.key).length})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice #, client..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>
          <button
            type="button"
            onClick={openNewBuilder}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Invoice
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredInvoices.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              No invoices found
            </p>
            <p className="text-xs text-slate-500">
              Convert an accepted quotation into an invoice or generate a fresh
              GST-ready tax invoice directly.
            </p>
            <button
              type="button"
              onClick={openNewBuilder}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Create First Invoice
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-5 font-medium">Invoice #</th>
                  <th className="py-3 px-4 font-medium">Client & Engagement</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Total</th>
                  <th className="py-3 px-4 font-medium text-right">Paid</th>
                  <th className="py-3 px-4 font-medium">Due Date</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => {
                  const meta = getStatusMeta(inv.status);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5 font-mono font-semibold text-slate-900">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900">
                          {inv.clientName}
                          {inv.clientCompany ? ` · ${inv.clientCompany}` : ''}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {inv.projectTitle}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`font-medium ${meta.tone}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(inv.total, inv.currency)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-emerald-700 tabular-nums">
                        {formatCurrency(inv.amountPaid, inv.currency)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">
                        {inv.dueDate}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(inv)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            PDF
                          </button>
                          {inv.status !== 'paid' && inv.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => {
                                setPaymentTarget(inv);
                                setPaymentAmount(String(inv.total));
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50 border border-emerald-200 rounded-md cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Payment
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditBuilder(inv)}
                            className="px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md cursor-pointer"
                          >
                            Edit
                          </button>
                          {confirmDeleteId === inv.id ? (
                            <button
                              type="button"
                              onClick={() => handleDelete(inv.id)}
                              className="px-2 py-1 text-[11px] font-medium text-white bg-red-700 rounded-md cursor-pointer"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              aria-label="Delete invoice"
                              onClick={() => setConfirmDeleteId(inv.id)}
                              className="p-1.5 text-slate-400 hover:text-red-700 rounded-md cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      {paymentTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPaymentTarget(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-base font-semibold text-slate-900">
              Record Payment · {paymentTarget.invoiceNumber}
            </h3>
            <p className="text-xs text-slate-600">
              Invoice Total:{' '}
              <span className="font-mono font-semibold text-slate-900">
                {formatCurrency(paymentTarget.total, paymentTarget.currency)}
              </span>{' '}
              · Currently Paid:{' '}
              <span className="font-mono">
                {formatCurrency(paymentTarget.amountPaid, paymentTarget.currency)}
              </span>
            </p>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Total Cumulative Amount Received ({paymentTarget.currency})
                </label>
                <input
                  type="number"
                  min={0}
                  max={paymentTarget.total}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentTarget(null)}
                  className="px-4 py-2 text-xs text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPayment}
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                >
                  {savingPayment ? 'Updating...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Builder Modal */}
      {builderOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setBuilderOpen(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[92vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900">
                {editingId ? 'Edit Invoice' : 'Create Tax Invoice'}
              </h3>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Invoice Number *
                  </label>
                  <input
                    required
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Client Name *
                  </label>
                  <input
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Client Email
                  </label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Company
                  </label>
                  <input
                    value={clientCompany}
                    onChange={(e) => setClientCompany(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Project Title *
                  </label>
                  <input
                    required
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Client GSTIN / Tax ID
                  </label>
                  <input
                    value={clientTaxId}
                    onChange={(e) => setClientTaxId(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Client Billing Address
                </label>
                <input
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              {/* Line Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-900">
                    Billing Line Items ({items.length}/20)
                  </label>
                  <button
                    type="button"
                    disabled={items.length >= 20}
                    onClick={() =>
                      setItems((prev) => [
                        ...prev,
                        {
                          id: `inv_item_${Date.now()}_${prev.length}`,
                          description: '',
                          sacCode: '998314',
                          quantity: 1,
                          unitPrice: 0,
                        },
                      ])
                    }
                    className="text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer disabled:opacity-40"
                  >
                    + Add Line Item
                  </button>
                </div>
                <div className="space-y-2">
                  {items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 gap-2 items-center"
                    >
                      <input
                        required
                        placeholder="Milestone or service description"
                        value={item.description}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, description: e.target.value }
                                : row
                            )
                          )
                        }
                        className="col-span-6 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                      <input
                        placeholder="SAC"
                        value={item.sacCode}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, sacCode: e.target.value } : row
                            )
                          )
                        }
                        className="col-span-2 px-2 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                      />
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? {
                                    ...row,
                                    quantity: Math.max(
                                      1,
                                      Number(e.target.value) || 1
                                    ),
                                  }
                                : row
                            )
                          )
                        }
                        className="col-span-1 px-2 py-2 text-xs font-mono border border-slate-300 rounded-lg text-right"
                      />
                      <input
                        type="number"
                        min={0}
                        value={item.unitPrice}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? {
                                    ...row,
                                    unitPrice: Math.max(
                                      0,
                                      Number(e.target.value) || 0
                                    ),
                                  }
                                : row
                            )
                          )
                        }
                        className="col-span-2 px-2 py-2 text-xs font-mono border border-slate-300 rounded-lg text-right"
                      />
                      <button
                        type="button"
                        disabled={items.length <= 1}
                        onClick={() =>
                          setItems((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="col-span-1 inline-flex justify-center text-slate-400 hover:text-red-700 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-slate-200">
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Discount %
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={discountPercent}
                      onChange={(e) =>
                        setDiscountPercent(Number(e.target.value) || 0)
                      }
                      className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      GST %
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                      className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as InvoiceStatus)
                      }
                      className="w-full px-2 py-2 text-xs border border-slate-300 rounded-lg"
                    >
                      {INVOICE_STATUSES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(subtotal, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST / Tax ({taxRate}%)</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(taxAmount, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-sm text-slate-900 pt-1.5 border-t border-slate-200">
                    <span>Invoice Total</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(total, currency)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Invoice Notes & Settlement Terms
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBuilderOpen(false)}
                  className="px-4 py-2 text-xs text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewDoc && (
        <DocumentPreviewModal
          mode="invoice"
          invoice={previewDoc}
          settings={settings}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
}
