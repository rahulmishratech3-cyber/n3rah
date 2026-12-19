import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { ArrowRightLeft, Eye, Plus, Search, Trash2, X } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../../firebase';
import {
  CurrencyCode,
  formatCurrency,
  LeadRecord,
  LineItem,
  QuotationRecord,
  QuotationStatus,
  StudioSettingsRecord,
} from '../../types';
import { DocumentPreviewModal } from './DocumentPreviewModal';

interface QuotationsModuleProps {
  quotations: QuotationRecord[];
  leads: LeadRecord[];
  settings: StudioSettingsRecord;
  prefillLead: LeadRecord | null;
  onClearPrefillLead: () => void;
  onConvertToInvoice: (quotation: QuotationRecord) => Promise<void>;
}

const QUOTE_STATUSES: { key: QuotationStatus; label: string; tone: string }[] = [
  { key: 'draft', label: 'Draft', tone: 'text-slate-600' },
  { key: 'sent', label: 'Sent', tone: 'text-blue-700' },
  { key: 'accepted', label: 'Accepted', tone: 'text-emerald-700' },
  { key: 'rejected', label: 'Rejected', tone: 'text-red-700' },
  { key: 'expired', label: 'Expired', tone: 'text-amber-700' },
];

function nextQuoteNumber(existing: QuotationRecord[]): string {
  const year = new Date().getFullYear();
  const nextIdx = existing.length + 1;
  return `QT-${year}-${String(nextIdx).padStart(3, '0')}`;
}

function defaultValidUntil(): string {
  const d = new Date(Date.now() + 14 * 86400000);
  return d.toISOString().slice(0, 10);
}

