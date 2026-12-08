import { useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { CUSTOMERS_DIRECTORY } from '../data/customers';
import { formatINR } from '../utils/formatters';
import { exportCustomerRetentionReportCsv } from '../utils/exportCsv';
import { ActiveObjectiveBanner } from '../components/intent/ActiveObjectiveBanner';
import { CustomerActivityWidget } from '../components/widgets/CustomerActivityWidget';
import { Badge, Button, Card, CardHeader, CardTitle, CardDescription, SearchInput } from '../components/common';
import { cn } from '../utils/cn';

const HEALTH_VARIANT = {
  Healthy: 'success',
  Watchlist: 'warning',
  'At Risk': 'danger',
};

export function CustomersPage() {
  const { workspaceConfig } = useApp();
  const isCustomerIntent =
    workspaceConfig?.isAdapted && workspaceConfig?.intentId === 'CUSTOMER_ANALYSIS';

  const [search, setSearch] = useState('');
  const [healthFilter, setHealthFilter] = useState(
    isCustomerIntent ? 'Attention Needed' : 'All'
  );
  const [prevIsCustomerIntent, setPrevIsCustomerIntent] = useState(isCustomerIntent);

  if (isCustomerIntent !== prevIsCustomerIntent) {
    setPrevIsCustomerIntent(isCustomerIntent);
    setHealthFilter(isCustomerIntent ? 'Attention Needed' : 'All');
  }

  const filtered = CUSTOMERS_DIRECTORY.filter((c) => {
    const matchesHealth =
      healthFilter === 'All'
        ? true
        : healthFilter === 'Attention Needed'
          ? c.status === 'At Risk' || c.status === 'Watchlist'
          : c.status === healthFilter;

    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.segment.toLowerCase().includes(q) ||
      c.status.toLowerCase().includes(q);

    return matchesHealth && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <ActiveObjectiveBanner />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <CustomerActivityWidget />

        <Card className="xl:col-span-2">
          <CardHeader className="flex-col sm:flex-row sm:items-center gap-3">
            <div>
              <CardTitle className="text-base">Customer Health & Engagement</CardTitle>
              <CardDescription>
                Account-level engagement scores, trends, and monthly recurring revenue
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Filter accounts..."
                size="md"
                className="sm:w-52"
              />
              <Button
                size="sm"
                variant="secondary"
                leftIcon={Download}
                onClick={() => exportCustomerRetentionReportCsv()}
              >
                Export CSV
              </Button>
            </div>
          </CardHeader>

          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {['All', 'Attention Needed', 'At Risk', 'Watchlist', 'Healthy'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setHealthFilter(opt)}
                className={cn(
                  'text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer',
                  healthFilter === opt
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-surface-card text-ink-secondary border-border-subtle hover:border-brand-300'
                )}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-border-subtle text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
                  <th className="py-2.5 pr-4">Account</th>
                  <th className="py-2.5 px-4">Segment</th>
                  <th className="py-2.5 px-4">MRR</th>
                  <th className="py-2.5 px-4">Engagement</th>
                  <th className="py-2.5 pl-4 text-right">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-sm">
                {filtered.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-brand-50/75 hover:shadow-[inset_3px_0_0_0_#0F8B8D] transition-all duration-150"
                  >
                    <td className="py-3 pr-4">
                      <div className="font-medium text-ink-primary">{customer.name}</div>
                      <div className="text-xs font-mono text-ink-subtle">{customer.id}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-ink-secondary">{customer.segment}</td>
                    <td className="py-3 px-4 font-mono text-xs font-medium text-ink-primary tabular-nums">
                      {formatINR(customer.mrr)}
                    </td>
                    <td className="py-3 px-4 text-xs tabular-nums">
                      <span className="font-semibold text-ink-primary">
                        {customer.engagementScore}/100
                      </span>
                      <span className="text-ink-muted ml-1.5">({customer.trend})</span>
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <Badge variant={HEALTH_VARIANT[customer.status] || 'neutral'} dot>
                        {customer.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
