import { ArrowRight, CreditCard, Mail, MapPin } from 'lucide-react';
import { usePublicTeamRoster } from '../services/teamRoster';
import { PublicPage } from '../types';

interface TeamPageProps {
  onNavigatePage: (page: PublicPage) => void;
  onOpenNfcPreset: (presetId: string) => void;
}

const COLLABORATION_METRICS = [
  {
    value: '100%',
    label: 'Founder-Led Architecture',
    detail: 'Direct code reviews on every sprint',
  },
  {
    value: 'Delhi NCR',
    label: 'Primary Studio Hub',
    detail: 'Serving India, UAE, Europe & North America',
  },
  {
    value: '2-Week',
    label: 'Sprint Release Cadence',
    detail: 'Live staging links every fortnight',
  },
  {
    value: '< 24 hrs',
    label: 'Direct Response SLA',
    detail: 'No support-ticket black holes',
  },
];

export function TeamPage({ onNavigatePage, onOpenNfcPreset }: TeamPageProps) {
  const { team } = usePublicTeamRoster();

  const founders = team.filter((m) => m.department === 'Founding Leadership');
  const engineeringPods = team.filter(
    (m) => m.department !== 'Founding Leadership'
  );

  return (
    <main className="bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 transition-colors">
      {/* Header */}
      <section className="pt-16 pb-14 border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
            Team & Leadership · Delhi NCR, India
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] max-w-3xl mb-5">
            Senior builders accountable for every commit, architecture decision, and release.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            At N3Rah Tech, you never get handed off to junior freelancers after
            kickoff. Co-founders Rahul Mishra and Vaibhaw Mishra lead dedicated
            specialist engineering pods from scoping through production launch.
          </p>

          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200 dark:border-white/10">
            {COLLABORATION_METRICS.map((item) => (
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

      {/* Founding Leadership */}
      <section className="py-20 bg-slate-100/75 dark:bg-[#0A1120] border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
              Founding Partners
            </p>
            <h2 className="font-display text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">
              Direct leadership from discovery to deployment.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {founders.map((founder) => (
              <article
                key={founder.id}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4">
                      {founder.photoUrl ? (
                        <img
                          src={founder.photoUrl}
                          alt={founder.name}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 rounded-xl object-cover object-top border border-slate-200 dark:border-white/15 shrink-0"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-xl bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-display text-lg font-bold flex items-center justify-center shrink-0">
                          {founder.initials}
                        </div>
                      )}
                      <div>
                        <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                          {founder.name}
                        </h3>
                        <p className="text-sm text-blue-700 dark:text-sky-400 font-medium">
                          {founder.role}
                        </p>
                        <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{founder.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    {founder.bio}
                  </p>

                  <div className="py-4 border-y border-slate-200 dark:border-white/10 mb-6">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                      Core Engineering Domains
                    </div>
                    <div className="text-sm text-slate-800 dark:text-slate-200">
                      {founder.focusAreas.join(' · ')}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {founder.nfcPresetId && (
                    <button
                      type="button"
                      onClick={() => onOpenNfcPreset(founder.nfcPresetId!)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4" />
                      View Digital NFC Card
                    </button>
                  )}
                  <a
                    href={`mailto:${founder.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-300 dark:border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-4 h-4" />
                    Email Directly
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Specialist Engineering Pods & Team Members */}
      <section className="py-20 bg-[#F6F9FC] dark:bg-[#060B14]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
                Engineering Team & Delivery Pods
              </p>
              <h2 className="font-display text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">
                Cross-functional execution without enterprise bureaucracy.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigatePage('about')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Read Our Delivery Process
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {engineeringPods.map((pod) => (
              <div
                key={pod.id}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    {pod.photoUrl ? (
                      <img
                        src={pod.photoUrl}
                        alt={pod.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover object-top border border-slate-200 dark:border-white/15 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/15 text-blue-700 dark:text-sky-400 font-mono text-sm font-semibold flex items-center justify-center shrink-0">
                        {pod.initials}
                      </div>
                    )}
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {pod.department} · {pod.location}
                      </div>
                      <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                        {pod.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-blue-700 dark:text-sky-400 mb-2">
                    {pod.role}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                    {pod.bio}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {pod.focusAreas.join(' · ')}
                  </div>
                  {pod.nfcPresetId && (
                    <button
                      type="button"
                      onClick={() => onOpenNfcPreset(pod.nfcPresetId!)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      NFC Card
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Work With Us CTA */}
      <section className="py-16 bg-slate-100/75 dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight mb-2">
              Need an engineering team you can rely on long-term?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Start with a focused 2-week discovery or product build, or reach
              out if you are a sharp engineer looking to collaborate in Delhi
              NCR.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigatePage('contact')}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            Connect with the Team
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </main>
  );
}
