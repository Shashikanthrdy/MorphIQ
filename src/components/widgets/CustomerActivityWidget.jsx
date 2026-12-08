import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Users, UserPlus, UserCheck } from 'lucide-react';
import {
  CUSTOMER_ACTIVITY_SUMMARY,
  CUSTOMER_ENGAGEMENT_TREND,
} from '../../data/customers';
import { formatNumber } from '../../utils/formatters';
import { Badge, Card, CardHeader, CardTitle, CardDescription } from '../common';

function CustomerTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-border-subtle rounded-xl shadow-popover px-3 py-2 text-xs">
      <div className="font-semibold text-ink-primary mb-1">{label}</div>
      <div className="text-ink-secondary tabular-nums">
        Active: <strong className="text-ink-primary">{formatNumber(payload[0]?.value)}</strong>
      </div>
    </div>
  );
}

export function CustomerActivityWidget() {
  const { activeCustomers, activeGrowth, newCustomers, returningCustomers, returningRate } =
    CUSTOMER_ACTIVITY_SUMMARY;

  return (
    <Card className="h-full flex flex-col justify-between">
      <CardHeader className="mb-3">
        <div>
          <CardTitle className="text-base">Customer Activity</CardTitle>
          <CardDescription>Weekly engagement & cohort composition</CardDescription>
        </div>
        <Badge variant="success" dot>
          +{activeGrowth}%
        </Badge>
      </CardHeader>

      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="p-2.5 rounded-xl bg-surface-canvas border border-border-subtle hover:border-brand-300 hover:bg-brand-50/45 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-150">
          <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Users className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
            <span>Active</span>
          </div>
          <div className="mt-1 text-base font-semibold text-ink-primary tabular-nums">
            {formatNumber(activeCustomers)}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-surface-canvas border border-border-subtle hover:border-brand-300 hover:bg-brand-50/45 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-150">
          <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <UserPlus className="h-3.5 w-3.5 text-accent-500" aria-hidden="true" />
            <span>New</span>
          </div>
          <div className="mt-1 text-base font-semibold text-ink-primary tabular-nums">
            {formatNumber(newCustomers)}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-surface-canvas border border-border-subtle hover:border-brand-300 hover:bg-brand-50/45 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-150">
          <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <UserCheck className="h-3.5 w-3.5 text-success-600" aria-hidden="true" />
            <span>Returning</span>
          </div>
          <div className="mt-1 text-base font-semibold text-ink-primary tabular-nums">
            {formatNumber(returningCustomers)}
          </div>
          <div className="text-[10px] text-ink-subtle">{returningRate}% share</div>
        </div>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={CUSTOMER_ENGAGEMENT_TREND}
            margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomerTooltip />} />
            <Bar
              dataKey="active"
              fill="#0F8B8D"
              radius={[6, 6, 0, 0]}
              barSize={22}
              animationDuration={220}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
