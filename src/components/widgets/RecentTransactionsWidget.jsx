import { useMemo, useState } from 'react';
import { ArrowUpDown, Download, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { matchesTransactionPeriod, TRANSACTIONS_DATA } from '../../data/transactions';
import { formatINR } from '../../utils/formatters';
import { exportTransactionsReportCsv } from '../../utils/exportCsv';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Dropdown,
  EmptyState,
  SearchInput,
} from '../common';

const STATUS_OPTIONS = [
  { value: 'All', label: 'All Statuses' },
  { value: 'Successful', label: 'Successful' },
  { value: 'Failed', label: 'Failed' },
  { value: 'Pending', label: 'Pending' },
];

const STATUS_BADGE_VARIANT = {
  Successful: 'success',
  Failed: 'danger',
  Pending: 'warning',
};

export function RecentTransactionsWidget({
  initialLimit = 6,
  initialStatusFilter = 'All',
  initialPeriodFilter = null,
  initialSearchQuery = '',
}) {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [prevInitialSearchQuery, setPrevInitialSearchQuery] = useState(initialSearchQuery);
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [prevInitialFilter, setPrevInitialFilter] = useState(initialStatusFilter);
  const [periodFilter, setPeriodFilter] = useState(initialPeriodFilter);
  const [prevInitialPeriodFilter, setPrevInitialPeriodFilter] = useState(initialPeriodFilter);
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [showAll, setShowAll] = useState(false);

  if (initialSearchQuery !== prevInitialSearchQuery) {
    setPrevInitialSearchQuery(initialSearchQuery);
    setSearchQuery(initialSearchQuery);
  }

  if (initialStatusFilter !== prevInitialFilter) {
    setPrevInitialFilter(initialStatusFilter);
    setStatusFilter(initialStatusFilter);
  }

  if (initialPeriodFilter !== prevInitialPeriodFilter) {
    setPrevInitialPeriodFilter(initialPeriodFilter);
    setPeriodFilter(initialPeriodFilter);
  }

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = TRANSACTIONS_DATA.filter((txn) => {
      const matchesStatus = statusFilter === 'All' || txn.status === statusFilter;
      const matchesPeriod = matchesTransactionPeriod(txn, periodFilter);
      const matchesQuery =
        !q ||
        txn.id.toLowerCase().includes(q) ||
        txn.customer.toLowerCase().includes(q) ||
        txn.paymentMethod.toLowerCase().includes(q);
      return matchesStatus && matchesPeriod && matchesQuery;
    });

    return [...list].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'amount') {
        comparison = a.amount - b.amount;
      } else {
        comparison = a.isoDate.localeCompare(b.isoDate);
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [searchQuery, statusFilter, periodFilter, sortField, sortDirection]);

  const periodLabel = {
    today: 'Today',
    yesterday: 'Yesterday',
    this_week: 'This week',
    this_month: 'This month',
    last_month: 'Last month',
    last_30_days: 'Last 30 days',
    last_90_days: 'Last 90 days',
  }[periodFilter];

  const visibleRows = showAll
    ? filteredAndSorted
    : filteredAndSorted.slice(0, initialLimit);

  return (
    <Card>
      <CardHeader className="flex-col lg:flex-row lg:items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">Recent Transactions</CardTitle>
            <Badge variant="neutral">{filteredAndSorted.length} records</Badge>
            {periodLabel && <Badge variant="brand">{periodLabel}</Badge>}
          </div>
          <CardDescription>
            Live payment ledger with instant search, status filtering, and sorting.
          </CardDescription>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search ID, customer, method..."
            size="md"
            className="sm:w-64"
          />
          <Dropdown
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={setStatusFilter}
            icon={Filter}
            align="right"
          />
          <Button
            size="sm"
            variant="secondary"
            leftIcon={Download}
            onClick={() => exportTransactionsReportCsv(statusFilter)}
          >
            CSV
          </Button>
        </div>
      </CardHeader>

      {visibleRows.length === 0 ? (
        <EmptyState
          title="No matching transactions"
          description="Adjust your search query or clear the status filter to view all records."
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter(initialStatusFilter);
                setPeriodFilter(initialPeriodFilter);
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-border-subtle text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
                  <th className="py-3 pr-4">Transaction ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('date')}
                      className="inline-flex items-center gap-1 hover:text-brand-700 transition-colors cursor-pointer"
                    >
                      Date
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('amount')}
                      className="inline-flex items-center gap-1 hover:text-brand-700 transition-colors cursor-pointer"
                    >
                      Amount
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 pl-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle text-sm">
                {visibleRows.map((txn) => (
                  <tr
                    key={txn.id}
                    className="hover:bg-brand-50/75 hover:shadow-[inset_3px_0_0_0_#0F8B8D] transition-all duration-150"
                  >
                    <td className="py-3 pr-4 font-mono text-xs font-medium text-brand-700 whitespace-nowrap">
                      {txn.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-ink-primary">{txn.customer}</div>
                      <div className="text-xs text-ink-subtle">{txn.contact}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-ink-secondary tabular-nums whitespace-nowrap">
                      {txn.date}
                    </td>
                    <td className="py-3 px-4 font-medium text-ink-primary tabular-nums whitespace-nowrap">
                      {formatINR(txn.amount)}
                    </td>
                    <td className="py-3 px-4 text-xs text-ink-secondary whitespace-nowrap">
                      {txn.paymentMethod}
                    </td>
                    <td className="py-3 pl-4 text-right whitespace-nowrap">
                      <Badge variant={STATUS_BADGE_VARIANT[txn.status] || 'neutral'} dot>
                        {txn.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredAndSorted.length > initialLimit && (
            <div className="mt-4 pt-3.5 border-t border-border-subtle flex items-center justify-between text-xs text-ink-muted">
              <span>
                Showing {visibleRows.length} of {filteredAndSorted.length} transactions
              </span>
              <Button
                size="sm"
                variant="ghost"
                rightIcon={showAll ? ChevronUp : ChevronDown}
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll ? 'Show Less' : `Show More (${filteredAndSorted.length - initialLimit})`}
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
