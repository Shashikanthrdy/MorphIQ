import { useApp } from '../hooks/useApp';
import { REVENUE_BY_CHANNEL } from '../data/revenue';
import { formatINR } from '../utils/formatters';
import { ActiveObjectiveBanner } from '../components/intent/ActiveObjectiveBanner';
import { KpiGridWidget } from '../components/widgets/KpiGridWidget';
import { RevenueAnalyticsWidget } from '../components/widgets/RevenueAnalyticsWidget';
import { Badge, Card, CardHeader, CardTitle, CardDescription } from '../components/common';

export function RevenuePage() {
  const { workspaceConfig } = useApp();
  const isComparison =
    workspaceConfig?.isAdapted && workspaceConfig?.intentId === 'REVENUE_COMPARISON';

  return (
    <div className="space-y-6">
      <ActiveObjectiveBanner />
      {!isComparison && <KpiGridWidget />}

      <div className={isComparison ? '' : 'grid grid-cols-1 xl:grid-cols-3 gap-5'}>
        <div className={isComparison ? '' : 'xl:col-span-2'}>
          <RevenueAnalyticsWidget forceCalendarComparison={isComparison} />
        </div>

        {!isComparison && <Card>
          <CardHeader>
            <div>
              <CardTitle className="text-base">Revenue by Payment Rail</CardTitle>
              <CardDescription>Share of total settled volume (30d)</CardDescription>
            </div>
            <Badge variant="brand">INR</Badge>
          </CardHeader>

          <div className="space-y-2">
            {REVENUE_BY_CHANNEL.map((item) => (
              <div
                key={item.channel}
                className="space-y-1.5 p-2 -mx-2 rounded-xl hover:bg-surface-canvas transition-colors duration-150"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-primary">{item.channel}</span>
                  <span className="font-mono font-medium text-ink-secondary tabular-nums">
                    {formatINR(item.amount)} ({item.share}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${item.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>}
      </div>
    </div>
  );
}
