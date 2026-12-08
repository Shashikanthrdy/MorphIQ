import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { useApp } from '../../hooks/useApp';
import { getTransactionDistribution } from '../../data/transactions';
import { getWorkspaceProfile } from '../../data/workspacePresets';
import { PERIOD_LABELS } from '../../utils/dateUtils';
import { formatNumber } from '../../utils/formatters';
import { Badge, Card, CardHeader, CardTitle, CardDescription } from '../common';

function DistributionTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-surface-card border border-border-subtle rounded-xl shadow-popover px-3 py-2 text-xs">
      <div className="font-semibold text-ink-primary">{item.name}</div>
      <div className="text-ink-secondary mt-0.5 tabular-nums">
        {formatNumber(item.value)} ({item.percentage}%)
      </div>
    </div>
  );
}

export function TransactionDistributionWidget({ initialPeriodFilter = null }) {
  const { preferences, workspaceConfig, activeIntent } = useApp();
  const timeframe = preferences.defaultTimeframe || '30d';
  const periodFilter =
    initialPeriodFilter ||
    (workspaceConfig?.isAdapted ? activeIntent?.entities?.period : null);
  const ws = getWorkspaceProfile(preferences.workspaceId);
  const rawDist = getTransactionDistribution(timeframe, periodFilter);
  const items = rawDist.isSampleScoped
    ? rawDist.items
    : rawDist.items.map((item) => ({
        ...item,
        value: Math.round(item.value * ws.scale),
      }));
  const total = rawDist.isSampleScoped
    ? rawDist.total
    : items.reduce((acc, item) => acc + item.value, 0);
  const { isSampleScoped } = rawDist;
  const periodLabel = periodFilter ? PERIOD_LABELS[periodFilter] || periodFilter : null;

  return (
    <Card className="h-full flex flex-col justify-between">
      <CardHeader className="mb-2">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">Transaction Distribution</CardTitle>
            {isSampleScoped && periodLabel && (
              <Badge variant="brand">Sample: {periodLabel}</Badge>
            )}
          </div>
          <CardDescription>
            {isSampleScoped
              ? `Sample ledger outcomes for ${periodLabel}`
              : 'Settlement outcomes across active rails'}
          </CardDescription>
        </div>
      </CardHeader>

      <div className="relative h-56 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={items}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={86}
              paddingAngle={3}
              stroke="none"
            >
              {items.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<DistributionTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium text-ink-muted uppercase tracking-wider">
            Total
          </span>
          <span className="text-xl font-semibold text-ink-primary tabular-nums mt-0.5">
            {formatNumber(total)}
          </span>
        </div>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-border-subtle">
        {items.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between text-xs px-2 py-1 -mx-2 rounded-lg hover:bg-brand-50/60 transition-colors duration-150"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-medium text-ink-secondary">{item.name}</span>
            </div>
            <div className="flex items-center gap-2.5 tabular-nums">
              <span className="font-semibold text-ink-primary">{formatNumber(item.value)}</span>
              <span className="text-ink-muted w-11 text-right">{item.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