export function QuotationsModule({
  quotations,
  leads,
  settings,
  prefillLead,
  onClearPrefillLead,
  onConvertToInvoice,
}: QuotationsModuleProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | QuotationStatus>('all');
  const [search, setSearch] = useState('');
  const [previewDoc, setPreviewDoc] = useState<QuotationRecord | null>(null);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Builder Modal state
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [quoteNumber, setQuoteNumber] = useState('');
  const [leadId, setLeadId] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [status, setStatus] = useState<QuotationStatus>('draft');
  const [validUntil, setValidUntil] = useState(defaultValidUntil());
  const [discountPercent, setDiscountPercent] = useState(0);
  const [taxRate, setTaxRate] = useState(settings.defaultTaxRate);
  const [terms, setTerms] = useState(settings.defaultTerms);
  const [items, setItems] = useState<LineItem[]>([
    {
      id: 'item_1',
      description: 'Bespoke Web Engineering & Responsive Design System',
      sacCode: '998314',
      quantity: 1,
      unitPrice: 25000,
    },
  ]);
  const [saving, setSaving] = useState(false);

  const openNewBuilder = (lead?: LeadRecord) => {
    setEditingId(null);
    setQuoteNumber(nextQuoteNumber(quotations));
    setLeadId(lead?.id || '');
    setClientName(lead?.name || '');
    setClientEmail(lead?.email || '');
    setClientCompany(lead?.company || '');
    setClientAddress('');
    setProjectTitle(lead?.serviceType || 'Custom Software Engineering');
    setCurrency(lead?.currency || 'INR');
    setStatus('draft');
    setValidUntil(defaultValidUntil());
    setDiscountPercent(0);
    setTaxRate(settings.defaultTaxRate);
    setTerms(settings.defaultTerms);
    setItems([
      {
        id: `item_${Date.now()}`,
        description: lead?.serviceType
          ? `${lead.serviceType} — Architecture, Engineering & Launch`
          : 'Bespoke Web Platform Architecture & Development',
        sacCode: '998314',
        quantity: 1,
        unitPrice: lead?.estimatedValue && lead.estimatedValue > 0 ? lead.estimatedValue : 35000,
      },
    ]);
    setBuilderOpen(true);
  };

  useEffect(() => {
    if (prefillLead) {
      openNewBuilder(prefillLead);
      onClearPrefillLead();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillLead]);

  const openEditBuilder = (q: QuotationRecord) => {
    setEditingId(q.id);
    setQuoteNumber(q.quoteNumber);
    setLeadId(q.leadId || '');
    setClientName(q.clientName);
    setClientEmail(q.clientEmail);
    setClientCompany(q.clientCompany);
    setClientAddress(q.clientAddress);
    setProjectTitle(q.projectTitle);
    setCurrency(q.currency);
    setStatus(q.status);
    setValidUntil(q.validUntil);
    setDiscountPercent(q.discountPercent);
    setTaxRate(q.taxRate);
    setTerms(q.terms);
    setItems(q.items.length > 0 ? q.items : []);
    setBuilderOpen(true);
  };

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0),
    [items]
  );
  const afterDiscount = Math.max(0, subtotal - (subtotal * discountPercent) / 100);
  const taxAmount = Math.round((afterDiscount * taxRate) / 100);
  const total = Math.round(afterDiscount + taxAmount);

  const filteredQuotations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotations.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.quoteNumber.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q) ||
        item.clientCompany.toLowerCase().includes(q) ||
        item.projectTitle.toLowerCase().includes(q)
      );
    });
  }, [quotations, statusFilter, search]);

  const updateLineItem = (
    idx: number,
    field: keyof LineItem,
    value: string | number
  ) => {
    setItems((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const addLineItem = () => {
    if (items.length >= 20) return;
    setItems((prev) => [
      ...prev,
      {
        id: `item_${Date.now()}_${prev.length}`,
        description: '',
        sacCode: '998314',
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const removeLineItem = (idx: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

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
    const payload = {
      quoteNumber: quoteNumber
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9-]/g, '')
        .slice(0, 40),
      leadId: leadId.slice(0, 128),
      clientName: clientName.trim().slice(0, 120),
      clientEmail: clientEmail.trim().toLowerCase().slice(0, 160),
      clientCompany: clientCompany.trim().slice(0, 120),
      clientAddress: clientAddress.trim().slice(0, 300),
      projectTitle: projectTitle.trim().slice(0, 160),
      currency,
      items: cleanItems,
      subtotal,
      discountPercent: Math.max(0, Math.min(100, Number(discountPercent) || 0)),
      taxRate: Math.max(0, Math.min(50, Number(taxRate) || 0)),
      taxAmount,
      total,
      status,
      validUntil: validUntil.slice(0, 40),
      terms: terms.trim().slice(0, 2500),
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'quotations', editingId), payload);
      } else {
        await addDoc(collection(db, 'quotations'), {
          ...payload,
          createdBy: auth.currentUser?.uid || 'admin',
          createdAt: serverTimestamp(),
        });
        // If linked to a CRM lead and sent, advance lead stage
        if (leadId && status === 'sent') {
          await updateDoc(doc(db, 'leads', leadId), {
            status: 'proposal_sent',
            updatedAt: serverTimestamp(),
          });
        }
      }
      setBuilderOpen(false);
    } catch (error) {
      handleFirestoreError(
        error,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        editingId ? `quotations/${editingId}` : 'quotations'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: QuotationStatus) => {
    try {
      await updateDoc(doc(db, 'quotations', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `quotations/${id}`);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'quotations', id));
      setConfirmDeleteId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `quotations/${id}`);
    }
  };

  const handleConvert = async (q: QuotationRecord) => {
    setConvertingId(q.id);
    try {
      await onConvertToInvoice(q);
    } finally {
      setConvertingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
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
            All ({quotations.length})
          </button>
          {QUOTE_STATUSES.map((st) => (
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
              {quotations.filter((item) => item.status === st.key).length})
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
              placeholder="Search quote #, client..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>
          <button
            type="button"
            onClick={() => openNewBuilder()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Quotation
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredQuotations.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              No quotations created yet
            </p>
            <p className="text-xs text-slate-500">
              Build itemized proposals with GST calculation, PDF export, and
              one-click invoice conversion.
            </p>
            <button
              type="button"
              onClick={() => openNewBuilder()}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Create First Quotation
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-5 font-medium">Quote #</th>
                  <th className="py-3 px-4 font-medium">Client & Project</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Total</th>
                  <th className="py-3 px-4 font-medium">Valid Until</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQuotations.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-5 font-mono font-semibold text-slate-900">
                      {q.quoteNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900">
                        {q.clientName}
                        {q.clientCompany ? ` · ${q.clientCompany}` : ''}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {q.projectTitle}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`Status for ${q.quoteNumber}`}
                        value={q.status}
                        onChange={(e) =>
                          handleStatusChange(
                            q.id,
                            e.target.value as QuotationStatus
                          )
                        }
                        className="text-xs font-medium bg-transparent border border-slate-200 rounded-md px-2 py-1 text-slate-800 cursor-pointer"
                      >
                        {QUOTE_STATUSES.map((s) => (
                          <option key={s.key} value={s.key}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(q.total, q.currency)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">
                      {q.validUntil}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(q)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          PDF
                        </button>
                        <button
                          type="button"
                          disabled={convertingId === q.id}
                          onClick={() => handleConvert(q)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50 border border-emerald-200 rounded-md cursor-pointer disabled:opacity-50"
                        >
                          <ArrowRightLeft className="w-3 h-3" />
                          {convertingId === q.id ? 'Creating...' : 'Invoice'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditBuilder(q)}
                          className="px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md cursor-pointer"
                        >
                          Edit
                        </button>
                        {confirmDeleteId === q.id ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(q.id)}
                            className="px-2 py-1 text-[11px] font-medium text-white bg-red-700 rounded-md cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label="Delete quotation"
                            onClick={() => setConfirmDeleteId(q.id)}
                            className="p-1.5 text-slate-400 hover:text-red-700 rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quotation Builder Modal */}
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
                {editingId ? 'Edit Quotation' : 'Create Commercial Quotation'}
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
              {/* Optional CRM Lead Picker */}
              {!editingId && leads.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Auto-fill from CRM Lead (Optional)
                  </label>
                  <select
                    value={leadId}
                    onChange={(e) => {
                      const chosen = leads.find((l) => l.id === e.target.value);
                      setLeadId(e.target.value);
                      if (chosen) {
                        setClientName(chosen.name);
                        setClientEmail(chosen.email);
                        setClientCompany(chosen.company);
                        setProjectTitle(chosen.serviceType);
                        setCurrency(chosen.currency || 'INR');
                      }
                    }}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="">Select existing CRM lead...</option>
                    {leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} {l.company ? `(${l.company})` : ''} —{' '}
                        {l.serviceType}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Quote Number *
                  </label>
                  <input
                    required
                    value={quoteNumber}
                    onChange={(e) => setQuoteNumber(e.target.value)}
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
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Valid Until
                  </label>
                  <input
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as QuotationStatus)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  >
                    {QUOTE_STATUSES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    Client Address
                  </label>
                  <input
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="City, State, Postal Code"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Line Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-900">
                    Deliverable Line Items ({items.length}/20)
                  </label>
                  <button
                    type="button"
                    disabled={items.length >= 20}
                    onClick={addLineItem}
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
                        placeholder="Deliverable description"
                        value={item.description}
                        onChange={(e) =>
                          updateLineItem(idx, 'description', e.target.value)
                        }
                        className="col-span-6 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                      <input
                        placeholder="SAC"
                        value={item.sacCode}
                        onChange={(e) =>
                          updateLineItem(idx, 'sacCode', e.target.value)
                        }
                        className="col-span-2 px-2 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                      />
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateLineItem(
                            idx,
                            'quantity',
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                        className="col-span-1 px-2 py-2 text-xs font-mono border border-slate-300 rounded-lg text-right"
                      />
                      <input
                        type="number"
                        min={0}
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateLineItem(
                            idx,
                            'unitPrice',
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="col-span-2 px-2 py-2 text-xs font-mono border border-slate-300 rounded-lg text-right"
                      />
                      <button
                        type="button"
                        disabled={items.length <= 1}
                        onClick={() => removeLineItem(idx)}
                        className="col-span-1 inline-flex justify-center text-slate-400 hover:text-red-700 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tax, Discount & Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-slate-200">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Discount (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={discountPercent}
                      onChange={(e) =>
                        setDiscountPercent(Number(e.target.value) || 0)
                      }
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      GST / Tax (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                    />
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
                    <span>Tax ({taxRate}%)</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(taxAmount, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-sm text-slate-900 pt-1.5 border-t border-slate-200">
                    <span>Total Quotation</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(total, currency)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Milestone & Commercial Terms
                </label>
                <textarea
                  rows={3}
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBuilderOpen(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Quotation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Preview */}
      {previewDoc && (
        <DocumentPreviewModal
          mode="quotation"
          quotation={previewDoc}
          settings={settings}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
}
