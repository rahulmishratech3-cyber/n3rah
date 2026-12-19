import { ArrowLeft, Printer } from 'lucide-react';
import { getLegalDocument, LEGAL_DOCUMENTS } from '../data/legalDocuments';
import { LegalSlug } from '../types';

interface LegalPagesViewProps {
  activeSlug: LegalSlug;
  onSelectSlug: (slug: LegalSlug) => void;
  onBackHome: () => void;
}

export function LegalPagesView({
  activeSlug,
  onSelectSlug,
  onBackHome,
}: LegalPagesViewProps) {
  const doc = getLegalDocument(activeSlug);

  return (
    <main className="min-h-screen bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 py-14 transition-colors">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to N3Rah Tech
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-[#0F182B] border border-slate-300 dark:border-white/15 hover:border-[#0B2A52] dark:hover:border-sky-400/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Policy
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation across all 7 legal documents */}
          <aside className="lg:col-span-3 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-4 lg:sticky lg:top-24">
            <h2 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400 px-3 py-2">
              Legal & Compliance Library
            </h2>
            <nav aria-label="Legal documents" className="space-y-1">
              {LEGAL_DOCUMENTS.map((item) => {
                const active = item.slug === activeSlug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onSelectSlug(item.slug)}
                    className={`w-full text-left px-3 py-2.5 text-sm rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    {item.shortTitle}
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10 px-3 text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
              <div className="font-medium text-slate-900 dark:text-white">
                Grievance & Compliance Desk
              </div>
              <div>n3rah.tech3@gmail.com</div>
              <div>Delhi NCR, India</div>
            </div>
          </aside>

          {/* Document Body */}
          <article
            id="printable-document"
            className="lg:col-span-9 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-7 sm:p-10"
          >
            <header className="pb-6 mb-8 border-b border-slate-200 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                <span className="text-blue-700 dark:text-sky-400 font-medium">
                  N3Rah Tech Legal
                </span>
                <span aria-hidden="true">·</span>
                <span>Effective {doc.effectiveDate}</span>
                <span aria-hidden="true">·</span>
                <span>Jurisdiction: {doc.jurisdiction}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight mb-3">
                {doc.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {doc.subtitle}
              </p>
            </header>

            <div className="space-y-8 max-w-3xl">
              {doc.sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="space-y-2 pt-1 pl-5 list-disc text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <footer className="mt-10 pt-6 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span>Last Legal Review: {doc.lastReviewed}</span>
              <span>
                Questions or Mutual NDA requests:{' '}
                <a
                  href="mailto:n3rah.tech3@gmail.com"
                  className="text-blue-700 dark:text-sky-400 hover:underline"
                >
                  n3rah.tech3@gmail.com
                </a>
              </span>
            </footer>
          </article>
        </div>
      </div>
    </main>
  );
}
