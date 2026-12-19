import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CurrencyCode, EstimatePrefill, formatCurrency } from '../types';

interface CostEstimatorProps {
  onApplyEstimate: (estimate: EstimatePrefill) => void;
}

type ProjectTypeKey = 'website' | 'ecommerce' | 'mobile_app' | 'saas_mvp';
type ScopeKey = 'starter' | 'growth' | 'enterprise';

const PROJECT_TYPES: {
  key: ProjectTypeKey;
  label: string;
  baseINR: number;
  baseUSD: number;
  timeline: string;
}[] = [
  {
    key: 'website',
    label: 'Bespoke Business Website',
    baseINR: 15000,
    baseUSD: 450,
    timeline: '2 – 3 weeks',
  },
  {
    key: 'ecommerce',
    label: 'N3Shop E-Commerce Store',
    baseINR: 35000,
    baseUSD: 950,
    timeline: '3 – 4 weeks',
  },
  {
    key: 'mobile_app',
    label: 'Mobile / Desktop Application',
    baseINR: 45000,
    baseUSD: 1200,
    timeline: '4 – 6 weeks',
  },
  {
    key: 'saas_mvp',
    label: 'Custom SaaS MVP / Portal',
    baseINR: 75000,
    baseUSD: 1850,
    timeline: '5 – 8 weeks',
  },
];

const SCOPES: {
  key: ScopeKey;
  label: string;
  subtitle: string;
  multiplier: number;
}[] = [
  {
    key: 'starter',
    label: 'Starter MVP',
    subtitle: 'Core flows, responsive UI & launch',
    multiplier: 1,
  },
  {
    key: 'growth',
    label: 'Growth Scaled',
    subtitle: 'Custom dashboards, integrations & SEO',
    multiplier: 1.55,
  },
  {
    key: 'enterprise',
    label: 'Multi-Module System',
    subtitle: 'RBAC, complex APIs & high concurrency',
    multiplier: 2.25,
  },
];

const ADDONS = [
  {
    id: 'whatsapp_bot',
    label: 'WhatsApp Automation & Lead Routing',
    priceINR: 10000,
    priceUSD: 250,
  },
  {
    id: 'payments',
    label: 'Razorpay / Stripe / UPI Billing',
    priceINR: 8000,
    priceUSD: 200,
  },
  {
    id: 'admin_crm',
    label: 'Custom Admin Analytics & CRM Panel',
    priceINR: 12000,
    priceUSD: 320,
  },
  {
    id: 'multilingual',
    label: 'Multi-Language & Regional SEO',
    priceINR: 6000,
    priceUSD: 180,
  },
];

export function CostEstimator({ onApplyEstimate }: CostEstimatorProps) {
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [projectType, setProjectType] = useState<ProjectTypeKey>('website');
  const [scope, setScope] = useState<ScopeKey>('starter');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const selectedProject =
    PROJECT_TYPES.find((p) => p.key === projectType) ?? PROJECT_TYPES[0];
  const selectedScope = SCOPES.find((s) => s.key === scope) ?? SCOPES[0];

  const base =
    currency === 'INR' ? selectedProject.baseINR : selectedProject.baseUSD;
  const addonSum = selectedAddons.reduce((sum, id) => {
    const found = ADDONS.find((a) => a.id === id);
    if (!found) return sum;
    return sum + (currency === 'INR' ? found.priceINR : found.priceUSD);
  }, 0);

  const minEstimate =
    Math.round((base * selectedScope.multiplier + addonSum) / 500) * 500 ||
    Math.round(base * selectedScope.multiplier + addonSum);
  const maxEstimate =
    currency === 'INR'
      ? Math.round((minEstimate * 1.3) / 1000) * 1000
      : Math.round((minEstimate * 1.25) / 50) * 50;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApply = () => {
    const addonLabels = selectedAddons
      .map((id) => ADDONS.find((a) => a.id === id)?.label)
      .filter(Boolean)
      .join(', ');

    const budgetRange = `${formatCurrency(minEstimate, currency)} – ${formatCurrency(maxEstimate, currency)}`;
    const summary = `Interested in ${selectedProject.label} (${selectedScope.label} tier).${
      addonLabels ? ` Optional capabilities: ${addonLabels}.` : ''
    } Indicative estimator range: ${budgetRange}.`;

    onApplyEstimate({
      serviceType: selectedProject.label,
      budgetRange,
      estimatedValue: minEstimate,
      currency,
      summary,
    });
  };

  return (
    <section id="pricing" className="py-20 bg-[#F6F9FC] dark:bg-[#060B14] transition-colors">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-700 dark:text-sky-400 mb-2">
              Interactive Scope Calculator
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
              Configure your deliverables for an instant indicative range.
            </h2>
          </div>

          <div className="inline-flex items-center p-1 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-lg self-start md:self-auto">
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currency === 'INR'
                  ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              INR (₹)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currency === 'USD'
                  ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              USD ($)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls */}
          <div className="lg:col-span-7 bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-8">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-white mb-3">
                1. Primary Deliverable
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROJECT_TYPES.map((item) => {
                  const selected = projectType === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setProjectType(item.key)}
                      className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-blue-600 dark:border-sky-400 bg-sky-50 dark:bg-sky-400/10 text-slate-950 dark:text-white'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0A1120] hover:border-slate-300 dark:hover:border-white/25 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-sm font-medium text-slate-950 dark:text-white">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                        From{' '}
                        {formatCurrency(
                          currency === 'INR' ? item.baseINR : item.baseUSD,
                          currency
                        )}{' '}
                        · {item.timeline}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-white mb-3">
                2. Engineering Depth
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SCOPES.map((item) => {
                  const selected = scope === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setScope(item.key)}
                      className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-blue-600 dark:border-sky-400 bg-sky-50 dark:bg-sky-400/10'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0A1120] hover:border-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      <div className="text-sm font-medium text-slate-950 dark:text-white">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {item.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-white mb-3">
                3. Optional Modules
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ADDONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex items-start justify-between gap-3 text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        checked
                          ? 'border-blue-600 dark:border-sky-400 bg-sky-50 dark:bg-sky-400/10'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0A1120] hover:border-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-medium text-slate-950 dark:text-white">
                          {addon.label}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                          +{' '}
                          {formatCurrency(
                            currency === 'INR'
                              ? addon.priceINR
                              : addon.priceUSD,
                            currency
                          )}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                          checked
                            ? 'bg-[#0B2A52] dark:bg-sky-400 border-[#0B2A52] dark:border-sky-400 text-white dark:text-slate-950'
                            : 'border-slate-300 dark:border-white/25 bg-transparent'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-5 bg-white dark:bg-[#0F182B] border border-blue-600/35 dark:border-sky-400/30 rounded-xl p-6 sm:p-8">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Indicative Starting Investment
            </p>
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-blue-700 dark:text-sky-400 tabular-nums tracking-tight">
              {formatCurrency(minEstimate, currency)} –{' '}
              {formatCurrency(maxEstimate, currency)}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Estimated delivery: {selectedProject.timeline} ·{' '}
              {selectedScope.label}
            </p>

            <div className="my-6 border-t border-slate-200 dark:border-white/10 pt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>Direct engineering with co-founders Rahul & Vaibhaw</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>100% source code & IP ownership upon completion</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>OWASP security hygiene & 30-day post-launch warranty</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>
                  Fixed commercial quotation issued after 30-minute discovery
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleApply}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white dark:text-slate-950 bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue to Proposal Form
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-4">
              Third-party domain, cloud hosting, and API usage fees are billed
              directly by providers at actual cost. Indicative estimates are
              non-binding until confirmed in a formal Statement of Work.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
