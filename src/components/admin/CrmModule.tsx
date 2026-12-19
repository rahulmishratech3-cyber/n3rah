import React, { useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { FileText, Plus, Search, Trash2, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import {
  CurrencyCode,
  formatCurrency,
  formatTimestampDate,
  LeadRecord,
  LeadSource,
  LeadStatus,
} from '../../types';

interface CrmModuleProps {
  leads: LeadRecord[];
  onCreateQuotationFromLead: (lead: LeadRecord) => void;
}

const LEAD_STAGES: { key: LeadStatus; label: string; colorClass: string }[] = [
  { key: 'new', label: 'New', colorClass: 'text-blue-700' },
  { key: 'contacted', label: 'Contacted', colorClass: 'text-slate-700' },
  { key: 'qualified', label: 'Qualified', colorClass: 'text-amber-700' },
  { key: 'proposal_sent', label: 'Proposal Sent', colorClass: 'text-indigo-700' },
  { key: 'won', label: 'Won', colorClass: 'text-emerald-700' },
  { key: 'lost', label: 'Lost', colorClass: 'text-red-700' },
];

export function CrmModule({
  leads,
  onCreateQuotationFromLead,
}: CrmModuleProps) {
  const [stageFilter, setStageFilter] = useState<'all' | LeadStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Edit state for selected lead
  const [editStatus, setEditStatus] = useState<LeadStatus>('new');
  const [editValue, setEditValue] = useState<string>('0');
  const [editCurrency, setEditCurrency] = useState<CurrencyCode>('INR');
  const [editAssigned, setEditAssigned] = useState('Rahul Mishra');
  const [editFollowUp, setEditFollowUp] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Add new manual lead state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newService, setNewService] = useState('Bespoke Business Website');
  const [newValue, setNewValue] = useState('45000');
  const [newCurrency, setNewCurrency] = useState<CurrencyCode>('INR');
  const [newSource, setNewSource] = useState<LeadSource>('manual');
  const [newMessage, setNewMessage] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  const openLeadEditor = (lead: LeadRecord) => {
    setSelectedLead(lead);
    setEditStatus(lead.status);
    setEditValue(String(lead.estimatedValue || 0));
    setEditCurrency(lead.currency || 'INR');
    setEditAssigned(lead.assignedTo || 'Rahul Mishra');
    setEditFollowUp(lead.nextFollowUp || '');
    setEditNotes(lead.notes || '');
  };

  const filteredLeads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return leads.filter((lead) => {
      if (stageFilter !== 'all' && lead.status !== stageFilter) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.serviceType.toLowerCase().includes(q)
      );
    });
  }, [leads, stageFilter, searchTerm]);

  const handleSaveLeadUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    setSavingEdit(true);
    const path = `leads/${selectedLead.id}`;
    try {
      await updateDoc(doc(db, 'leads', selectedLead.id), {
        status: editStatus,
        estimatedValue: Math.max(0, Number(editValue) || 0),
        currency: editCurrency,
        assignedTo: editAssigned.trim().slice(0, 80),
        nextFollowUp: editFollowUp.trim().slice(0, 40),
        notes: editNotes.trim().slice(0, 3000),
        updatedAt: serverTimestamp(),
      });
      setSelectedLead(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim().length < 2 || !newEmail.includes('@')) return;
    setSavingNew(true);
    try {
      await addDoc(collection(db, 'leads'), {
        name: newName.trim().slice(0, 120),
        email: newEmail.trim().toLowerCase().slice(0, 160),
        phone: newPhone.trim().slice(0, 32),
        company: newCompany.trim().slice(0, 120),
        serviceType: newService.trim().slice(0, 100),
        budgetRange: formatCurrency(Number(newValue) || 0, newCurrency),
        timeline: 'To be finalized',
        message: (newMessage.trim() || 'Added directly via studio CRM.').slice(
          0,
          2500
        ),
        status: 'new',
        source: newSource,
        estimatedValue: Math.max(0, Number(newValue) || 0),
        currency: newCurrency,
        assignedTo: 'Rahul Mishra',
        nextFollowUp: '',
        notes: '',
        consentAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShowAddModal(false);
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewCompany('');
      setNewMessage('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'leads');
    } finally {
      setSavingNew(false);
    }
  };

  const handleDeleteLead = async (id: string) => {
    const path = `leads/${id}`;
    try {
      await deleteDoc(doc(db, 'leads', id));
      setConfirmDeleteId(null);
      if (selectedLead?.id === id) setSelectedLead(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const getStageLabel = (status: LeadStatus) =>
    LEAD_STAGES.find((s) => s.key === status) ?? LEAD_STAGES[0];

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setStageFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({leads.length})
          </button>
          {LEAD_STAGES.map((stage) => {
            const count = leads.filter((l) => l.status === stage.key).length;
            return (
              <button
                key={stage.key}
                type="button"
                onClick={() => setStageFilter(stage.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stageFilter === stage.key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {stage.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search leads, companies..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </button>
        </div>
      </div>

      {/* CRM Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredLeads.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              No matching leads found
            </p>
            <p className="text-xs text-slate-500">
              Inquiries submitted on your landing page appear here automatically,
              or add a client opportunity manually.
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Create First Lead
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-5 font-medium">Client & Company</th>
                  <th className="py-3 px-4 font-medium">Service Scope</th>
                  <th className="py-3 px-4 font-medium">Stage</th>
                  <th className="py-3 px-4 font-medium text-right">Est. Value</th>
                  <th className="py-3 px-4 font-medium">Owner / Follow-up</th>
                  <th className="py-3 px-4 font-medium text-right">Created</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.map((lead) => {
                  const stage = getStageLabel(lead.status);
                  return (
                    <tr key={lead.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => openLeadEditor(lead)}
                          className="text-left group cursor-pointer"
                        >
                          <div className="font-medium text-slate-900 group-hover:text-blue-700">
                            {lead.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {lead.company ? `${lead.company} · ` : ''}
                            {lead.email}
                          </div>
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-800">{lead.serviceType}</div>
                        <div className="text-[11px] text-slate-500">
                          Source: {lead.source.replace('_', ' ')}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`font-medium ${stage.colorClass}`}>
                          {stage.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-900 tabular-nums">
                        {lead.estimatedValue > 0
                          ? formatCurrency(lead.estimatedValue, lead.currency)
                          : lead.budgetRange || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div>{lead.assignedTo || 'Unassigned'}</div>
                        {lead.nextFollowUp && (
                          <div className="text-[11px] font-mono text-amber-700">
                            Follow-up: {lead.nextFollowUp}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-500 tabular-nums whitespace-nowrap">
                        {formatTimestampDate(lead.createdAt)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onCreateQuotationFromLead(lead)}
                            title="Create quotation for this client"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-md transition-colors cursor-pointer"
                          >
                            <FileText className="w-3 h-3" />
                            Quote
                          </button>
                          <button
                            type="button"
                            onClick={() => openLeadEditor(lead)}
                            className="px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer"
                          >
                            Manage
                          </button>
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

      {/* Lead Editor Modal */}
      {selectedLead && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedLead(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {selectedLead.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedLead.company || 'Individual'} · {selectedLead.email}
                  {selectedLead.phone ? ` · ${selectedLead.phone}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLeadUpdate} className="p-6 space-y-5">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs space-y-1.5">
                <div className="font-semibold text-slate-700">
                  Original Inquiry Brief ({selectedLead.serviceType})
                </div>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                  {selectedLead.message}
                </p>
                <div className="text-slate-500 pt-1">
                  Budget: {selectedLead.budgetRange || '—'} · Timeline:{' '}
                  {selectedLead.timeline || '—'}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Pipeline Stage
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    {LEAD_STAGES.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Assigned Lead Engineer
                  </label>
                  <select
                    value={editAssigned}
                    onChange={(e) => setEditAssigned(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="Rahul Mishra">Rahul Mishra</option>
                    <option value="Vaibhaw Mishra">Vaibhaw Mishra</option>
                    <option value="Joint Founders">Joint Founders</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Deal Value
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Currency
                  </label>
                  <select
                    value={editCurrency}
                    onChange={(e) =>
                      setEditCurrency(e.target.value as CurrencyCode)
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Next Follow-Up Date
                  </label>
                  <input
                    type="date"
                    value={editFollowUp}
                    onChange={(e) => setEditFollowUp(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Internal CRM Notes & Call Summary
                </label>
                <textarea
                  rows={4}
                  maxLength={3000}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Record discovery call outcomes, NDA status, decision makers, or technical objections..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                {confirmDeleteId === selectedLead.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-red-700 font-medium">
                      Confirm delete?
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteLead(selectedLead.id)}
                      className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-md cursor-pointer"
                    >
                      Yes, Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedLead.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-red-700 hover:text-red-800 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Lead
                  </button>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedLead;
                      setSelectedLead(null);
                      onCreateQuotationFromLead(target);
                    }}
                    className="px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
                  >
                    Create Quotation
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer disabled:opacity-60"
                  >
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Manual Lead Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Add Client Lead
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddLead} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Client Name *
                  </label>
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Company
                  </label>
                  <input
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Service
                  </label>
                  <input
                    value={newService}
                    onChange={(e) => setNewService(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Est. Value
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Currency
                  </label>
                  <select
                    value={newCurrency}
                    onChange={(e) =>
                      setNewCurrency(e.target.value as CurrencyCode)
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Lead Source
                </label>
                <select
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value as LeadSource)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="manual">Direct Call / WhatsApp</option>
                  <option value="referral">Client Referral</option>
                  <option value="contact_form">Contact Form</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Requirement Summary
                </label>
                <textarea
                  rows={3}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNew}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {savingNew ? 'Adding...' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
