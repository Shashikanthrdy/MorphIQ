import { useState, useMemo } from 'react';
import { ArrowRight, Bell, CreditCard, Search, Users } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { TRANSACTIONS_DATA } from '../../data/transactions';
import { CUSTOMERS_DIRECTORY } from '../../data/customers';
import { formatINR } from '../../utils/formatters';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Dropdown,
  EmptyState,
  Modal,
  SearchInput,
} from '../common';
import { cn } from '../../utils/cn';

const TABS = [
  { id: 'all', label: 'All Matches' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'customers', label: 'Customers' },
  { id: 'alerts', label: 'Alerts' },
];

const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Newest First' },
  { value: 'amount_desc', label: 'Highest Amount' },
  { value: 'amount_asc', label: 'Lowest Amount' },
];

export function UnifiedSearchWidget({ initialSearchQuery = '' }) {
  const { notifications, setActiveNav, applyIntent } = useApp();
  const [query, setQuery] = useState(initialSearchQuery);
  const [prevInitial, setPrevInitial] = useState(initialSearchQuery);
  const [tab, setTab] = useState('all');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date_desc');
  const [selectedRecord, setSelectedRecord] = useState(null);

  if (initialSearchQuery !== prevInitial) {
    setPrevInitial(initialSearchQuery);
    setQuery(initialSearchQuery);
  }

  const normalized = query.trim().toLowerCase();

  const matches = useMemo(() => {
    const rawTxns = TRANSACTIONS_DATA.filter((t) => {
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchesText =
        !normalized ||
        t.id.toLowerCase().includes(normalized) ||
        t.customer.toLowerCase().includes(normalized) ||
        t.paymentMethod.toLowerCase().includes(normalized) ||
        (t.gateway || '').toLowerCase().includes(normalized) ||
        (t.failureReason || '').toLowerCase().includes(normalized);
      return matchesStatus && matchesText;
    });

    const txns = [...rawTxns].sort((a, b) => {
      if (sortBy === 'amount_desc') return b.amount - a.amount;
      if (sortBy === 'amount_asc') return a.amount - b.amount;
      return b.isoDate.localeCompare(a.isoDate);
    });

    const customers = CUSTOMERS_DIRECTORY.filter(
      (c) =>
        !normalized ||
        c.name.toLowerCase().includes(normalized) ||
        c.id.toLowerCase().includes(normalized) ||
        c.segment.toLowerCase().includes(normalized) ||
        c.status.toLowerCase().includes(normalized)
    );

    const alerts = notifications.filter(
      (n) =>
        !normalized ||
        n.title.toLowerCase().includes(normalized) ||
        n.description.toLowerCase().includes(normalized)
    );

    return { txns, customers, alerts };
  }, [normalized, notifications, sortBy, statusFilter]);

  const totalMatches = matches.txns.length + matches.customers.length + matches.alerts.length;

  return (
    <Card className="border-brand-200 bg-surface-card">
      <CardHeader className="flex-col lg:flex-row lg:items-center gap-3 mb-4">
        <div className="flex items-start gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600 shrink-0">
            <Search className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">Unified Record Search</CardTitle>
              <Badge variant="brand">{totalMatches} matches</Badge>
            </div>
            <CardDescription>
              Cross-entity search with filters, sorting, and contextual record inspection across sample data.
            </CardDescription>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search TXN ID, customer, gateway..."
            size="md"
            className="flex-1 sm:w-64"
          />
          <Dropdown
            options={SORT_OPTIONS}
            value={sortBy}
            onChange={setSortBy}
            align="right"
          />
        </div>
      </CardHeader>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {TABS.map((t) => {
            const count =
              t.id === 'all'
                ? totalMatches
                : t.id === 'transactions'
                  ? matches.txns.length
                  : t.id === 'customers'
                    ? matches.customers.length
                    : matches.alerts.length;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  'text-xs px-3 py-1 rounded-full border font-medium transition-colors cursor-pointer',
                  tab === t.id
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-surface-card text-ink-secondary border-border-subtle hover:border-brand-300'
                )}
              >
                {t.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Successful', 'Failed', 'Pending'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                'text-[11px] px-2.5 py-1 rounded-md border font-medium transition-colors cursor-pointer',
                statusFilter === st
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-surface-canvas text-ink-muted border-border-subtle hover:text-ink-primary'
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {totalMatches === 0 ? (
        <EmptyState
          title={`No records match "${query}"`}
          description="Try clearing filters, or search for Vertex, Groww, FinCore, or TXN-94825."
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setQuery('');
                setStatusFilter('All');
              }}
            >
              Reset Search Filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {(tab === 'all' || tab === 'transactions') && matches.txns.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                  Transactions ({matches.txns.length})
                </span>
                <button
                  type="button"
                  onClick={() => setActiveNav('transactions')}
                  className="text-[11px] font-medium text-brand-700 hover:underline cursor-pointer normal-case"
                >
                  View all in Transactions →
                </button>
              </div>
              <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle overflow-hidden">
                {matches.txns.slice(0, tab === 'transactions' ? 10 : 4).map((txn) => (
                  <div
                    key={txn.id}
                    onClick={() => setSelectedRecord({ kind: 'transaction', data: txn })}
                    className="px-3.5 py-2.5 bg-surface-card hover:bg-brand-50/60 transition-colors flex flex-wrap items-center justify-between gap-2 text-xs cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-semibold text-brand-700 mr-2">{txn.id}</span>
                      <span className="font-medium text-ink-primary">{txn.customer}</span>
                      <span className="text-ink-muted ml-2">
                        {txn.paymentMethod} • {txn.gateway} • {txn.date}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono font-semibold text-ink-primary">
                        {formatINR(txn.amount)}
                      </span>
                      <Badge
                        variant={
                          txn.status === 'Successful'
                            ? 'success'
                            : txn.status === 'Failed'
                              ? 'danger'
                              : 'warning'
                        }
                        size="sm"
                      >
                        {txn.status}
                      </Badge>
                      {txn.status === 'Failed' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          rightIcon={ArrowRight}
                          onClick={(e) => {
                            e.stopPropagation();
                            applyIntent("Investigate today's failed transactions.");
                          }}
                        >
                          Diagnose
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(tab === 'all' || tab === 'customers') && matches.customers.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                  Customer Accounts ({matches.customers.length})
                </span>
                <button
                  type="button"
                  onClick={() => setActiveNav('customers')}
                  className="text-[11px] font-medium text-brand-700 hover:underline cursor-pointer normal-case"
                >
                  Open Customers →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matches.customers.map((cust) => (
                  <button
                    key={cust.id}
                    type="button"
                    onClick={() => setSelectedRecord({ kind: 'customer', data: cust })}
                    className="p-3 rounded-xl border border-border-subtle bg-surface-canvas/60 hover:border-brand-300 hover:bg-surface-card transition-colors flex items-center justify-between gap-2 text-xs text-left cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-ink-primary">{cust.name}</div>
                      <div className="text-[11px] text-ink-muted">
                        {cust.segment} • Engagement {cust.engagementScore}/100 ({cust.trend})
                      </div>
                    </div>
                    <Badge
                      variant={
                        cust.status === 'At Risk'
                          ? 'danger'
                          : cust.status === 'Watchlist'
                            ? 'warning'
                            : 'success'
                      }
                    >
                      {cust.status}
                    </Badge>
                  </button>
                ))}
              </div>
            </div>
          )}

          {(tab === 'all' || tab === 'alerts') && matches.alerts.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-ink-muted uppercase tracking-wider inline-flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                Operational Alerts ({matches.alerts.length})
              </div>
              <div className="space-y-2">
                {matches.alerts.slice(0, 3).map((alert) => (
                  <div
                    key={alert.id}
                    className="p-2.5 rounded-xl border border-border-subtle bg-surface-canvas/60 text-xs"
                  >
                    <div className="font-semibold text-ink-primary">{alert.title}</div>
                    <p className="text-ink-muted mt-0.5">{alert.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        title={
          selectedRecord?.kind === 'transaction'
            ? `Transaction Context: ${selectedRecord.data.id}`
            : `Account Context: ${selectedRecord?.data?.name || ''}`
        }
        footer={
          <Button variant="secondary" onClick={() => setSelectedRecord(null)}>
            Close
          </Button>
        }
      >
        {selectedRecord?.kind === 'transaction' && (
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-border-subtle">
              <dt className="text-ink-muted">Customer</dt>
              <dd className="font-medium text-ink-primary">{selectedRecord.data.customer}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-border-subtle">
              <dt className="text-ink-muted">Amount</dt>
              <dd className="font-mono font-semibold text-ink-primary">{formatINR(selectedRecord.data.amount)}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-border-subtle">
              <dt className="text-ink-muted">Payment Rail / Gateway</dt>
              <dd className="text-ink-primary">{selectedRecord.data.paymentMethod} • {selectedRecord.data.gateway}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-ink-muted">Status / Note</dt>
              <dd className="font-semibold text-ink-primary">
                {selectedRecord.data.status}{selectedRecord.data.failureReason ? ` — ${selectedRecord.data.failureReason}` : ''}
              </dd>
            </div>
          </dl>
        )}
        {selectedRecord?.kind === 'customer' && (
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-border-subtle">
              <dt className="text-ink-muted">Account ID / Segment</dt>
              <dd className="font-mono text-ink-primary">{selectedRecord.data.id} • {selectedRecord.data.segment}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-border-subtle">
              <dt className="text-ink-muted">Monthly Recurring Revenue</dt>
              <dd className="font-mono font-semibold text-ink-primary">{formatINR(selectedRecord.data.mrr)}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-ink-muted">Engagement &amp; Health</dt>
              <dd className="font-semibold text-ink-primary">
                {selectedRecord.data.engagementScore}/100 ({selectedRecord.data.trend}) • {selectedRecord.data.status}
              </dd>
            </div>
          </dl>
        )}
      </Modal>
    </Card>
  );
}
