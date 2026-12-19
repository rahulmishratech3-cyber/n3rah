import { PortfolioSection } from '../components/PortfolioSection';
import { TESTIMONIALS } from '../data/studioData';
import { PublicPage } from '../types';

interface WorkPageProps {
  onNavigatePage: (page: PublicPage) => void;
  onQuickInquire: (title: string, serviceType?: string) => void;
}

export function WorkPage({ onNavigatePage, onQuickInquire }: WorkPageProps) {
  return (
    <main className="bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 transition-colors">
      <section className="pt-16 pb-6 border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 pb-10">
          <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
            Portfolio & Case Studies
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] max-w-3xl mb-5">
            Real systems shipped for manufacturing, healthcare, studios, and retail.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Every case study below pairs the underlying operational bottleneck
            with the exact architecture shipped and measurable post-launch
            performance.
          </p>
        </div>
      </section>

      <PortfolioSection
        onRequestSimilar={(title) =>
          onQuickInquire(`Similar build to ${title}`)
        }
      />

      {/* Client Testimonials directly adjacent to portfolio proof */}
      <section className="py-20 bg-slate-100/75 dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
                Client Verification
              </p>
              <h2 className="font-display text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">
                What business owners say after launch.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage('contact')}
              className="px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              Start Your Project
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono text-blue-700 dark:text-sky-400 mb-4">
                    {item.outcome}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed mb-6">
                    “{item.quote}”
                  </p>
                </div>
                <footer className="pt-4 border-t border-slate-200 dark:border-white/10">
                  <div className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                    {item.author}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.role}, {item.company}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
