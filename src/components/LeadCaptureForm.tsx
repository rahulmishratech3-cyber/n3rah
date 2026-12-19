import React, { useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { db } from '../firebase';
import { EstimatePrefill, LegalSlug } from '../types';

interface LeadCaptureFormProps {
  prefill: EstimatePrefill | null;
  onNavigateLegal: (slug: LegalSlug) => void;
}

const SERVICE_OPTIONS = [
  'Bespoke Business Website',
  'N3Shop E-Commerce Store',
  'Mobile / Desktop Application',
  'Custom SaaS MVP / Portal',
  'WhatsApp & Workflow Automation',
  'Cloud Maintenance & Security Retainer',
];

const TIMELINE_OPTIONS = [
  'Immediate (Within 2 weeks)',
  'Standard (3 – 6 weeks)',
  'Planned Quarter (2 – 3 months)',
  'Exploratory / Scoping',
];

export function LeadCaptureForm({
  prefill,
  onNavigateLegal,
}: LeadCaptureFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [serviceType, setServiceType] = useState(SERVICE_OPTIONS[0]);
  const [budgetRange, setBudgetRange] = useState('₹25,000 – ₹75,000');
  const [timeline, setTimeline] = useState(TIMELINE_OPTIONS[1]);
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (SERVICE_OPTIONS.includes(prefill.serviceType)) {
      setServiceType(prefill.serviceType);
    } else {
      setServiceType(SERVICE_OPTIONS[0]);
    }
    setBudgetRange(prefill.budgetRange.slice(0, 80));
    setMessage(prefill.summary.slice(0, 2400));
    setSubmittedRef(null);
  }, [prefill]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();
    const trimmedCompany = company.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setErrorMsg('Please enter your full name (2 to 120 characters).');
      return;
    }
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ||
      trimmedEmail.length > 160
    ) {
      setErrorMsg('Please enter a valid work or personal email address.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMsg(
        'Please share a brief summary of your project requirements (at least 10 characters).'
      );
      return;
    }
    if (!consentAccepted) {
      setErrorMsg(
        'Please confirm acceptance of the Privacy Policy and Terms of Service.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: trimmedName.slice(0, 120),
        email: trimmedEmail.slice(0, 160),
        phone: trimmedPhone.slice(0, 32),
        company: trimmedCompany.slice(0, 120),
        serviceType: serviceType.slice(0, 100),
        budgetRange: budgetRange.trim().slice(0, 80),
        timeline: timeline.slice(0, 80),
        message: trimmedMessage.slice(0, 2500),
        status: 'new',
        source: prefill ? 'cost_estimator' : 'contact_form',
        estimatedValue: prefill?.estimatedValue ?? 0,
        currency: prefill?.currency ?? 'INR',
        assignedTo: 'Rahul Mishra',
        nextFollowUp: '',
        notes: '',
        consentAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'leads'), payload);
      setSubmittedRef(docRef.id.slice(0, 8).toUpperCase());
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setMessage('');
      setConsentAccepted(false);
    } catch (err) {
      console.error('Failed to submit lead:', err);
      setErrorMsg(
        'We could not submit your inquiry right now. Please try again or email n3rah.tech3@gmail.com directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060B14] border border-slate-300 dark:border-white/15 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/25 dark:focus:ring-sky-400/30 focus:border-blue-600 dark:focus:border-sky-400';

  return (
    <section id="contact" className="py-16 bg-slate-100/75 dark:bg-[#0A1120] transition-colors">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Direct Studio Information */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-7 space-y-5 text-sm">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                Direct Founder Channels
              </h2>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-blue-600 dark:text-sky-400 mt-1 shrink-0" />
                <div>
                  <div className="font-medium text-slate-950 dark:text-white">Direct Email</div>
                  <a
                    href="mailto:n3rah.tech3@gmail.com"
                    className="text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-400 transition-colors"
                  >
                    n3rah.tech3@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-sky-400 mt-1 shrink-0" />
                <div>
                  <div className="font-medium text-slate-950 dark:text-white">Studio Location</div>
                  <div className="text-slate-600 dark:text-slate-300">
                    Delhi NCR, India · Serving clients worldwide
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-sky-400 mt-1 shrink-0" />
                <div>
                  <div className="font-medium text-slate-950 dark:text-white">
                    Mutual NDA & Confidentiality
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    Proprietary project briefs and codebases remain strictly
                    confidential from your first message.
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
              <div className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                What happens after you submit?
              </div>
              <p>
                1. Your brief enters our engineering CRM and is reviewed
                directly by Rahul Mishra or Vaibhaw Mishra.
              </p>
              <p>
                2. Within 24 business hours, we share a clear architecture
                outline, clarifying questions, and a 30-minute discovery link.
              </p>
              <p>
                3. Following alignment, you receive an official numbered
                commercial quotation with fixed milestones.
              </p>
            </div>
          </div>

          {/* Lead Capture Form */}
          <div className="lg:col-span-7 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8">
            {submittedRef ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <h3 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                  Project brief received
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                  Reference ID{' '}
                  <span className="font-mono font-semibold text-blue-700 dark:text-sky-400">
                    N3-{submittedRef}
                  </span>
                  . Your inquiry has been logged in our engineering CRM. Rahul
                  or Vaibhaw will reply within 24 business hours with next steps.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="px-4 py-2 text-sm font-medium text-slate-900 dark:text-white bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/15 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rohan Mehta"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-email"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Work Email *
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@company.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      maxLength={32}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-company"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Company / Organization
                    </label>
                    <input
                      id="lead-company"
                      type="text"
                      maxLength={120}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Organization name"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="lead-service"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Service Needed
                    </label>
                    <select
                      id="lead-service"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className={inputClass}
                    >
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="lead-budget"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Target Budget
                    </label>
                    <input
                      id="lead-budget"
                      type="text"
                      maxLength={80}
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      placeholder="e.g. ₹40,000 – ₹80,000"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-timeline"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Desired Timeline
                    </label>
                    <select
                      id="lead-timeline"
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className={inputClass}
                    >
                      {TIMELINE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lead-message"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Project Goals & Specifications *
                  </label>
                  <textarea
                    id="lead-message"
                    rows={4}
                    required
                    maxLength={2500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe what you need built, key integrations (payments, WhatsApp, CRM), or problems with your current website..."
                    className={inputClass}
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 dark:border-white/25 bg-white dark:bg-[#060B14] text-blue-700 dark:text-sky-400 focus:ring-blue-600"
                  />
                  <span className="leading-relaxed">
                    I consent to N3Rah Tech storing my inquiry details to prepare
                    a project proposal in accordance with the{' '}
                    <button
                      type="button"
                      onClick={() => onNavigateLegal('privacy-policy')}
                      className="text-blue-700 dark:text-sky-400 underline hover:text-blue-900 dark:hover:text-sky-300 cursor-pointer"
                    >
                      Privacy Policy
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={() => onNavigateLegal('terms-of-service')}
                      className="text-blue-700 dark:text-sky-400 underline hover:text-blue-900 dark:hover:text-sky-300 cursor-pointer"
                    >
                      Terms of Service
                    </button>
                    .
                  </span>
                </label>

                {errorMsg && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-500/30 rounded-lg px-3.5 py-2.5"
                  >
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting
                    ? 'Submitting Brief...'
                    : 'Request Technical Proposal'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
