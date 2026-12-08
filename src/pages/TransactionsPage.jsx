import { useApp } from '../hooks/useApp';
import { ActiveObjectiveBanner } from '../components/intent/ActiveObjectiveBanner';
import { FailedTransactionsWidget } from '../components/widgets/FailedTransactionsWidget';
import { TransactionDistributionWidget } from '../components/widgets/TransactionDistributionWidget';
import { RecentTransactionsWidget } from '../components/widgets/RecentTransactionsWidget';

export function TransactionsPage() {
  const { workspaceConfig, activeIntent, transactionFilterOverride } = useApp();
  const isAdapted = workspaceConfig?.isAdapted;
  const entities = isAdapted ? activeIntent?.entities || {} : {};

  const initialStatus =
    transactionFilterOverride ||
    (entities.status
      ? entities.status.charAt(0).toUpperCase() + entities.status.slice(1)
      : 'All');
  const initialPeriod = entities.period || null;
  const isInvestigatingFailures =
    isAdapted &&
    (workspaceConfig.intentId === 'TRANSACTION_INVESTIGATION' ||
      entities.status === 'failed');

  return (
    <div className="space-y-6">
      <ActiveObjectiveBanner />

      {isInvestigatingFailures && (
        <FailedTransactionsWidget
          initialPeriodFilter={initialPeriod}
          urgentMode={workspaceConfig.urgency === 'urgent'}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <TransactionDistributionWidget initialPeriodFilter={initialPeriod} />
        <div className="lg:col-span-2">
          <RecentTransactionsWidget
            initialLimit={12}
            initialStatusFilter={initialStatus}
            initialPeriodFilter={initialPeriod}
          />
        </div>
      </div>
    </div>
  );
}
