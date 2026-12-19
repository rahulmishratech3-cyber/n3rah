import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { CostEstimator } from '../components/CostEstimator';
import { FAQS } from '../data/studioData';
import { EstimatePrefill, PublicPage } from '../types';

interface PricingPageProps {
  onApplyEstimate: (estimate: EstimatePrefill) => void;
  onNavigatePage: (page: PublicPage) => void;
}

const ENGAGEMENT_TIERS = [
  {
    audience: 'For Growing Businesses',
    title: 'Bespoke Web & Catalog Build',
    price: 'From ₹15,000 / $450',
    cadence: 'Fixed-scope milestone delivery · 2 – 3 weeks',
    features: [
      'Custom responsive architecture (up to 7 core pages)',
      'Sub-second Core Web Vitals & technical SEO setup',
      'Lead capture CRM & WhatsApp routing integration',
      'Full Git source transfer + 30-day warranty',
    ],
  },
  {
    audience: 'For Startups & Operations',
    title: 'Custom SaaS MVP / Portal',
    price: 'From ₹75,000 / $1,850',
    cadence: '2-week agile sprints · 4 – 8 weeks',
    features: [
      'Database architecture, auth & role-based access',
      'Admin analytics, billing or customer portal modules',
      'Automated QA checks & OWASP Top 10 hardening',
      '100% IP transfer & cloud deployment handover',
    ],
  },
  {
    audience: 'For Live Production Teams',
    title: 'Cloud & Security Retainer',
    price: 'From ₹8,000 / $250 mo',
    cadence: 'Cancel anytime with 15 days notice',
    features: [
      'Automated uptime checks & error alerting',
      'Monthly security patches & dependency upgrades',
      'Priority bug resolution under defined SLA',
      'Direct Slack / WhatsApp founder access',
    ],
  },
];

export function PricingPage({
  onApplyEstimate,
  onNavigatePage,
}: PricingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 transition-colors">
      {/* Header */}
      <section className="pt-16 pb-14 border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
            Transparent Pricing & Estimator
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] max-w-3xl mb-5">
            Honest milestone pricing with zero surprise agency markups.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Every engagement is backed by a written fixed-scope quotation
            (40% initiation, 30% staging sign-off, 30% production handover) and
            formal GST or international wire invoicing.
          </p>
        </div>
      </section>

      {/* Engagement Tiers */}
      <section className="py-16 bg-slate-100/75 dark:bg-[#0A1120] border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ENGAGEMENT_TIERS.map((tier) => (
              <div
                key={tier.title}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-medium text-blue-700 dark:text-sky-400 mb-2">
                    {tier.audience}
                  </div>
                  <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white mb-2">
                    {tier.title}
                  </h2>
                  <div className="font-mono text-xl font-semibold text-slate-950 dark:text-white tabular-nums mt-3">
                    {tier.price}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 pb-5 mb-5 border-b border-slate-200 dark:border-white/10">
                    {tier.cadence}
                  </div>
                  <ul className="space-y-2.5 mb-8">
                    {tier.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                      >
                        <Check className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigatePage('contact')}
                  className="w-full py-2.5 px-4 text-sm font-medium text-slate-900 dark:text-white bg-slate-100 dark:bg-white/5 hover:bg-[#0B2A52] dark:hover:bg-sky-400 hover:text-white dark:hover:text-slate-950 border border-slate-300 dark:border-white/15 hover:border-[#0B2A52] dark:hover:border-sky-400 rounded-lg transition-colors cursor-pointer"
                >
                  Request Fixed Quote
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Scope & Cost Estimator */}
      <CostEstimator onApplyEstimate={onApplyEstimate} />

      {/* FAQs */}
      <section className="py-20 bg-slate-100/75 dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10">
        <div className="max-w-[900px] mx-auto px-6">
          <div className="mb-10">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
              Commercial & Legal Clarity
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">
              Frequently asked questions before kickoff.
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-white/10 border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F182B] rounded-xl overflow-hidden">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="px-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-slate-950 dark:text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-700 dark:text-sky-400' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed pr-8">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
