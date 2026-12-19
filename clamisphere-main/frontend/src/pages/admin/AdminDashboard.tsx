import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CalendarDays,
  Cpu,
  FileText,
  RefreshCw,
  ScanText,
  ShieldAlert,
  Users,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api, formatCurrency, getErrorMessage, unwrap } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { ClaimSummary } from '../../types';
import { CHART_SERIES_COLORS, getClaimStatusColor, RISK_SIGNAL_COLORS } from '../../utils/chartColors';
import { filterClaimsBySubmissionDate } from '../../utils/claimDateFilter';

const chartTooltipStyle = {
  borderRadius: 12,
  border: '1px solid #e2e8f0',
  boxShadow: '0 12px 30px rgba(15, 23, 42, 0.10)',
};

export const AdminDashboard: React.FC = () => {
  const { notify } = useToast();
  const [stats, setStats] = useState<any>(null);
  const [aiStats, setAiStats] = useState<any>(null);
  const [claims, setClaims] = useState<ClaimSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [startDateDraft, setStartDateDraft] = useState('');
  const [endDateDraft, setEndDateDraft] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get('/admin/stats'), api.get('/ai-integration/stats'), api.get('/claims')])
      .then(([sRes, aRes, cRes]) => {
        setStats(unwrap(sRes));
        setAiStats(unwrap(aRes));
        setClaims(unwrap<ClaimSummary[]>(cRes));
        setLastUpdated(new Date());
      })
      .catch((err) => notify(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [notify, reloadKey]);

  const filteredClaims = useMemo(
    () => filterClaimsBySubmissionDate(claims, dateRange.start || undefined, dateRange.end || undefined),
    [claims, dateRange]
  );
  const pendingReviewCount = filteredClaims.filter((claim) =>
    ['SUBMITTED', 'AI_PROCESSING', 'UNDER_REVIEW', 'UNDER_INVESTIGATION', 'CLARIFICATION_REQUESTED'].includes(claim.status)
  ).length;
  const highRiskCount = filteredClaims.filter((claim) =>
    ['HIGH', 'CRITICAL'].includes(claim.ai_risk_category || '')
  ).length;
  const duplicateCount = filteredClaims.filter((claim) => claim.duplicate_flagged).length;
  const policyMismatchCount = filteredClaims.filter((claim) => claim.policy_valid === false).length;
  const totalClaimedAmount = filteredClaims.reduce((sum, claim) => sum + Number(claim.claimed_amount || 0), 0);
  const totalSettledAmount = filteredClaims
    .filter((claim) => claim.status === 'SETTLED')
    .reduce((sum, claim) => sum + Number(claim.approved_amount || 0), 0);
  const statusCounts = filteredClaims.reduce<Record<string, number>>((counts, claim) => {
    counts[claim.status] = (counts[claim.status] || 0) + 1;
    return counts;
  }, {});
  const statusChart: { status: string; count: number }[] = Object.entries(statusCounts).map(([status, count]) => ({
    status: status.replace(/_/g, ' '),
    count,
  }));
  const riskChart = [
    { type: 'High / critical risk', count: highRiskCount, color: RISK_SIGNAL_COLORS.highRisk },
    { type: 'Potential duplicates', count: duplicateCount, color: RISK_SIGNAL_COLORS.duplicates },
    { type: 'Policy not active', count: policyMismatchCount, color: RISK_SIGNAL_COLORS.policyMismatch },
  ];
  const docChart: { type: string; count: number }[] = (aiStats?.documentTypes || []).map((r: any) => ({
    type: r.doc_type,
    count: Number(r.count),
  }));
  const settlementProgress = totalClaimedAmount
    ? Math.min(100, (totalSettledAmount / totalClaimedAmount) * 100)
    : 0;
  const formatCount = (value: number | undefined) => Number(value || 0).toLocaleString();
  const shareOfFilteredClaims = (count: number) => filteredClaims.length
    ? `${((count / filteredClaims.length) * 100).toFixed(1)}% of filtered claims`
    : 'No claims in this period';
  const formatDate = (value: string) => new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00.000Z`));
  const dateRangeLabel = dateRange.start || dateRange.end
    ? `${dateRange.start ? formatDate(dateRange.start) : 'Any date'} – ${dateRange.end ? formatDate(dateRange.end) : 'Any date'}`
    : 'All submission dates';

  const applyDateFilter = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (startDateDraft && endDateDraft && startDateDraft > endDateDraft) {
      notify('Start date must be on or before end date.', 'error');
      return;
    }
    setDateRange({ start: startDateDraft, end: endDateDraft });
  };

  const clearDateFilter = () => {
    setStartDateDraft('');
    setEndDateDraft('');
    setDateRange({ start: '', end: '' });
  };

  const metricCards = [
    {
      label: 'Registered users',
      value: loading ? '—' : formatCount(stats?.totalUsers),
      detail: `${formatCount(stats?.totalPatients)} patients · ${formatCount(stats?.totalHospitals)} hospitals · all time`,
      icon: Users,
      iconStyle: 'bg-sky-50 text-sky-700 ring-sky-100',
      valueStyle: 'text-slate-950',
    },
    {
      label: 'Claims submitted',
      value: loading ? '—' : formatCount(filteredClaims.length),
      detail: `${formatCount(pendingReviewCount)} awaiting human review`,
      icon: FileText,
      iconStyle: 'bg-violet-50 text-violet-700 ring-violet-100',
      valueStyle: 'text-slate-950',
    },
    {
      label: 'Average AI processing',
      value: loading ? '—' : `${formatCount(aiStats?.avgProcessingTimeMs)} ms`,
      detail: `All-time average risk ${Number(aiStats?.avgRiskScore || 0).toFixed(1)} / 100`,
      icon: Cpu,
      iconStyle: 'bg-cyan-50 text-cyan-700 ring-cyan-100',
      valueStyle: 'text-slate-950',
    },
    {
      label: 'Settled amount',
      value: loading ? '—' : formatCurrency(totalSettledAmount),
      detail: `of ${formatCurrency(totalClaimedAmount)} claimed in selected period`,
      icon: Wallet,
      iconStyle: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
      valueStyle: 'text-emerald-700',
    },
  ];

  const operationalSignals = [
    {
      label: 'High / critical risk',
      value: highRiskCount,
      caption: shareOfFilteredClaims(highRiskCount),
      icon: ShieldAlert,
      style: 'bg-rose-50 text-rose-700 ring-rose-100',
    },
    {
      label: 'Potential duplicates',
      value: duplicateCount,
      caption: shareOfFilteredClaims(duplicateCount),
      icon: Activity,
      style: 'bg-amber-50 text-amber-700 ring-amber-100',
    },
    {
      label: 'Average OCR confidence',
      value: aiStats?.avgOcrConfidence == null
        ? '—'
        : `${Math.round(Number(aiStats.avgOcrConfidence) * 100)}%`,
      caption: 'All-time document average',
      icon: ScanText,
      style: 'bg-teal-50 text-teal-700 ring-teal-100',
    },
  ];

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            Operations center
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Claims overview</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">
            Monitor platform activity, review signals, document processing, and settlements.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="hidden text-xs text-slate-500 sm:inline">
              Updated {lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
            </span>
          )}
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </section>

      <form
        onSubmit={applyDateFilter}
        className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.025] lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-semibold text-slate-800">Custom date range</div>
            <p className="mt-1 text-xs text-slate-500">Filter claims by submission date, not service date.</p>
            <p className="mt-1 text-xs font-medium text-brand-700" aria-live="polite">
              Showing {loading ? '…' : formatCount(filteredClaims.length)} claims · {dateRangeLabel}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-2.5">
          <div>
            <label htmlFor="claims-start-date" className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">From</label>
            <input
              id="claims-start-date"
              type="date"
              value={startDateDraft}
              onChange={(event) => setStartDateDraft(event.target.value)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div>
            <label htmlFor="claims-end-date" className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">To</label>
            <input
              id="claims-end-date"
              type="date"
              value={endDateDraft}
              onChange={(event) => setEndDateDraft(event.target.value)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={clearDateFilter}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Clear
          </button>
        </div>
      </form>

      <section aria-label="Platform metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.025]">
              <div className="flex items-start justify-between gap-3">
                <div className="text-sm font-medium text-slate-500">{metric.label}</div>
                <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${metric.iconStyle}`}>
                  <Icon className="h-[18px] w-[18px]" />
                </span>
              </div>
              <div className={`mt-4 text-2xl font-bold tracking-tight tabular-nums ${metric.valueStyle}`}>
                {metric.value}
              </div>
              <p className="mt-1.5 min-h-5 text-xs leading-5 text-slate-500">{metric.detail}</p>
              {metric.label === 'Settled amount' && !loading && (
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-label={`${settlementProgress.toFixed(0)}% of claimed value settled`}>
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${settlementProgress}%` }}
                  />
                </div>
              )}
            </article>
          );
        })}
      </section>

      <section aria-label="Operational review signals" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {operationalSignals.map((signal) => {
          const Icon = signal.icon;
          return (
            <article key={signal.label} className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.025]">
              <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${signal.style}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-500">{signal.label}</div>
                <div className="mt-0.5 text-xl font-bold tabular-nums text-slate-900">
                  {loading ? '—' : typeof signal.value === 'number' ? formatCount(signal.value) : signal.value}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">{signal.caption}</div>
              </div>
            </article>
          );
        })}
      </section>

      <section aria-label="Claims and document analytics" className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.025] sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900">Claims by lifecycle status</h2>
              <p className="mt-1 text-xs text-slate-500">Current distribution across the review journey</p>
            </div>
            <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
              {loading ? '—' : `${formatCount(filteredClaims.length)} total`}
            </span>
          </div>
          <div className="h-[300px]">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-slate-50" />
            ) : statusChart.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">No claim activity to display</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChart} layout="vertical" margin={{ top: 4, right: 28, bottom: 20, left: 4 }}>
                  <CartesianGrid horizontal={false} stroke="#eef2f7" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    label={{ value: 'Claims', position: 'insideBottom', offset: -14, fontSize: 11, fill: '#64748b' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="status"
                    width={150}
                    tick={{ fontSize: 10, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [value, 'Claims']}
                    contentStyle={chartTooltipStyle}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="count" radius={[0, 7, 7, 0]} maxBarSize={24}>
                    {statusChart.map((entry) => (
                      <Cell key={entry.status} fill={getClaimStatusColor(entry.status)} />
                    ))}
                    <LabelList dataKey="count" position="right" fontSize={10} fill="#475569" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.025] sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900">Document processing</h2>
              <p className="mt-1 text-xs text-slate-500">All-time analyzed documents grouped by type</p>
            </div>
            <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
              {loading ? '—' : `${formatCount(aiStats?.totalOcrDocuments)} analyzed`}
            </span>
          </div>
          <div className="h-[300px]">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-slate-50" />
            ) : docChart.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">No document processing data to display</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={docChart} layout="vertical" margin={{ top: 4, right: 28, bottom: 20, left: 4 }}>
                  <CartesianGrid horizontal={false} stroke="#eef2f7" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    label={{ value: 'Documents', position: 'insideBottom', offset: -14, fontSize: 11, fill: '#64748b' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="type"
                    width={150}
                    tick={{ fontSize: 10, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [value, 'Documents']}
                    contentStyle={chartTooltipStyle}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="count" radius={[0, 7, 7, 0]} maxBarSize={24}>
                    {docChart.map((entry, index) => (
                      <Cell key={entry.type} fill={CHART_SERIES_COLORS[index % CHART_SERIES_COLORS.length]} />
                    ))}
                    <LabelList dataKey="count" position="right" fontSize={10} fill="#475569" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.025] sm:p-6 xl:col-span-2">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900">Risk &amp; integrity signals</h2>
              <p className="mt-1 text-xs text-slate-500">Exact claim counts for the selected submission dates · AI flags are advisory</p>
            </div>
            <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
              {loading ? '—' : `${formatCount(filteredClaims.length)} claims in range`}
            </span>
          </div>
          <div className="h-[240px]">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-slate-50" />
            ) : filteredClaims.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">No claims in this submission date range</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskChart} layout="vertical" margin={{ top: 4, right: 36, bottom: 12, left: 4 }}>
                  <CartesianGrid horizontal={false} stroke="#eef2f7" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    label={{ value: 'Claims flagged', position: 'insideBottom', offset: -8, fontSize: 11, fill: '#64748b' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="type"
                    width={170}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [value, 'Claims']}
                    contentStyle={chartTooltipStyle}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="count" radius={[0, 7, 7, 0]} maxBarSize={28}>
                    {riskChart.map((entry) => (
                      <Cell key={entry.type} fill={entry.color} />
                    ))}
                    <LabelList dataKey="count" position="right" fontSize={10} fill="#475569" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>
      </section>
    </div>
  );
};
