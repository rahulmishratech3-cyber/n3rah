import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Check } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../../firebase';
import { StudioSettingsRecord } from '../../types';

interface SettingsModuleProps {
  settings: StudioSettingsRecord;
  onSettingsUpdated: (next: StudioSettingsRecord) => void;
}

export function SettingsModule({
  settings,
  onSettingsUpdated,
}: SettingsModuleProps) {
  const [form, setForm] = useState<StudioSettingsRecord>(settings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleChange = (
    field: keyof StudioSettingsRecord,
    value: string | number
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSavedNotice(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      studioName: form.studioName.trim().slice(0, 120) || 'N3Rah Tech',
      legalEntity: form.legalEntity.trim().slice(0, 160),
      email: form.email.trim().toLowerCase().slice(0, 160),
      phone: form.phone.trim().slice(0, 40),
      address: form.address.trim().slice(0, 300),
      taxId: form.taxId.trim().toUpperCase().slice(0, 40),
      bankName: form.bankName.trim().slice(0, 120),
      accountName: form.accountName.trim().slice(0, 120),
      accountNumber: form.accountNumber.trim().slice(0, 60),
      ifscOrSwift: form.ifscOrSwift.trim().toUpperCase().slice(0, 40),
      upiId: form.upiId.trim().slice(0, 80),
      defaultTaxRate: Math.max(0, Math.min(50, Number(form.defaultTaxRate) || 0)),
      defaultTerms: form.defaultTerms.trim().slice(0, 2500),
      updatedBy: auth.currentUser?.uid || 'admin',
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'studio_settings', 'profile'), payload);
      onSettingsUpdated({
        ...form,
        defaultTaxRate: payload.defaultTaxRate,
      });
      setSavedNotice(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'studio_settings/profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Studio Billing Identity
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Automatically printed on all commercial quotations and GST tax
            invoices.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Studio Brand Name
            </label>
            <input
              required
              value={form.studioName}
              onChange={(e) => handleChange('studioName', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Registered Legal Entity
            </label>
            <input
              value={form.legalEntity}
              onChange={(e) => handleChange('legalEntity', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Billing Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Contact Phone
            </label>
            <input
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              GSTIN / Tax Registration ID
            </label>
            <input
              value={form.taxId}
              onChange={(e) => handleChange('taxId', e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Registered Studio Address
          </label>
          <input
            value={form.address}
            onChange={(e) => handleChange('address', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Bank & UPI Remittance Instructions
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Stored privately for authorized admins only and printed on client
            invoices.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Bank Name
            </label>
            <input
              value={form.bankName}
              onChange={(e) => handleChange('bankName', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Account Holder Name
            </label>
            <input
              value={form.accountName}
              onChange={(e) => handleChange('accountName', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Account Number
            </label>
            <input
              value={form.accountNumber}
              onChange={(e) => handleChange('accountNumber', e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              IFSC / SWIFT Code
            </label>
            <input
              value={form.ifscOrSwift}
              onChange={(e) => handleChange('ifscOrSwift', e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              UPI ID
            </label>
            <input
              value={form.upiId}
              onChange={(e) => handleChange('upiId', e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default GST / Tax Rate (%)
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={form.defaultTaxRate}
              onChange={(e) =>
                handleChange('defaultTaxRate', Number(e.target.value) || 0)
              }
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Default Commercial Terms & Milestone Schedule
          </label>
          <textarea
            rows={4}
            value={form.defaultTerms}
            onChange={(e) => handleChange('defaultTerms', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <div>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <Check className="w-3.5 h-3.5" />
                Studio billing profile saved
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving Profile...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </form>
  );
}
