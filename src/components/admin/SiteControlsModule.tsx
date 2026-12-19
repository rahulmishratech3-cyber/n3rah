import { FormEvent, useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Globe,
  LayoutGrid,
  Megaphone,
  MessageCircle,
  RotateCcw,
  Save,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../../firebase';
import { DEFAULT_SITE_CONFIG, SiteConfigRecord } from '../../types';

interface SiteControlsModuleProps {
  config: SiteConfigRecord;
  onConfigUpdated: (next: SiteConfigRecord) => void;
}

const SECTION_TOGGLES: {
  key:
    | 'showServicesSection'
    | 'showWorkSection'
    | 'showTestimonialsSection'
    | 'showWhyUsSection'
    | 'showFaqSection';
  title: string;
  description: string;
}[] = [
  {
    key: 'showServicesSection',
    title: 'Services Section',
    description: 'Show the core offerings grid (Websites, Apps, Automation).',
  },
  {
    key: 'showWorkSection',
    title: 'Selected Work Section',
    description: 'Display N3Rah Rakt, N3Rah Book, and N3Rah HRMS case cards.',
  },
  {
    key: 'showTestimonialsSection',
    title: 'Client Testimonials Carousel & Form',
    description: 'Show verified reviews carousel and public review submission form.',
  },
  {
    key: 'showWhyUsSection',
    title: 'Why Work With Us Section',
    description: 'Show the concise founder-led studio promise strip.',
  },
  {
    key: 'showFaqSection',
    title: 'Quick FAQ Accordion',
    description: 'Display common buyer questions and direct answers.',
  },
];

export function SiteControlsModule({
  config,
  onConfigUpdated,
}: SiteControlsModuleProps) {
  const [form, setForm] = useState<SiteConfigRecord>(config);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setForm(config);
  }, [config]);

  const updateField = <K extends keyof SiteConfigRecord>(
    key: K,
    value: SiteConfigRecord[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedNotice('');

    const cleanStudioName = form.studioName.trim().slice(0, 80);
    const cleanHeroTitle = form.heroTitle.trim().slice(0, 180);

    if (cleanStudioName.length < 2) {
      setErrorMsg('Studio Name must be at least 2 characters.');
      return;
    }
    if (cleanHeroTitle.length < 4) {
      setErrorMsg('Hero Headline must be at least 4 characters.');
      return;
    }

    const payload = {
      studioName: cleanStudioName,
      locationText: form.locationText.trim().slice(0, 120),
      contactEmail: form.contactEmail.trim().slice(0, 160),
      contactPhone: form.contactPhone.trim().slice(0, 40),
      heroEyebrow: form.heroEyebrow.trim().slice(0, 120),
      heroTitle: cleanHeroTitle,
      heroSubtitle: form.heroSubtitle.trim().slice(0, 450),
      heroPrimaryCta: form.heroPrimaryCta.trim().slice(0, 60),
      heroSecondaryCta: form.heroSecondaryCta.trim().slice(0, 60),
      footerTagline: form.footerTagline.trim().slice(0, 320),
      linkedinUrl: form.linkedinUrl.trim().slice(0, 240),
      githubUrl: form.githubUrl.trim().slice(0, 240),
      instagramUrl: form.instagramUrl.trim().slice(0, 240),
      whatsappEnabled: Boolean(form.whatsappEnabled),
      whatsappNumber: form.whatsappNumber.replace(/[^\d+]/g, '').slice(0, 24),
      whatsappTitle: form.whatsappTitle.trim().slice(0, 80),
      whatsappSubtitle: form.whatsappSubtitle.trim().slice(0, 120),
      whatsappGreeting: form.whatsappGreeting.trim().slice(0, 320),
      whatsappDefaultMessage: form.whatsappDefaultMessage.trim().slice(0, 240),
      showAnnouncement: Boolean(form.showAnnouncement),
      announcementText: form.announcementText.trim().slice(0, 180),
      showServicesSection: Boolean(form.showServicesSection),
      showWorkSection: Boolean(form.showWorkSection),
      showTestimonialsSection: Boolean(form.showTestimonialsSection),
      showWhyUsSection: Boolean(form.showWhyUsSection),
      showFaqSection: Boolean(form.showFaqSection),
      updatedBy: auth.currentUser?.uid || 'admin',
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    try {
      await setDoc(doc(db, 'site_config', 'public'), payload);
      onConfigUpdated({
        ...form,
        ...payload,
        updatedAt: form.updatedAt,
      });
      setSavedNotice('All live website controls saved to Firestore.');
      window.setTimeout(() => setSavedNotice(''), 4000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'site_config/public');
      setErrorMsg('Could not save site controls. Please review your fields and retry.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setForm(DEFAULT_SITE_CONFIG);
    setSavedNotice('');
    setErrorMsg('');
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950 tracking-tight">
            Site Content & WhatsApp Controls
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Control your Home page copy, announcement banner, section
            visibility, contact details, social links, and floating WhatsApp
            chat widget in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Load Defaults
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B2A52] hover:bg-blue-900 rounded-lg cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save & Publish Live'}
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 px-4 py-3 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
          {errorMsg}
        </div>
      )}

      {/* WhatsApp Chat Widget Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-950">
                WhatsApp Chat Widget
              </h2>
              <p className="text-xs text-slate-500">
                Appears as a floating chat button on all public website pages.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.whatsappEnabled}
              onChange={(e) => updateField('whatsappEnabled', e.target.checked)}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
            />
            {form.whatsappEnabled ? 'Enabled on Website' : 'Disabled'}
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              WhatsApp Number (with country code)
            </label>
            <input
              type="text"
              maxLength={24}
              value={form.whatsappNumber}
              onChange={(e) => updateField('whatsappNumber', e.target.value)}
              placeholder="919811000000"
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Chat Drawer Title
            </label>
            <input
              type="text"
              maxLength={80}
              value={form.whatsappTitle}
              onChange={(e) => updateField('whatsappTitle', e.target.value)}
              placeholder="Chat with N3Rah Tech"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Response Time Subtitle
            </label>
            <input
              type="text"
              maxLength={120}
              value={form.whatsappSubtitle}
              onChange={(e) => updateField('whatsappSubtitle', e.target.value)}
              placeholder="Typically replies within 15 minutes"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Greeting Bubble Inside Drawer
            </label>
            <textarea
              rows={2}
              maxLength={320}
              value={form.whatsappGreeting}
              onChange={(e) => updateField('whatsappGreeting', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Pre-filled Message
            </label>
            <textarea
              rows={2}
              maxLength={240}
              value={form.whatsappDefaultMessage}
              onChange={(e) =>
                updateField('whatsappDefaultMessage', e.target.value)
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </section>

      {/* Hero Copy & CTAs */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-950">
              Home Hero Copy & Buttons
            </h2>
            <p className="text-xs text-slate-500">
              Edit the first impression headline, subtext, and button labels.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Eyebrow Label
            </label>
            <input
              type="text"
              maxLength={120}
              value={form.heroEyebrow}
              onChange={(e) => updateField('heroEyebrow', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Studio Display Name *
            </label>
            <input
              type="text"
              required
              maxLength={80}
              value={form.studioName}
              onChange={(e) => updateField('studioName', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Main Hero Headline *
          </label>
          <input
            type="text"
            required
            maxLength={180}
            value={form.heroTitle}
            onChange={(e) => updateField('heroTitle', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Hero Supporting Paragraph
          </label>
          <textarea
            rows={2}
            maxLength={450}
            value={form.heroSubtitle}
            onChange={(e) => updateField('heroSubtitle', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Primary Button Text
            </label>
            <input
              type="text"
              maxLength={60}
              value={form.heroPrimaryCta}
              onChange={(e) => updateField('heroPrimaryCta', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Secondary Button Text
            </label>
            <input
              type="text"
              maxLength={60}
              value={form.heroSecondaryCta}
              onChange={(e) => updateField('heroSecondaryCta', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </section>

      {/* Announcement Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-950">
                Top Announcement Banner
              </h2>
              <p className="text-xs text-slate-500">
                Optional slim bar shown at the top of the website for offers or
                booking availability.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.showAnnouncement}
              onChange={(e) => updateField('showAnnouncement', e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            {form.showAnnouncement ? 'Visible' : 'Hidden'}
          </label>
        </div>

        <input
          type="text"
          maxLength={180}
          value={form.announcementText}
          onChange={(e) => updateField('announcementText', e.target.value)}
          placeholder="Now booking new website & software builds for Q1..."
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
        />
      </section>

      {/* Home Page Section Visibility */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200">
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-950">
              Home Page Section Toggles
            </h2>
            <p className="text-xs text-slate-500">
              Turn any Home page section on or off anytime without editing code.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SECTION_TOGGLES.map((item) => {
            const checked = Boolean(form[item.key]);
            return (
              <label
                key={item.key}
                className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  checked
                    ? 'border-blue-200 bg-blue-50/40'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => updateField(item.key, e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {item.description}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Public Contact & Footer Links */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="pb-3 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-slate-950">
            Public Contact Info, Footer & Social Links
          </h2>
          <p className="text-xs text-slate-500">
            Displayed publicly in the website footer. Banking & GST details stay
            private inside Studio Settings.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Studio Location
            </label>
            <input
              type="text"
              maxLength={120}
              value={form.locationText}
              onChange={(e) => updateField('locationText', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Public Email
            </label>
            <input
              type="email"
              maxLength={160}
              value={form.contactEmail}
              onChange={(e) => updateField('contactEmail', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Public Phone
            </label>
            <input
              type="text"
              maxLength={40}
              value={form.contactPhone}
              onChange={(e) => updateField('contactPhone', e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Footer Description
          </label>
          <textarea
            rows={2}
            maxLength={320}
            value={form.footerTagline}
            onChange={(e) => updateField('footerTagline', e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              LinkedIn URL (Optional)
            </label>
            <input
              type="text"
              maxLength={240}
              value={form.linkedinUrl}
              onChange={(e) => updateField('linkedinUrl', e.target.value)}
              placeholder="https://linkedin.com/company/..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              GitHub URL (Optional)
            </label>
            <input
              type="text"
              maxLength={240}
              value={form.githubUrl}
              onChange={(e) => updateField('githubUrl', e.target.value)}
              placeholder="https://github.com/..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Instagram URL (Optional)
            </label>
            <input
              type="text"
              maxLength={240}
              value={form.instagramUrl}
              onChange={(e) => updateField('instagramUrl', e.target.value)}
              placeholder="https://instagram.com/..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0B2A52] hover:bg-blue-900 rounded-lg cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save & Publish Live'}
        </button>
      </div>
    </form>
  );
}
