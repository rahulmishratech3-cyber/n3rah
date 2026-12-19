import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  RotateCw,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { NfcCardProfile } from '../data/editorialData';
import { FIRM_LOGO_URL } from '../data/studioData';
import { usePublicTeamRoster } from '../services/teamRoster';
import { PublicPage } from '../types';

interface NfcCardPageProps {
  initialPreset?: string;
  onSelectPreset?: (id: string, slug: string) => void;
  onNavigatePage: (page: PublicPage) => void;
  onQuickInquire: (title: string, serviceType?: string) => void;
}

type CardAppearance = 'navy' | 'platinum';

function buildVCardContent(profile: NfcCardProfile): string {
  const safeName = profile.fullName.trim() || 'N3Rah Tech';
  const parts = safeName.split(/\s+/);
  const first = parts[0] || safeName;
  const last = parts.slice(1).join(' ');
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${last};${first};;;`,
    `FN:${safeName}`,
    `ORG:${profile.company}`,
    `TITLE:${profile.role}`,
    `TEL;TYPE=WORK,VOICE:${profile.phone}`,
    `EMAIL;TYPE=PREF,INTERNET:${profile.email}`,
    `URL:${profile.website}`,
    `ADR;TYPE=WORK:;;${profile.location};;;;`,
    `NOTE:${profile.tagline}`,
    'END:VCARD',
  ].join('\r\n');
}

function downloadVCard(profile: NfcCardProfile) {
  const vcf = buildVCardContent(profile);
  const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${profile.slug}.vcf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function DeterministicQrSvg({
  seed,
  fill,
  bg,
}: {
  seed: string;
  fill: string;
  bg: string;
}) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const size = 11;
  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTopLeft = x < 3 && y < 3;
      const inTopRight = x >= size - 3 && y < 3;
      const inBottomLeft = x < 3 && y >= size - 3;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const lx = inTopRight ? x - (size - 3) : x;
        const ly = inBottomLeft ? y - (size - 3) : y;
        if (lx === 0 || lx === 2 || ly === 0 || ly === 2 || (lx === 1 && ly === 1)) {
          cells.push({ x, y });
        }
        continue;
      }
      const bitIndex = (y * size + x) % 31;
      if (((hash >>> bitIndex) ^ (x * 7 + y * 13)) & 1) {
        cells.push({ x, y });
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size + 2} ${size + 2}`}
      className="w-24 h-24 rounded-md shrink-0"
      aria-label="Team member digital card QR code"
      role="img"
    >
      <rect width={size + 2} height={size + 2} fill={bg} rx="1" />
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x + 1}
          y={cell.y + 1}
          width="0.92"
          height="0.92"
          fill={fill}
          rx="0.1"
        />
      ))}
    </svg>
  );
}

