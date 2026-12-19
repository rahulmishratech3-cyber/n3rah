import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Database, RefreshCw } from 'lucide-react';
import {
  formatCurrency,
  formatTimestampDateTime,
  InvoiceRecord,
  LeadRecord,
  PageVisitRecord,
  QuotationRecord,
} from '../../types';

interface AnalyticsOverviewProps {
  visits: PageVisitRecord[];
  leads: LeadRecord[];
  quotations: QuotationRecord[];
  invoices: InvoiceRecord[];
  loading: boolean;
  onRefresh: () => void;
  onSeedDemoData: () => Promise<void>;
  seeding: boolean;
}

type DateRange = '7d' | '30d' | 'all';

export function AnalyticsOverview({
  visits,
  leads,
  quotations,
  invoices,
  loading,
  onRefresh,
  onSeedDemoData,
  seeding,
}: AnalyticsOverviewProps) {
  const [range, setRange] = useState<DateRange>('30d');

  const filteredVisits = useMemo(() => {
    if (range === 'all') return visits;
    const days = range === '7d' ? 7 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return visits.filter((v) => {
      const ms = v.createdAt?.toMillis?.() ?? Date.now();
      return ms >= cutoff;
    });
  }, [visits, range]);

  const metrics = useMemo(() => {
    const uniqueSessions = new Set(filteredVisits.map((v) => v.sessionId)).size;
    const activeLeads = leads.filter(
      (l) => l.status !== 'lost' && l.status !== 'won'
    );
    const pipelineINR = activeLeads
      .filter((l) => l.currency !== 'USD')
      .reduce((acc, l) => acc + (l.estimatedValue || 0), 0);

    const paidINR = invoices
      .filter((inv) => inv.currency !== 'USD' && inv.status !== 'cancelled')
      .reduce((acc, inv) => acc + (inv.amountPaid || 0), 0);

    const pendingINR = invoices
      .filter(
        (inv) =>
          inv.currency !== 'USD' &&
          inv.status !== 'cancelled' &&
          inv.status !== 'draft'
      )
      .reduce((acc, inv) => acc + Math.max(0, inv.total - (inv.amountPaid || 0)), 0);

    const conversionRate =
      uniqueSessions > 0
        ? Math.min(100, (leads.length / uniqueSessions) * 100)
        : 0;

    return {
      totalVisits: filteredVisits.length,
      uniqueSessions,
      totalLeads: leads.length,
      conversionRate,
      pipelineINR,
      paidINR,
      pendingINR,
      sentQuotes: quotations.filter((q) => q.status === 'sent').length,
    };
  }, [filteredVisits, leads, quotations, invoices]);

  const dailyChartData = useMemo(() => {
    const bucketCount = range === '7d' ? 7 : 14;
    const buckets: Record<
      string,
      { label: string; visits: number; sessions: Set<string> }
    > = {};

    for (let i = bucketCount - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      });
      buckets[key] = { label, visits: 0, sessions: new Set() };
    }

    for (const visit of filteredVisits) {
      const dateObj = visit.createdAt?.toDate?.() ?? new Date();
      const key = dateObj.toISOString().slice(0, 10);
      if (buckets[key]) {
        buckets[key].visits += 1;
        buckets[key].sessions.add(visit.sessionId);
      }
    }

    return Object.values(buckets).map((b) => ({
      date: b.label,
      visits: b.visits,
      sessions: b.sessions.size,
    }));
  }, [filteredVisits, range]);

  const topPages = useMemo(() => {
    const map = new Map<string, { path: string; title: string; count: number }>();
    for (const v of filteredVisits) {
      const existing = map.get(v.path);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(v.path, { path: v.path, title: v.pageTitle, count: 1 });
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [filteredVisits]);

  const deviceBreakdown = useMemo(() => {
    const counts = { desktop: 0, mobile: 0, tablet: 0 };
    for (const v of filteredVisits) {
      if (v.deviceType in counts) {
        counts[v.deviceType] += 1;
      }
    }
    const total = Math.max(1, filteredVisits.length);
    return [
      {
        label: 'Desktop',
        count: counts.desktop,
        pct: Math.round((counts.desktop / total) * 100),
      },
      {
        label: 'Mobile',
        count: counts.mobile,
        pct: Math.round((counts.mobile / total) * 100),
      },
      {
        label: 'Tablet',
        count: counts.tablet,
        pct: Math.round((counts.tablet / total) * 100),
      },
    ];
  }, [filteredVisits]);

  const topReferrers = useMemo(() => {
    const map = new Map<string, number>();
    for (const v of filteredVisits) {
      const ref = v.referrer || 'Direct';
      map.set(ref, (map.get(ref) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [filteredVisits]);

  const isEmptyWorkspace =
    leads.length === 0 && quotations.length === 0 && invoices.length === 0;

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
          {(
            [
              { key: '7d', label: 'Last 7 Days' },
              { key: '30d', label: 'Last 30 Days' },
              { key: 'all', label: 'All Recorded' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setRange(item.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                range === item.key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {isEmptyWorkspace && (
            <button
              type="button"
              disabled={seeding}
              onClick={onSeedDemoData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Database className="w-3.5 h-3.5" />
              {seeding ? 'Populating...' : 'Populate Starter Records'}
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>
      </div>

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Page Visits</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {metrics.totalVisits.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {metrics.uniqueSessions.toLocaleString('en-IN')} unique sessions
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            CRM Leads Captured
          </div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {metrics.totalLeads}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {metrics.conversionRate.toFixed(1)}% session-to-lead rate
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Active Pipeline (INR)
          </div>
          <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {formatCurrency(metrics.pipelineINR, 'INR')}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {metrics.sentQuotes} open proposals awaiting decision
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Collected Revenue (INR)
          </div>
          <div className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums mt-2">
            {formatCurrency(metrics.paidINR, 'INR')}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {formatCurrency(metrics.pendingINR, 'INR')} outstanding receivables
          </div>
        </div>
      </div>

      {/* Traffic Trend Chart + Device / Referrer Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Website Traffic & Session Trend
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                First-party recorded page views and distinct visitor sessions
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span>Amber: Visits</span>
              <span>Obsidian: Sessions</span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dailyChartData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visits"
                  name="Page Visits"
                  stroke="#D97706"
                  fill="#FEF3C7"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="sessions"
                  name="Unique Sessions"
                  stroke="#0F172A"
                  fill="#E2E8F0"
                  strokeWidth={1.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-sm font-semibold text-slate-900 mb-4">
              Visitor Devices
            </h2>
            <div className="space-y-3.5">
              {deviceBreakdown.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-700 font-medium">
                      {item.label}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {item.count} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-sm font-semibold text-slate-900 mb-3">
              Traffic Sources
            </h2>
            {topReferrers.length === 0 ? (
              <p className="text-xs text-slate-500">
                No traffic sources logged for this range yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {topReferrers.map(([ref, count]) => (
                  <div
                    key={ref}
                    className="py-2 flex items-center justify-between gap-3"
                  >
                    <span className="text-slate-700 truncate">{ref}</span>
                    <span className="font-mono text-slate-900 font-medium tabular-nums">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Pages & Live Visit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Top Visited Pages
            </h2>
          </div>
          {topPages.length === 0 ? (
            <div className="p-6 text-xs text-slate-500">
              Visits will appear here automatically as visitors browse the site.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-5 font-medium">Path</th>
                  <th className="py-2.5 px-4 font-medium text-right">Visits</th>
                  <th className="py-2.5 px-5 font-medium text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topPages.map((row) => (
                  <tr key={row.path} className="hover:bg-slate-50">
                    <td className="py-2.5 px-5">
                      <div className="font-mono text-slate-900 font-medium">
                        {row.path}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                        {row.title}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-900 tabular-nums">
                      {row.count}
                    </td>
                    <td className="py-2.5 px-5 text-right font-mono text-slate-500 tabular-nums">
                      {Math.round(
                        (row.count / Math.max(1, filteredVisits.length)) * 100
                      )}
                      %
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Recent Page Visit Events
            </h2>
          </div>
          {filteredVisits.length === 0 ? (
            <div className="p-6 text-xs text-slate-500">
              No visit events recorded in the selected time window.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 px-5 font-medium">Page</th>
                    <th className="py-2.5 px-3 font-medium">Referrer</th>
                    <th className="py-2.5 px-3 font-medium">Device</th>
                    <th className="py-2.5 px-5 font-medium text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVisits.slice(0, 12).map((visit) => (
                    <tr key={visit.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-5 font-mono text-slate-900">
                        {visit.path}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 truncate max-w-[140px]">
                        {visit.referrer}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 capitalize">
                        {visit.deviceType} · {visit.screenWidth}px
                      </td>
                      <td className="py-2.5 px-5 text-right font-mono text-slate-500 tabular-nums whitespace-nowrap">
                        {formatTimestampDateTime(visit.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
