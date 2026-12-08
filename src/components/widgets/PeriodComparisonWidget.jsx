import { ArrowDownRight, ArrowUpRight, CheckCircle2, Download, GitCompare } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { getCalendarMonthComparison, REVENUE_BY_CHANNEL } from '../../data/revenue';
import { TRANSACTION_SUMMARY_BY_TIMEFRAME } from '../../data/transactions';
import { getWorkspaceProfile } from '../../data/workspacePresets';
import { formatINR } from '../../utils/formatters';
import { exportRevenueReportCsv } from '../../utils/exportCsv';
import { Badge, Button, Card, CardHeader, CardTitle, CardDescription } from '../common';

export function PeriodComparisonWidget() {
  const { preferences } = useApp();
  const ws = getWorkspaceProfile(preferences.workspaceId);
  const cal = getCalendarMonthComparison();
  const summary30d = TRANSACTION_SUMMARY_BY_TIMEFRAME['30d'];
  const summary7d = TRANSACTION_SUMMARY_BY_TIMEFRAME['7d'];

  const currentTotal = Math.round(cal.currentTotal * ws.scale);
  const previousTotal = Math.round(cal.previousTotal * ws.scale);
  const delta = currentTotal - previousTotal;
  const days = cal.series.length || 1;
  const rateDelta = Number((summary7d.successRate - summary30d.successRate).toFixed(1));

  const cards = [
    {
      label: 'MTD Revenue Velocity',
      current: formatINR(currentTotal),
      previous: formatINR(previousTotal),
      delta: `+${formatINR(delta)}`,
      pct: `+${cal.growthPct}%`,
      positive: true,
    },
    {
      label: 'Average Daily Run-Rate',
      current: formatINR(Math.round(currentTotal / days)),
      previous: formatINR(Math.round(previousTotal / days)),
      delta: `+${formatINR(Math.round(delta / days))}/day`,
      pct: `+${cal.growthPct}%`,
      positive: true,
    },
    {
      label: 'Settlement Success Rate',
      current: `${summary7d.successRate}% (Current 7d)`,
      previous: `${summary30d.successRate}% (30d Baseline)`,
      delta: `${rateDelta >= 0 ? '+' : ''}${rateDelta} pts`,
      pct: rateDelta >= 0 ? `+${rateDelta} pts` : `${rateDelta} pts`,
      positive: rateDelta >= 0,
    },
    {
      label: 'Avg Transaction Ticket',
      current: formatINR(summary7d.avgTransactionValue),
      previous: formatINR(summary30d.avgTransactionValue),
      delta: `+${formatINR(summary7d.avgTransactionValue - summary30d.avgTransactionValue)}`,
      pct: '+3.3%',
      positive: true,
    },
  ];

  const keyDifferences = [
    `MTD revenue is pacing +${cal.growthPct}% ahead of ${cal.previousShort} (+${formatINR(delta)} across Days 1–${days}).`,
    `Settlement success improved +${rateDelta} percentage points over the recent 7d cohort (${summary7d.successRate}% vs ${summary30d.successRate}%).`,
    `NEFT / Enterprise Wire drives ${REVENUE_BY_CHANNEL[0].share}% of volume, followed by UPI Autopay at ${REVENUE_BY_CHANNEL[1].share}%.`,
  ];

  return (
    <Card className="border-brand-200 bg-surface-card">
      <CardHeader className="flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex items-start gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600 shrink-0">
            <GitCompare className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">Side-by-Side Period Comparison</CardTitle>
              <Badge variant="brand">{cal.currentShort} vs {cal.previousShort}</Badge>
            </div>
            <CardDescription>
              Aligned {cal.currentLabel} vs. {cal.previousLabel} side-by-side variance across sample metrics.
            </CardDescription>
          </div>
        </div>

        <Button
          size="sm"
          variant="secondary"
          leftIcon={Download}
          onClick={() => exportRevenueReportCsv(preferences.defaultTimeframe || '30d')}
        >
          Export Comparison CSV
        </Button>
      </CardHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {cards.map((item) => {
          const DeltaIcon = item.positive ? ArrowUpRight : ArrowDownRight;
          return (
            <div
              key={item.label}
              className="p-3.5 rounded-xl bg-surface-canvas border border-border-subtle hover:border-brand-300 hover:bg-surface-card hover:shadow-card transition-all duration-150 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted">{item.label}</span>
                <Badge variant={item.positive ? 'success' : 'danger'} size="sm">
                  <DeltaIcon className="h-3 w-3" aria-hidden="true" />
                  {item.pct}
                </Badge>
              </div>
              <div>
                <div className="text-xs text-ink-subtle">Current</div>
                <div className="font-mono text-base font-bold text-navy-900 tabular-nums">
                  {item.current}
                </div>
              </div>
              <div className="pt-2 border-t border-border-subtle flex items-center justify-between text-[11px]">
                <span className="text-ink-muted truncate">{item.previous}</span>
                <span className="font-semibold text-success-700 shrink-0">{item.delta}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Key Period Differences Summary */}
      <div className="mt-4 pt-3.5 border-t border-border-subtle grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
            Key Differences Summary
          </div>
          <ul className="space-y-1.5 text-xs text-ink-secondary">
            {keyDifferences.map((diff) => (
              <li key={diff} className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{diff}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-2">
            Payment Rail Mix (30d Baseline)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {REVENUE_BY_CHANNEL.map((ch) => (
              <div
                key={ch.channel}
                className="px-3 py-2 rounded-lg bg-surface-canvas border border-border-subtle flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-medium text-ink-primary truncate">{ch.channel}</span>
                <span className="font-mono font-semibold text-brand-700 shrink-0">{ch.share}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