export function NfcCardPage({
  initialPreset = 'rahul',
  onSelectPreset,
  onNavigatePage,
  onQuickInquire,
}: NfcCardPageProps) {
  const { nfcCards } = usePublicTeamRoster();
  const [selectedId, setSelectedId] = useState<string>(initialPreset);
  const [appearance, setAppearance] = useState<CardAppearance>('navy');
  const [flipped, setFlipped] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedId(initialPreset);
    setFlipped(false);
  }, [initialPreset]);

  const activeProfile =
    nfcCards.find(
      (card) => card.id === selectedId || card.slug === selectedId
    ) ?? nfcCards[0];

  const handleSelectMember = (card: NfcCardProfile) => {
    setSelectedId(card.id);
    setFlipped(false);
    onSelectPreset?.(card.id, card.slug);
  };

  const getDirectCardUrl = (slug: string) =>
    `${window.location.origin}/nfc-card/${slug}`;

  const handleCopyLink = async (card: NfcCardProfile) => {
    try {
      await navigator.clipboard.writeText(getDirectCardUrl(card.slug));
      setCopiedId(card.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const isNavyCard = appearance === 'navy';

  return (
    <main className="bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 transition-colors">
      {/* Page Header */}
      <section className="pt-16 pb-12 border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
            Official Team Digital Identity · Delhi NCR, India
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] max-w-3xl mb-4">
            N3Rah Tech Team NFC Contact Cards
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Verified digital NFC tap profiles for our co-founders and core
            engineering desks. Save contact details directly to your phone,
            connect on WhatsApp, or scan the QR back to share.
          </p>
        </div>
      </section>

      {/* Interactive Team NFC Card Hub */}
      <section className="py-16 bg-slate-100/75 dark:bg-[#0A1120] border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          {/* Team Member Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div
              role="tablist"
              aria-label="Select N3Rah Tech team member NFC card"
              className="flex items-center gap-1 p-1 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-lg overflow-x-auto max-w-full"
            >
              {nfcCards.map((card) => {
                const active = card.id === activeProfile.id;
                return (
                  <button
                    key={card.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => handleSelectMember(card)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {card.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
              <span>Verified N3Rah Team ID · {activeProfile.cardSerial}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Physical N3Rah Team NFC Card (Front & Back) */}
            <div className="lg:col-span-6 space-y-5">
              <div
                className={`relative w-full aspect-[1.586/1] rounded-2xl border p-6 sm:p-8 flex flex-col justify-between shadow-xl transition-all duration-300 ${
                  isNavyCard
                    ? 'bg-gradient-to-br from-[#0B2242] via-[#07152B] to-[#0E2D58] border-sky-400/35 text-white'
                    : 'bg-gradient-to-br from-[#EDF2F7] via-[#FFFFFF] to-[#DCE6F2] border-slate-300 text-slate-950'
                }`}
              >
                {!flipped ? (
                  <>
                    {/* Card Front */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="inline-flex items-center gap-3">
                        <img
                          src={FIRM_LOGO_URL}
                          alt="N3Rah Tech official logo"
                          className="w-12 h-12 object-contain rounded-full shrink-0"
                        />
                        <div>
                          <div
                            className={`font-display text-sm font-bold tracking-tight ${
                              isNavyCard ? 'text-white' : 'text-slate-950'
                            }`}
                          >
                            {activeProfile.company}
                          </div>
                          <div
                            className={`text-[11px] font-mono ${
                              isNavyCard ? 'text-sky-400' : 'text-blue-700'
                            }`}
                          >
                            TEAM NFC PASS · {activeProfile.cardSerial}
                          </div>
                        </div>
                      </div>
                      <Wifi
                        className={`w-5 h-5 rotate-90 ${
                          isNavyCard ? 'text-sky-400' : 'text-blue-700'
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <div
                        className={`font-display text-2xl sm:text-3xl font-bold tracking-tight ${
                          isNavyCard ? 'text-white' : 'text-slate-950'
                        }`}
                      >
                        {activeProfile.fullName}
                      </div>
                      <div
                        className={`text-sm mt-1 ${
                          isNavyCard ? 'text-slate-200' : 'text-slate-700'
                        }`}
                      >
                        {activeProfile.role}
                      </div>
                      <div
                        className={`mt-4 pt-3 border-t flex items-center justify-between gap-3 text-xs ${
                          isNavyCard
                            ? 'border-white/15 text-slate-300'
                            : 'border-slate-300 text-slate-600'
                        }`}
                      >
                        <span className="truncate">{activeProfile.location}</span>
                        <span
                          className={`font-mono shrink-0 ${
                            isNavyCard ? 'text-sky-400' : 'text-blue-700'
                          }`}
                        >
                          Tap to Connect
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Card Back with QR */}
                    <div className="flex items-center justify-between gap-4">
                      <span
                        className={`font-mono text-xs ${
                          isNavyCard ? 'text-sky-400' : 'text-blue-700'
                        }`}
                      >
                        SCAN QR OR TAP CARD
                      </span>
                      <span
                        className={`font-display text-xs font-semibold ${
                          isNavyCard ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {activeProfile.company}
                      </span>
                    </div>

                    <div className="flex items-center gap-5 my-auto">
                      <DeterministicQrSvg
                        seed={`${activeProfile.slug}-${activeProfile.email}-${activeProfile.cardSerial}`}
                        fill="#07152B"
                        bg="#FFFFFF"
                      />
                      <div className="min-w-0 space-y-1.5">
                        <div
                          className={`font-display text-base font-semibold truncate ${
                            isNavyCard ? 'text-white' : 'text-slate-950'
                          }`}
                        >
                          {activeProfile.fullName}
                        </div>
                        <div
                          className={`text-xs truncate ${
                            isNavyCard ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          {activeProfile.email}
                        </div>
                        <div
                          className={`text-xs font-mono ${
                            isNavyCard ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          {activeProfile.phone}
                        </div>
                        <div
                          className={`text-[11px] font-mono truncate pt-1 ${
                            isNavyCard ? 'text-sky-400' : 'text-blue-700'
                          }`}
                        >
                          /nfc-card/{activeProfile.slug}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`text-[11px] flex items-center justify-between ${
                        isNavyCard ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      <span>Official N3Rah Tech Staff Credential</span>
                      <span className="font-mono">{activeProfile.cardSerial}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Card View Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-3.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAppearance('navy')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      appearance === 'navy'
                        ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    N3Rah Navy Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setAppearance('platinum')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      appearance === 'platinum'
                        ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    Brushed Platinum
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setFlipped((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-300 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  {flipped ? 'Show Front' : 'Flip for QR Code'}
                </button>
              </div>
            </div>

            {/* Right: Instant Digital Contact Actions */}
            <div className="lg:col-span-6 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/10">
                <div>
                  <div className="text-xs font-medium text-blue-700 dark:text-sky-400 mb-1">
                    {activeProfile.department}
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                    {activeProfile.fullName}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    {activeProfile.role}
                  </p>
                </div>
                {activeProfile.photoUrl ? (
                  <img
                    src={activeProfile.photoUrl}
                    alt={activeProfile.fullName}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-xl object-cover object-top border border-slate-200 dark:border-white/15 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-display text-base font-bold flex items-center justify-center shrink-0">
                    {activeProfile.initials}
                  </div>
                )}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeProfile.tagline}
              </p>

              {/* Direct Contact Channels */}
              <div className="space-y-3 text-sm">
                <a
                  href={`mailto:${activeProfile.email}`}
                  className="flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-sky-400 transition-colors"
                >
                  <Mail className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                  <span>{activeProfile.email}</span>
                </a>
                <a
                  href={`tel:${activeProfile.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-sky-400 transition-colors"
                >
                  <Phone className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                  <span className="font-mono">{activeProfile.phone}</span>
                </a>
                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                  <MapPin className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                  <span>{activeProfile.location}</span>
                </div>
                <a
                  href={activeProfile.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-sky-400 transition-colors"
                >
                  <Globe className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                  <span>{activeProfile.website}</span>
                </a>
              </div>

              <div className="py-4 border-y border-slate-200 dark:border-white/10">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Core Focus
                </div>
                <div className="text-sm text-slate-800 dark:text-slate-200">
                  {activeProfile.specialties.join(' · ')}
                </div>
              </div>

              {/* Primary Contact Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => downloadVCard(activeProfile)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Save Contact (.vcf)
                </button>

                <a
                  href={activeProfile.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-300 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="w-4 h-4" />
                  WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => handleCopyLink(activeProfile)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-300 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === activeProfile.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      NFC URL Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy NFC Link
                    </>
                  )}
                </button>
              </div>

              {/* Direct Project Handoff */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono truncate">
                  Direct Tag URL: /nfc-card/{activeProfile.slug}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onQuickInquire(
                      `Direct Consultation via ${activeProfile.fullName}'s NFC Card`,
                      'Bespoke Business Website'
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start a Project with {activeProfile.label}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All Team NFC Cards Quick Directory */}
      <section className="py-20 bg-[#F6F9FC] dark:bg-[#060B14]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
                N3Rah Team Directory
              </p>
              <h2 className="font-display text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">
                All official team contact cards in one place.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigatePage('team')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Meet the Full Team
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {nfcCards.map((card) => {
              const isSelected = card.id === activeProfile.id;
              return (
                <div
                  key={card.id}
                  className={`bg-white dark:bg-[#0F182B] rounded-xl p-6 flex flex-col justify-between border transition-colors ${
                    isSelected
                      ? 'border-blue-600 dark:border-sky-400'
                      : 'border-slate-200 dark:border-white/10'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      {card.photoUrl ? (
                        <img
                          src={card.photoUrl}
                          alt={card.fullName}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-lg object-cover object-top border border-slate-200 dark:border-white/15 shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-display text-sm font-bold flex items-center justify-center shrink-0">
                          {card.initials}
                        </div>
                      )}
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {card.cardSerial}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                      {card.fullName}
                    </h3>
                    <p className="text-xs text-blue-700 dark:text-sky-400 mt-0.5 mb-3">
                      {card.role}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                      {card.tagline}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectMember(card)}
                      className="text-xs font-semibold text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 cursor-pointer"
                    >
                      {isSelected ? 'Viewing Card' : 'Inspect Card'}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadVCard(card)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      .vcf
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
