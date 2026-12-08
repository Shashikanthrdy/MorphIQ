import { useApp } from '../../hooks/useApp';
import { TRANSACTION_SUMMARY_BY_TIMEFRAME } from '../../data/transactions';
import { CUSTOMER_ACTIVITY_SUMMARY } from '../../data/customers';
import { formatINR } from '../../utils/formatters';
import { Badge, Card, CardHeader, CardTitle, CardDescription } from '../common';

export function PerformanceOverviewWidget() {
  const { preferences } = useApp();
  const timeframe = preferences.defaultTimeframe || '30d';
  const summary =
    TRANSACTION_SUMMARY_BY_TIMEFRAME[timeframe] || TRANSACTION_SUMMARY_BY_TIMEFRAME['30d'];

  const metrics = [
    {
      label: 'Transaction Success Rate',
      value: `${summary.successRate}%`,
      progress: summary.successRate,
      color: 'bg-success-500',
      badge: 'Optimal',
      variant: 'success',
    },
    {
      label: 'Average Transaction Value',
      value: formatINR(summary.avgTransactionValue),
      progress: 78,
      color: 'bg-brand-600',
      badge: '+4.2%',
      variant: 'brand',
    },
    {
      label: 'Revenue Growth (MoM)',
      value: `+${summary.revenueGrowth}%`,
      progress: Math.min(summary.revenueGrowth * 4, 100),
      color: 'bg-accent-500',
      badge: 'On Target',
      variant: 'brand',
    },
    {
      label: 'Customer Retention',
      value: `${CUSTOMER_ACTIVITY_SUMMARY.retentionRate}%`,
      progress: CUSTOMER_ACTIVITY_SUMMARY.retentionRate,
      color: 'bg-success-600',
      badge: '90d Cohort',
      variant: 'success',
    },
  ];

  return (
    <Card className="h-full flex flex-col justify-between">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="text-base">Performance Overview</CardTitle>
          <CardDescription>Core unit economics & reliability benchmarks</CardDescription>
        </div>
        <Badge variant="success" dot>
          SLA 99.98%
        </Badge>
      </CardHeader>

      <div className="space-y-2">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="space-y-1.5 p-2 -mx-2 rounded-xl hover:bg-surface-canvas hover:shadow-xs transition-all duration-150"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-ink-secondary">{metric.label}</span>
              <div className="flex items-center gap-2">
                <Badge variant={metric.variant}>{metric.badge}</Badge>
                <span className="font-semibold text-ink-primary tabular-nums">
                  {metric.value}
                </span>
              </div>
            </div>
            <div className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${metric.color}`}
                style={{ width: `${Math.min(Math.max(metric.progress, 0), 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
