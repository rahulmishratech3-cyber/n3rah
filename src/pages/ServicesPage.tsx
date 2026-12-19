import { ArrowRight, Check } from 'lucide-react';
import { FaqSection } from '../components/FaqSection';
import { SERVICES_FAQS, TECHNICAL_SEO_PILLARS } from '../data/seoContent';
import { PRODUCT_SUITES, SERVICES } from '../data/studioData';
import { PublicPage } from '../types';

interface ServicesPageProps {
  onNavigatePage: (page: PublicPage) => void;
  onQuickInquire: (title: string, serviceType?: string) => void;
}

const TECH_STACK = [
  {
    group: 'Frontend & Web Platforms',
    items: ['Next.js', 'React 19', 'TypeScript', 'Tailwind CSS', 'Core Web Vitals'],
  },
  {
    group: 'Backend & APIs',
    items: ['Node.js & Express', 'Python & FastAPI', 'REST & GraphQL', 'Webhooks'],
  },
  {
    group: 'Databases & Cloud',
    items: ['PostgreSQL', 'Firebase Firestore', 'AWS & Vercel Edge', 'Docker CI/CD'],
  },
  {
    group: 'Automation & Commerce',
    items: ['WhatsApp Business API', 'Razorpay & Stripe', 'CRM Pipelines', 'OWASP Hardening'],
  },
];

export function ServicesPage({
  onNavigatePage,
  onQuickInquire,
}: ServicesPageProps) {
  return (
    <main className="bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 transition-colors">
      {/* Page Header */}
      <section className="pt-16 pb-14 border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
            Services & Modular Software
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] max-w-3xl mb-5">
            End-to-end engineering disciplines tailored for commercial growth.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            From high-converting corporate websites to multi-tenant SaaS
            platforms and WhatsApp sales automation — architected cleanly from
            day one with zero vendor lock-in.
          </p>
        </div>
      </section>

      {/* Core 5 Services */}
      <section className="py-20 bg-slate-100/75 dark:bg-[#0A1120]">
        <div className="max-w-[1200px] mx-auto px-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {SERVICES.slice(0, 2).map((service) => (
              <div
                key={service.id}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400 mb-4">
                    <span className="font-mono text-blue-700 dark:text-sky-400 font-semibold">
                      {service.index}
                    </span>
                    <span className="font-mono tabular-nums">
                      From {service.startingPriceINR} ({service.startingPriceUSD}) ·{' '}
                      {service.timeline}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white mb-3">
                    {service.title}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    {service.summary}
                  </p>

                  <ul className="space-y-2.5 mb-8">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <Check className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onQuickInquire(
                      service.title,
                      service.id === 'saas-enterprise'
                        ? 'Custom SaaS MVP / Portal'
                        : 'Bespoke Business Website'
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 transition-colors self-start cursor-pointer"
                >
                  Request Scope & Quotation
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SERVICES.slice(2).map((service) => (
              <div
                key={service.id}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                    <span className="font-mono text-blue-700 dark:text-sky-400 font-semibold">
                      {service.index}
                    </span>
                    <span className="font-mono tabular-nums">
                      From {service.startingPriceINR}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white mb-2.5">
                    {service.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                    {service.summary}
                  </p>
                  <ul className="space-y-2 mb-6">
                    {service.deliverables.map((item) => (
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
                  onClick={() =>
                    onQuickInquire(
                      service.title,
                      service.id === 'mobile-desktop'
                        ? 'Mobile / Desktop Application'
                        : service.id === 'automation'
                          ? 'WhatsApp & Workflow Automation'
                          : 'Cloud Maintenance & Security Retainer'
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-sky-400 transition-colors self-start cursor-pointer"
                >
                  Discuss requirements
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ready-to-Deploy Product Suites */}
      <section className="py-20 bg-[#F6F9FC] dark:bg-[#060B14] border-t border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
              Ready-to-Deploy Accelerators
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
              Production software foundations tailored to your operations in days.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRODUCT_SUITES.map((product) => (
              <div
                key={product.id}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                    {product.category} · {product.deploymentTime}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white mb-2">
                    {product.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                    {product.summary}
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {product.stack.slice(0, 2).join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuickInquire(product.name)}
                    className="text-xs font-medium text-blue-700 dark:text-sky-400 hover:text-blue-900 dark:hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Request Demo
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Matrix */}
      <section className="py-20 bg-slate-100/75 dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
                Technology Architecture
              </p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Modern, widely supported stacks your internal team can scale.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage('pricing')}
              className="px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              Estimate Project Cost
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TECH_STACK.map((col) => (
              <div
                key={col.group}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6"
              >
                <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-white mb-4">
                  {col.group}
                </h3>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {col.items.map((tech) => (
                    <li key={tech} className="font-mono text-xs text-slate-600 dark:text-slate-300">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built-in Technical SEO & Performance Engineering Standard */}
      <section className="py-20 bg-[#F6F9FC] dark:bg-[#060B14] border-t border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
              Built-In Technical SEO Standard
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] mb-3">
              Search visibility engineered into every build — never bolted on as an afterthought.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Every website and web application shipped by N3Rah Tech follows
              modern Search Essentials: green Core Web Vitals, clean semantic
              markup, structured JSON-LD data, and people-first content layout.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TECHNICAL_SEO_PILLARS.map((pillar) => (
              <article
                key={pillar.code}
                className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-7 space-y-3"
              >
                <div className="flex items-center justify-between gap-3 text-xs font-mono">
                  <span className="text-blue-700 dark:text-sky-400 font-semibold">
                    {pillar.code}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {pillar.metric}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  {pillar.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pillar.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Services FAQ (Synced 1:1 with FAQPage JSON-LD on /services) */}
      <FaqSection
        eyebrow="Engineering & Commercial FAQ"
        heading="Common questions about our stack, automation, and SLA."
        subheading="Straightforward technical answers to help you scope your website, SaaS build, or automation pipeline."
        items={SERVICES_FAQS}
        surfaceVariant="tinted"
      />
    </main>
  );
}
