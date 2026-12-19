import { useState } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { CASE_STUDIES, PortfolioCaseStudy } from '../data/studioData';
import { ResilientImage } from './ResilientImage';

interface PortfolioSectionProps {
  onRequestSimilar: (projectTitle: string, serviceCategory: string) => void;
}

const CATEGORIES = [
  'All Work',
  'Web Platforms',
  'Healthcare & Booking',
  'SaaS & Portals',
  'E-Commerce',
] as const;

export function PortfolioSection({ onRequestSimilar }: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>('All Work');
  const [selectedStudy, setSelectedStudy] = useState<PortfolioCaseStudy | null>(
    null
  );

  const visibleStudies =
    activeCategory === 'All Work'
      ? CASE_STUDIES
      : CASE_STUDIES.filter((item) => item.category === activeCategory);

  return (
    <section id="work" className="py-16 bg-[#F6F9FC] dark:bg-[#060B14] transition-colors">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            Showing {visibleStudies.length} verified case{' '}
            {visibleStudies.length === 1 ? 'study' : 'studies'}
          </div>

          <div
            role="tablist"
            aria-label="Filter portfolio by category"
            className="flex items-center gap-1 p-1 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-lg overflow-x-auto max-w-full"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {(() => {
          const renderCard = (study: PortfolioCaseStudy) => {
            const isContain = study.imageFit === 'contain';
            return (
              <article
                key={study.id}
                className="group bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25 rounded-xl overflow-hidden flex flex-col transition-colors"
              >
                <div
                  className={`aspect-[4/3] overflow-hidden border-b border-slate-200 dark:border-white/10 ${
                    isContain
                      ? `${study.imageBgClass || 'bg-white'} p-6 flex items-center justify-center`
                      : 'bg-slate-100 dark:bg-[#162238]'
                  }`}
                >
                  <ResilientImage
                    src={study.image}
                    alt={study.imageAlt}
                    fallbackTitle={study.client}
                    className={`w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                      isContain ? 'object-contain' : 'object-cover'
                    }`}
                  />
                </div>

                <div className="p-6 sm:p-7 flex flex-col flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-2">
                    <span>{study.client}</span>
                    <span aria-hidden="true">·</span>
                    <span>{study.industry}</span>
                    <span aria-hidden="true">·</span>
                    <span>{study.duration}</span>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white leading-snug mb-3">
                    {study.title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 flex-1">
                    {study.summary}
                  </p>

                  <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-white/10 mb-5">
                    {study.metrics.map((metric) => (
                      <div key={metric.label}>
                        <div className="font-mono text-base font-semibold text-blue-700 dark:text-sky-400 tabular-nums">
                          {metric.value}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {metric.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {study.stack.slice(0, 3).join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedStudy(study)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Read Architecture
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          };

          if (activeCategory === 'All Work' && visibleStudies.length > 3) {
            return (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {visibleStudies.slice(0, 3).map(renderCard)}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {visibleStudies.slice(3).map(renderCard)}
                </div>
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {visibleStudies.map(renderCard)}
            </div>
          );
        })()}
      </div>

      {/* Case Study Detail Modal */}
      {selectedStudy && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedStudy(null)}
        >
          <div
            className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/15 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto my-auto text-slate-900 dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white dark:bg-[#0F182B] border-b border-slate-200 dark:border-white/10 px-6 py-4 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {selectedStudy.client} · {selectedStudy.industry} ·{' '}
                {selectedStudy.year}
              </div>
              <button
                type="button"
                aria-label="Close case study details"
                onClick={() => setSelectedStudy(null)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h3
                  id="case-study-modal-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight mb-2 [text-wrap:balance]"
                >
                  {selectedStudy.title}
                </h3>
                <p className="text-sm font-medium text-blue-700 dark:text-sky-400">
                  Verified Outcome: {selectedStudy.headlineMetric}
                </p>
              </div>

              <div
                className={`aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 ${
                  selectedStudy.imageFit === 'contain'
                    ? `${selectedStudy.imageBgClass || 'bg-white'} p-6 flex items-center justify-center`
                    : 'bg-slate-100 dark:bg-[#162238]'
                }`}
              >
                <ResilientImage
                  src={selectedStudy.image}
                  alt={selectedStudy.imageAlt}
                  fallbackTitle={selectedStudy.client}
                  className={
                    selectedStudy.imageFit === 'contain'
                      ? 'w-full h-full object-contain'
                      : 'w-full h-full object-cover'
                  }
                />
              </div>

              <div className="grid grid-cols-3 gap-4 p-5 bg-slate-50 dark:bg-[#060B14] border border-slate-200 dark:border-white/10 rounded-lg">
                {selectedStudy.metrics.map((metric) => (
                  <div key={metric.label}>
                    <div className="font-mono text-lg font-semibold text-blue-700 dark:text-sky-400 tabular-nums">
                      {metric.value}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-display text-sm font-semibold text-slate-950 dark:text-white mb-2">
                    Business Challenge
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedStudy.problem}
                  </p>
                </div>
                <div>
                  <h4 className="font-display text-sm font-semibold text-slate-950 dark:text-white mb-2">
                    Engineering Solution
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedStudy.solution}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold text-slate-950 dark:text-white mb-3">
                  Key Deliverables Shipped
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedStudy.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                    >
                      <Check className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Architecture Stack: {selectedStudy.stack.join(' · ')}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedStudy.title;
                    const cat = selectedStudy.category;
                    setSelectedStudy(null);
                    onRequestSimilar(title, cat);
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Request Similar Build
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
