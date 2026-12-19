import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SeoFaqItem } from '../data/seoContent';

interface FaqSectionProps {
  eyebrow: string;
  heading: string;
  subheading?: string;
  items: SeoFaqItem[];
  surfaceVariant?: 'canvas' | 'tinted';
}

export function FaqSection({
  eyebrow,
  heading,
  subheading,
  items,
  surfaceVariant = 'canvas',
}: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const sectionBg =
    surfaceVariant === 'tinted'
      ? 'bg-slate-100/75 dark:bg-[#0A1120]'
      : 'bg-[#F6F9FC] dark:bg-[#060B14]';

  return (
    <section
      aria-labelledby="faq-section-heading"
      className={`py-20 ${sectionBg} border-t border-slate-200 dark:border-white/10`}
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400">
              {eyebrow}
            </p>
            <h2
              id="faq-section-heading"
              className="font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]"
            >
              {heading}
            </h2>
            {subheading && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {subheading}
              </p>
            )}
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-white/10 border-y border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F182B] rounded-xl px-6">
            {items.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div key={item.id} className="py-5">
                  <h3 className="m-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="w-full flex items-start justify-between gap-4 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 rounded"
                    >
                      <span className="font-display text-base font-semibold text-slate-950 dark:text-white group-hover:text-blue-700 dark:group-hover:text-sky-400 transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-400 shrink-0 mt-0.5 transition-transform duration-200 ${
                          isOpen
                            ? 'rotate-180 text-blue-700 dark:text-sky-400'
                            : ''
                        }`}
                      />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    hidden={!isOpen}
                    className="pt-3 pr-8 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                  >
                    {item.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
