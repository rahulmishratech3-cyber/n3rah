import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { EstimatePrefill, LegalSlug } from '../types';

interface ContactPageProps {
  prefill: EstimatePrefill | null;
  onNavigateLegal: (slug: LegalSlug) => void;
}

export function ContactPage({ prefill, onNavigateLegal }: ContactPageProps) {
  return (
    <main className="bg-[#F6F9FC] text-slate-900 dark:bg-[#060B14] dark:text-slate-100 min-h-[80vh] transition-colors">
      <section className="pt-16 pb-10 border-b border-slate-200 dark:border-white/10">
        <div className="max-w-[1200px] mx-auto px-6">
          <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-3">
            Contact & Project Scoping
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] max-w-3xl mb-4">
            Share your requirements and receive a technical proposal within 24 hours.
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            All project inquiries are routed directly to Rahul Mishra and
            Vaibhaw Mishra and safeguarded under our strict confidentiality and
            Mutual NDA standards.
          </p>
        </div>
      </section>

      <LeadCaptureForm prefill={prefill} onNavigateLegal={onNavigateLegal} />
    </main>
  );
}
