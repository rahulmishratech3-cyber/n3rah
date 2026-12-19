import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { FaqSection } from '../components/FaqSection';
import { ResilientImage } from '../components/ResilientImage';
import { TestimonialsCarousel } from '../components/TestimonialsCarousel';
import { HOME_FAQS } from '../data/seoContent';
import {
  CASE_STUDIES,
  HERO_IMAGE_DARK,
  HERO_IMAGE_LIGHT,
  SERVICES,
} from '../data/studioData';
import {
  DEFAULT_SITE_CONFIG,
  PublicPage,
  SiteConfigRecord,
} from '../types';

interface HomePageProps {
  siteConfig?: SiteConfigRecord;
  onNavigatePage: (page: PublicPage) => void;
  onQuickInquire: (title: string, serviceType?: string) => void;
}

const HUMAN_COMMITMENTS = [
  {
    value: '2–3 Weeks',
    label: 'Typical Website Launch',
    detail: 'Clear milestones from kickoff to live link',
  },
  {
    value: '100%',
    label: 'You Own the Code',
    detail: 'Your domain, hosting, and repository',
  },
  {
    value: 'Direct',
    label: 'Talk to the Founders',
    detail: 'No account managers in between',
  },
  {
    value: '30 Days',
    label: 'Post-Launch Support',
    detail: 'Included free after every delivery',
  },
];

const WHY_TEAMS_STAY = [
  {
    index: '01.',
    title: 'Plain English, clear pricing',
    description:
      'Before any work starts, you get a simple scope, a fixed timeline, and a clear quote. No surprise invoices or technical jargon designed to confuse you.',
  },
  {
    index: '02.',
    title: 'Built to load fast on real phones',
    description:
      'Most of your customers browse on mobile data. We write clean, lightweight code instead of stacking slow website plugins—so pages open right away and rank better on Google.',
  },
  {
    index: '03.',
    title: 'Easy to reach after launch',
    description:
      'Every project comes with a private Client Portal to track updates, download invoices, and message Rahul or Vaibhaw whenever you need a hand.',
  },
];

export function HomePage({
  siteConfig = DEFAULT_SITE_CONFIG,
  onNavigatePage,
  onQuickInquire,
}: HomePageProps) {
  const featuredWork = CASE_STUDIES.slice(0, 3);

  return (
    <main className="bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 transition-colors">
      {/* 1. HERO SECTION */}
      <section className="pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-4">
                {siteConfig.heroEyebrow}
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08] [text-wrap:balance] mb-6">
                {siteConfig.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                {siteConfig.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigatePage('contact')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {siteConfig.heroPrimaryCta}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigatePage('work')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-300 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {siteConfig.heroSecondaryCta}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex items-center">
              <div className="w-full h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-slate-200/80 dark:border-sky-400/15 bg-[#F6F9FC] dark:bg-[#060B14] flex items-center justify-center">
                <ResilientImage
                  src={HERO_IMAGE_LIGHT}
                  alt="N3Rah Tech custom websites, software products, and mobile app engineering"
                  fallbackTitle="N3Rah Tech"
                  className="block dark:hidden w-full h-full object-contain"
                />
                <ResilientImage
                  src={HERO_IMAGE_DARK}
                  alt="N3Rah Tech custom websites, software products, and mobile app engineering"
                  fallbackTitle="N3Rah Tech"
                  className="hidden dark:block w-full h-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Simple 4-column working promise */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200 dark:border-white/10">
            {HUMAN_COMMITMENTS.map((item) => (
              <div key={item.label}>
                <div className="font-mono text-2xl font-semibold text-blue-700 dark:text-sky-400 tabular-nums">
                  {item.value}
                </div>
                <div className="text-sm font-medium text-slate-900 dark:text-white mt-1">
                  {item.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. WHAT WE BUILD */}
      {siteConfig.showServicesSection && (
        <section className="py-20 sm:py-24 bg-slate-100/75 dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
                  What We Do
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                  Practical websites and software tailored to how you actually work.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigatePage('services')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                See All Services
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SERVICES.slice(0, 3).map((service) => (
                <article
                  key={service.id}
                  className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 hover:border-blue-600/50 dark:hover:border-sky-400/45 rounded-xl p-7 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 mb-4">
                      <span className="font-mono text-blue-700 dark:text-sky-400 font-medium">
                        {service.index}
                      </span>
                      <span className="font-mono tabular-nums">
                        From {service.startingPriceINR} · {service.timeline}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white mb-3">
                      {service.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                      {service.summary}
                    </p>
                    <ul className="space-y-2 mb-6">
                      {service.deliverables.slice(0, 3).map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                        >
                          <Check className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickInquire(service.title)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-400 transition-colors self-start cursor-pointer"
                  >
                    Ask about this
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. OUR PRODUCTS & SELECTED WORK */}
      {siteConfig.showWorkSection && (
        <section className="py-20 sm:py-24 bg-[#F6F9FC] dark:bg-[#060B14] border-t border-slate-200 dark:border-white/10">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
                  Selected Work & Products
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                  Software we built and run for real teams.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigatePage('work')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore All Work ({CASE_STUDIES.length})
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredWork.map((study) => {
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
                    <div className="p-6 flex flex-col flex-1">
                      <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                        {study.client} · {study.duration}
                      </div>
                      <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white mb-2.5 leading-snug">
                        {study.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5 flex-1">
                        {study.summary}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigatePage('work')}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors self-start cursor-pointer"
                      >
                        Read case study
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. CLIENT TESTIMONIALS CAROUSEL + REVIEW SUBMISSION FORM */}
      {siteConfig.showTestimonialsSection && <TestimonialsCarousel />}

      {/* 5. WHY BUSINESSES WORK WITH US (Calm, Human Editorial Strip) */}
      {siteConfig.showWhyUsSection && (
        <section className="py-20 sm:py-24 bg-[#F6F9FC] dark:bg-[#060B14] border-t border-slate-200 dark:border-white/10">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
                  How We Work
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                  Simple process. Honest timelines. Real people behind the screen.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigatePage('team')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Meet the Team
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-200 dark:border-white/10">
              {WHY_TEAMS_STAY.map((item) => (
                <div key={item.index} className="space-y-3">
                  <div className="font-mono text-sm font-semibold text-blue-700 dark:text-sky-400">
                    {item.index}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. FREQUENTLY ASKED QUESTIONS */}
      {siteConfig.showFaqSection && (
        <FaqSection
          eyebrow="Common Questions"
          heading="Straight answers before you reach out."
          subheading="Everything most founders ask us about pricing, timelines, ownership, and support."
          items={HOME_FAQS}
          surfaceVariant="tinted"
        />
      )}

      {/* 7. CALM CLOSING CALL TO ACTION */}
      <section className="py-20 bg-[#F6F9FC] dark:bg-[#060B14] border-t border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
                Have an idea in mind?
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight [text-wrap:balance] mb-3">
                Tell us what you are building and get a clear quote within a day.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Start with our quick cost estimator, send a message, or tap the
                WhatsApp button to chat directly with our team in Delhi NCR.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigatePage('pricing')}
                className="px-5 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-300 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Estimate Cost
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Get a Proposal
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
