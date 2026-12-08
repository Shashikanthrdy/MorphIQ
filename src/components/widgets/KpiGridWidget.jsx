import { IndianRupee, ArrowLeftRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { TRANSACTION_SUMMARY_BY_TIMEFRAME } from '../../data/transactions';
import { getWorkspaceProfile } from '../../data/workspacePresets';
import { formatINR, formatNumber } from '../../utils/formatters';
import { KpiStatCard } from '../dashboard/KpiStatCard';
import { cn } from '../../utils/cn';

export function KpiGridWidget({ density: layoutDensity }) {
  const { preferences } = useApp();
  const timeframe = preferences.defaultTimeframe || '30d';
  const ws = getWorkspaceProfile(preferences.workspaceId);
  const rawSummary =
    TRANSACTION_SUMMARY_BY_TIMEFRAME[timeframe] || TRANSACTION_SUMMARY_BY_TIMEFRAME['30d'];
  const summary = {
    ...rawSummary,
    totalRevenue: Math.round(rawSummary.totalRevenue * ws.scale),
    revenueGrowth: Number((rawSummary.revenueGrowth + ws.growthOffset).toFixed(1)),
    totalTransactions: Math.round(rawSummary.totalTransactions * ws.scale),
    successfulTransactions: Math.round(rawSummary.successfulTransactions * ws.scale),
    failedTransactions: Math.round(rawSummary.failedTransactions * ws.scale),
  };

  const gapClass = (layoutDensity || preferences.density) === 'compact' ? 'gap-3' : 'gap-4 sm:gap-5';

  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4', gapClass)}>
      <KpiStatCard
        index={0}
        icon={IndianRupee}
        label="Total Revenue"
        value={formatINR(summary.totalRevenue)}
        growth={summary.revenueGrowth}
        positiveIsGood
        sparkline={summary.sparklines.revenue}
        subtitle="vs. previous period"
      />
      <KpiStatCard
        index={1}
        icon={ArrowLeftRight}
        label="Total Transactions"
        value={formatNumber(summary.totalTransactions)}
        growth={summary.transactionsGrowth}
        positiveIsGood
        sparkline={summary.sparklines.total}
        subtitle="All payment rails"
      />
      <KpiStatCard
        index={2}
        icon={CheckCircle2}
        label="Successful Transactions"
        value={formatNumber(summary.successfulTransactions)}
        growth={summary.successfulGrowth}
        positiveIsGood
        sparkline={summary.sparklines.success}
        subtitle={`${summary.successRate}% settlement rate`}
      />
      <KpiStatCard
        index={3}
        icon={AlertTriangle}
        label="Failed Transactions"
        value={formatNumber(summary.failedTransactions)}
        growth={summary.failedGrowth}
        positiveIsGood={false}
        sparkline={summary.sparklines.failed}
        subtitle="Down vs. prior window"
      />
    </div>
  );
}
