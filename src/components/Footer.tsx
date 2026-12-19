import { LEGAL_DOCUMENTS } from '../data/legalDocuments';
import { FIRM_LOGO_URL } from '../data/studioData';
import {
  DEFAULT_SITE_CONFIG,
  LegalSlug,
  PublicPage,
  SiteConfigRecord,
} from '../types';

interface FooterProps {
  siteConfig?: SiteConfigRecord;
  onNavigatePage: (page: PublicPage) => void;
  onNavigateLegal: (slug: LegalSlug) => void;
}

export function Footer({
  siteConfig = DEFAULT_SITE_CONFIG,
  onNavigatePage,
  onNavigateLegal,
}: FooterProps) {
  const socials = [
    { label: 'LinkedIn', url: siteConfig.linkedinUrl },
    { label: 'GitHub', url: siteConfig.githubUrl },
    { label: 'Instagram', url: siteConfig.instagramUrl },
  ].filter((s) => Boolean(s.url && s.url.trim()));

  return (
    <footer className="bg-slate-100 dark:bg-[#040810] text-slate-700 dark:text-slate-300 border-t border-slate-200 dark:border-white/10 transition-colors">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-200 dark:border-white/10">
          {/* Studio column */}
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={() => onNavigatePage('home')}
              className="inline-flex items-center gap-3 font-display text-lg font-bold text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-400 transition-colors tracking-tight cursor-pointer"
            >
              <img
                src={FIRM_LOGO_URL}
                alt={`${siteConfig.studioName} logo`}
                className="w-11 h-11 object-contain shrink-0 rounded-full"
              />
              <span>{siteConfig.studioName}</span>
            </button>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              {siteConfig.footerTagline}
            </p>
            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 pt-1">
              <div>{siteConfig.locationText}</div>
              <div>
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="hover:text-blue-700 dark:hover:text-sky-400 transition-colors"
                >
                  {siteConfig.contactEmail}
                </a>
              </div>
              {siteConfig.contactPhone && (
                <div>
                  <a
                    href={`tel:${siteConfig.contactPhone.replace(/\s+/g, '')}`}
                    className="font-mono hover:text-blue-700 dark:hover:text-sky-400 transition-colors"
                  >
                    {siteConfig.contactPhone}
                  </a>
                </div>
              )}
              {socials.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-blue-700 dark:text-sky-400 hover:underline"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Pages column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400">
              Pages
            </h3>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  { label: 'Home', page: 'home' },
                  { label: 'Services & Products', page: 'services' },
                  { label: 'Case Studies & Work', page: 'work' },
                  { label: 'Team NFC Cards', page: 'nfc-card' },
                  { label: '3D NFC Card Studio', page: 'showcase-3d' },
                  { label: 'Blogs & Insights', page: 'blogs' },
                  { label: 'Team & Leadership', page: 'team' },
                  { label: 'Pricing & Estimator', page: 'pricing' },
                  { label: 'About N3Rah', page: 'about' },
                  { label: 'Client Portal', page: 'portal' },
                  { label: 'Contact & Proposal', page: 'contact' },
                ] as { label: string; page: PublicPage }[]
              ).map((item) => (
                <li key={item.page}>
                  <button
                    type="button"
                    onClick={() => onNavigatePage(item.page)}
                    className="text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-400 transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Comprehensive Legal Links */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400">
              Legal & Protection
            </h3>
            <ul className="space-y-2.5 text-sm">
              {LEGAL_DOCUMENTS.map((doc) => (
                <li key={doc.slug}>
                  <button
                    type="button"
                    onClick={() => onNavigateLegal(doc.slug)}
                    className="text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-400 transition-colors cursor-pointer"
                  >
                    {doc.shortTitle}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} N3Rah Tech. All rights reserved.
            Co-founded by Rahul Mishra & Vaibhaw Mishra.
          </div>
          <div>
            DPDP Act 2023 & GDPR Aligned · 100% Client IP Ownership
          </div>
        </div>
      </div>
    </footer>
  );
}
