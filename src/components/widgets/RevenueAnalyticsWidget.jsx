import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../../hooks/useApp';
import {
  getCalendarMonthComparison,
  REVENUE_SERIES_BY_TIMEFRAME,
} from '../../data/revenue';
import { TRANSACTION_SUMMARY_BY_TIMEFRAME } from '../../data/transactions';
import { TIMEFRAME_OPTIONS, getWorkspaceProfile } from '../../data/workspacePresets';
import { formatCompactINR, formatINR } from '../../utils/formatters';
import { Badge, Card, CardHeader, CardTitle, CardDescription, Dropdown } from '../common';
import { cn } from '../../utils/cn';

function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-surface-card border border-border-subtle rounded-xl shadow-popover px-3.5 py-2.5 text-xs">
      <div className="font-semibold text-ink-primary mb-1.5">{label}</div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-ink-secondary">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-medium text-ink-primary tabular-nums">
              {formatINR(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RevenueAnalyticsWidget({ forceCalendarComparison = false }) {
  const { preferences, updatePreference, workspaceConfig } = useApp();
  const isCalendarIntent =
    forceCalendarComparison ||
    (workspaceConfig?.isAdapted && workspaceConfig?.intentId === 'REVENUE_COMPARISON');

  const [viewMode, setViewMode] = useState(isCalendarIntent ? 'calendar' : 'rolling');
  const [prevIsCalendarIntent, setPrevIsCalendarIntent] = useState(isCalendarIntent);

  if (isCalendarIntent !== prevIsCalendarIntent) {
    setPrevIsCalendarIntent(isCalendarIntent);
    setViewMode(isCalendarIntent ? 'calendar' : 'rolling');
  }

  const timeframe = preferences.defaultTimeframe || '30d';
  const ws = getWorkspaceProfile(preferences.workspaceId);
  const calendarComparison = getCalendarMonthComparison();

  const rawSeries =
    viewMode === 'calendar'
      ? calendarComparison.series
      : REVENUE_SERIES_BY_TIMEFRAME[timeframe] || REVENUE_SERIES_BY_TIMEFRAME['30d'];
  const series = rawSeries.map((pt) => ({
    ...pt,
    current: Math.round(pt.current * ws.scale),
    previous: Math.round(pt.previous * ws.scale),
  }));

  const rawSummary =
    TRANSACTION_SUMMARY_BY_TIMEFRAME[timeframe] || TRANSACTION_SUMMARY_BY_TIMEFRAME['30d'];
  const summary = {
    ...rawSummary,
    totalRevenue: Math.round(rawSummary.totalRevenue * ws.scale),
    revenueGrowth: Number((rawSummary.revenueGrowth + ws.growthOffset).toFixed(1)),
  };

  const currentSeriesName =
    viewMode === 'calendar' ? calendarComparison.currentShort : 'Current Period';
  const previousSeriesName =
    viewMode === 'calendar' ? calendarComparison.previousShort : 'Previous Period';

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-col sm:flex-row sm:items-center gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-base">
              {viewMode === 'calendar'
                ? 'Calendar Month Revenue Comparison'
                : 'Revenue Analytics'}
            </CardTitle>
            <Badge variant="success" dot>
              +
              {viewMode === 'calendar'
                ? calendarComparison.growthPct
                : summary.revenueGrowth}
              %
            </Badge>
          </div>
          <CardDescription>
            {viewMode === 'calendar'
              ? `${calendarComparison.currentLabel} vs. ${calendarComparison.previousLabel}`
              : `Rolling ${timeframe.toUpperCase()} window vs. prior period (${formatINR(summary.totalRevenue)} total).`}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border-subtle bg-surface-canvas p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={cn(
                'px-2.5 py-1 rounded-md font-medium transition-all duration-150 cursor-pointer',
                viewMode === 'calendar'
                  ? 'bg-surface-card text-brand-700 shadow-xs'
                  : 'text-ink-muted hover:text-navy-900 hover:bg-surface-card/75'
              )}
            >
              Calendar Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode('rolling')}
              className={cn(
                'px-2.5 py-1 rounded-md font-medium transition-all duration-150 cursor-pointer',
                viewMode === 'rolling'
                  ? 'bg-surface-card text-brand-700 shadow-xs'
                  : 'text-ink-muted hover:text-navy-900 hover:bg-surface-card/75'
              )}
            >
              Rolling Window
            </button>
          </div>

          {viewMode === 'rolling' && (
            <Dropdown
              options={TIMEFRAME_OPTIONS}
              value={timeframe}
              onChange={(val) => updatePreference('defaultTimeframe', val)}
              align="right"
            />
          )}
        </div>
      </CardHeader>

      {viewMode === 'calendar' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div className="p-3 rounded-xl bg-brand-50/40 border border-brand-100">
            <div className="text-[11px] font-medium text-ink-muted">
              {calendarComparison.currentLabel}
            </div>
            <div className="mt-1 text-lg font-semibold text-ink-primary tabular-nums">
              {formatINR(calendarComparison.currentTotal)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-surface-canvas border border-border-subtle">
            <div className="text-[11px] font-medium text-ink-muted">
              {calendarComparison.previousLabel}
            </div>
            <div className="mt-1 text-lg font-semibold text-ink-primary tabular-nums">
              {formatINR(calendarComparison.previousTotal)}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-success-50 border border-[#b8dfc8]">
            <div className="text-[11px] font-medium text-ink-muted">Month-over-Month Delta</div>
            <div className="mt-1 text-lg font-semibold text-success-700 tabular-nums">
              +{formatINR(calendarComparison.delta)} (+{calendarComparison.growthPct}%)
            </div>
          </div>
        </div>
      )}

      <div className="h-72 sm:h-80 w-full mt-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revCurrentGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0F8B8D" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#0F8B8D" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="revPrevGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#94A3B8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748B', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatCompactINR}
              tick={{ fill: '#64748B', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={62}
            />
            <Tooltip content={<RevenueTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '12px', paddingBottom: '12px' }}
            />
            <Area
              type="monotone"
              dataKey="previous"
              name={previousSeriesName}
              stroke="#94A3B8"
              strokeWidth={1.75}
              strokeDasharray="4 4"
              fill="url(#revPrevGrad)"
              animationDuration={220}
            />
            <Area
              type="monotone"
              dataKey="current"
              name={currentSeriesName}
              stroke="#0F8B8D"
              strokeWidth={2.25}
              fill="url(#revCurrentGrad)"
              animationDuration={220}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
