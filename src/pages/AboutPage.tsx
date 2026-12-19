import { ArrowRight, MapPin, ShieldCheck } from 'lucide-react';
import { SERVICE_REGIONS } from '../data/seoContent';
import { PROCESS_STEPS } from '../data/studioData';
import { usePublicTeamRoster } from '../services/teamRoster';
import { LegalSlug, PublicPage } from '../types';

interface AboutPageProps {
  onNavigatePage: (page: PublicPage) => void;
  onNavigateLegal: (slug: LegalSlug) => void;
}

const STUDIO_PRINCIPLES = [
  {
    title: 'Direct Founder Work',
    description:
      'You speak directly with Rahul Mishra and Vaibhaw Mishra from the first scoping call through launch — no handoffs or middlemen.',
  },
  {
    title: 'Clean, Fast Code',
    description:
      'We skip heavy drag-and-drop themes and bloated plugins. Every build is written cleanly so it opens quickly and stays easy to update.',
  },
  {
    title: 'Clear Terms & Ownership',
    description:
      'Mutual NDA when needed, DPDP Act 2023 & GDPR aligned privacy practices, and 100% ownership of your code and domain.',
  },
];

export function AboutPage({ onNavigatePage, onNavigateLegal }: AboutPageProps) {
  const { team } = usePublicTeamRoster();
  const founders = team.filter((m) => m.department === 'Founding Leadership').slice(0, 2);

  return (
    <main className="bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 transition-colors">
      {/* Header */}
      <section className="pt-16 pb-14 border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
            About N3Rah Tech · Delhi NCR, India
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] max-w-3xl mb-5">
            A small, dedicated studio building honest software for growing businesses.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            N3Rah Tech partners with manufacturers, clinics, creative studios,
            and startups across India and overseas to replace slow, clumsy tools
            with fast websites and dependable custom software.
          </p>
        </div>
      </section>

      {/* Studio Principles */}
      <section className="py-20 bg-slate-100/75 dark:bg-[#0A1120] border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STUDIO_PRINCIPLES.map((item, idx) => (
              <div
                key={item.title}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-7"
              >
                <div className="font-mono text-xs text-blue-700 dark:text-sky-400 mb-3">
                  0{idx + 1}.
                </div>
                <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white mb-2.5">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founders + Process Split */}
      <section className="py-20 bg-[#F6F9FC] dark:bg-[#060B14]">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
              Co-Founders
            </p>
            <h2 className="font-display text-3xl font-semibold text-slate-950 dark:text-white tracking-tight mb-8">
              The people building your product.
            </h2>

            <div className="space-y-5">
              {founders.map((founder) => (
                <div
                  key={founder.id}
                  className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6"
                >
                  <div className="flex items-center gap-4 mb-3">
                    {founder.photoUrl ? (
                      <img
                        src={founder.photoUrl}
                        alt={founder.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover object-top border border-slate-200 dark:border-white/15 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-display text-sm font-bold flex items-center justify-center shrink-0">
                        {founder.initials}
                      </div>
                    )}
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                        {founder.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {founder.role}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                    {founder.bio}
                  </p>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {founder.focusAreas.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
              Delivery Lifecycle
            </p>
            <h2 className="font-display text-3xl font-semibold text-slate-950 dark:text-white tracking-tight mb-8">
              Structured 2-week sprints with full visibility.
            </h2>

            <div className="divide-y divide-slate-200 dark:divide-white/10 border-y border-slate-200 dark:border-white/10">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
                >
                  <div className="sm:col-span-2 font-mono text-sm font-semibold text-blue-700 dark:text-sky-400">
                    {item.step}
                  </div>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white mb-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Review our full Legal Protection Library including Privacy
                  Policy, Terms of Service, IP & NDA Policy, and SLA Warranty.
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateLegal('ip-nda')}
                className="text-xs font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Read IP & NDA Policy →
              </button>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onNavigatePage('contact')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors cursor-pointer"
              >
                Talk Directly with the Founders
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Regional Delhi NCR & Global Delivery Coverage (Local SEO + Global Trust) */}
      <section className="py-20 bg-slate-100/75 dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
              Regional &amp; Global Delivery
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] mb-3">
              Rooted in Delhi NCR, engineered for businesses across India and worldwide.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Whether you need on-site discovery in Noida, Gurugram, or New
              Delhi or async-first sprint execution across international time
              zones, every engagement runs through fixed milestones and our
              authenticated Client Portal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SERVICE_REGIONS.map((area) => (
              <article
                key={area.region}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-7 space-y-3"
              >
                <div className="flex items-center gap-2 text-blue-700 dark:text-sky-400 text-xs font-mono">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{area.hubs}</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  {area.region}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {area.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
