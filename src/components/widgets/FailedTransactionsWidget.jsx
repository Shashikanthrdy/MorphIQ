import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  GitBranch,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  matchesTransactionPeriod,
  TRANSACTIONS_DATA,
} from '../../data/transactions';
import { CUSTOMERS_DIRECTORY } from '../../data/customers';
import { INITIAL_NOTIFICATIONS } from '../../data/notifications';
import { PERIOD_LABELS } from '../../utils/dateUtils';
import { formatINR, formatNumber } from '../../utils/formatters';
import { exportTransactionsReportCsv } from '../../utils/exportCsv';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  EmptyState,
  Modal,
} from '../common';
import { cn } from '../../utils/cn';

const INVESTIGATION_STAGES = [
  { id: 'failed', label: '1. Failed Transactions', icon: AlertTriangle },
  { id: 'root-cause', label: '2. Root Cause', icon: GitBranch },
  { id: 'related-events', label: '3. Related Events', icon: Layers },
  { id: 'resolution', label: '4. Resolution', icon: ShieldCheck },
];

export function FailedTransactionsWidget({
  initialPeriodFilter = null,
  urgentMode = false,
}) {
  const [stage, setStage] = useState('failed');
  const [periodOverride, setPeriodOverride] = useState(initialPeriodFilter);
  const [prevInitialPeriod, setPrevInitialPeriod] = useState(initialPeriodFilter);
  const [selectedReason, setSelectedReason] = useState('All Reasons');
  const [activeTxn, setActiveTxn] = useState(null);
  const [demoActionsDone, setDemoActionsDone] = useState({});
  const [stageCompleted, setStageCompleted] = useState(false);

  if (initialPeriodFilter !== prevInitialPeriod) {
    setPrevInitialPeriod(initialPeriodFilter);
    setPeriodOverride(initialPeriodFilter);
    setSelectedReason('All Reasons');
  }

  const failedList = useMemo(
    () =>
      TRANSACTIONS_DATA.filter(
        (t) => t.status === 'Failed' && matchesTransactionPeriod(t, periodOverride)
      ),
    [periodOverride]
  );

  const reasons = useMemo(() => {
    const unique = Array.from(
      new Set(failedList.map((t) => t.failureReason || 'Gateway timeout'))
    );
    return ['All Reasons', ...unique];
  }, [failedList]);

  const filtered =
    selectedReason === 'All Reasons'
      ? failedList
      : failedList.filter((t) => (t.failureReason || 'Gateway timeout') === selectedReason);

  // Stage 2: Root Cause Grouping by failureReason + paymentMethod/gateway
  const rootCauseGroups = useMemo(() => {
    const map = new Map();
    const totalAmount = failedList.reduce((acc, t) => acc + t.amount, 0);

    for (const txn of failedList) {
      const reason = txn.failureReason || 'Gateway timeout';
      const key = `${reason}__${txn.paymentMethod}`;
      const existing = map.get(key) || {
        key,
        reason,
        paymentMethod: txn.paymentMethod,
        gateway: txn.gateway || 'Card / UPI Gateway',
        count: 0,
        amount: 0,
      };
      existing.count += 1;
      existing.amount += txn.amount;
      map.set(key, existing);
    }

    return Array.from(map.values())
      .map((grp) => ({
        ...grp,
        sharePct: totalAmount > 0 ? ((grp.amount / totalAmount) * 100).toFixed(1) : '0.0',
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [failedList]);

  // Stage 3: Related Events from local customers & notifications
  const relatedCustomers = useMemo(() => {
    const names = new Set(failedList.map((t) => t.customer));
    return CUSTOMERS_DIRECTORY.filter((c) => names.has(c.name));
  }, [failedList]);

  const relatedAlerts = useMemo(
    () =>
      INITIAL_NOTIFICATIONS.filter(
        (n) => n.targetNav === 'transactions' || n.variant === 'danger'
      ),
    []
  );

  const periodLabel = periodOverride ? PERIOD_LABELS[periodOverride] || periodOverride : null;
  const stageIndex = INVESTIGATION_STAGES.findIndex((s) => s.id === stage);

  const handleToggleDemoAction = (actionId) => {
    setDemoActionsDone((prev) => ({ ...prev, [actionId]: !prev[actionId] }));
  };

  return (
    <Card
      className={cn(
        'border-[#f2c1be] bg-surface-card',
        urgentMode && 'border-l-4 border-l-danger-600'
      )}
    >
      <CardHeader className="flex-col sm:flex-row sm:items-center gap-3 mb-3">
        <div className="flex items-start gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-danger-50 border border-[#f2c1be] flex items-center justify-center text-danger-600 shrink-0">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">Failed Transaction Investigation</CardTitle>
              <Badge variant="danger" dot>
                {periodLabel
                  ? `${formatNumber(failedList.length)} sample failures (${periodLabel})`
                  : `${formatNumber(failedList.length)} sample failures (All)`}
              </Badge>
              {stageCompleted && (
                <Badge variant="success" dot>
                  Investigation Completed (Demo)
                </Badge>
              )}
            </div>
            <CardDescription>
              Guided 4-stage workflow using sample ledger data. No live payment is modified.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      {urgentMode && (
        <div
          className="mb-4 rounded-lg border border-red-200 bg-danger-50 px-3 py-2 text-xs font-medium text-danger-700"
          role="status"
        >
          Urgent focus active: step through failures, root causes, and safe demo resolution actions.
        </div>
      )}

      {/* 4-Stage Stepper: Failed Transactions → Root Cause → Related Events → Resolution */}
      <div
        role="tablist"
        aria-label="Investigation stages"
        className="flex flex-wrap lg:flex-nowrap items-center gap-1.5 mb-4"
      >
        {INVESTIGATION_STAGES.map((s, idx) => {
          const Icon = s.icon;
          const isCurrent = stage === s.id;
          const isPast = idx < stageIndex;
          return (
            <div key={s.id} className="flex items-center gap-1.5 flex-1 min-w-[140px]">
              <button
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => setStage(s.id)}
                className={cn(
                  'relative w-full flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors duration-150 cursor-pointer text-left overflow-hidden',
                  isCurrent
                    ? 'text-white border-brand-600 shadow-xs'
                    : isPast
                      ? 'bg-success-50 text-success-700 border-[#b8dfc8] hover:border-success-500'
                      : 'bg-surface-card text-ink-secondary border-border-subtle hover:border-brand-300 hover:text-ink-primary'
                )}
              >
                {isCurrent && (
                  <motion.span
                    layoutId="investigation-stage-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 bg-brand-600 -z-0"
                    aria-hidden="true"
                  />
                )}
                {isPast ? (
                  <CheckCircle2 className="relative z-10 h-3.5 w-3.5 shrink-0 text-success-600" aria-hidden="true" />
                ) : (
                  <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="relative z-10 truncate">{s.label}</span>
              </button>
              {idx < INVESTIGATION_STAGES.length - 1 && (
                <ArrowRight className="hidden lg:block h-3.5 w-3.5 text-ink-subtle shrink-0" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      {/* Stage 1: Failed Transactions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
      {stage === 'failed' && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {reasons.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setSelectedReason(reason)}
                  className={cn(
                    'text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer',
                    selectedReason === reason
                      ? 'bg-danger-600 text-white border-danger-600'
                      : 'bg-surface-card text-ink-secondary border-border-subtle hover:border-red-300 hover:text-danger-700'
                  )}
                >
                  {reason}
                </button>
              ))}
            </div>

            {periodOverride && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setPeriodOverride(null)}
              >
                Show All Sample Dates
              </Button>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title={
                periodLabel
                  ? `No failed transactions found for ${periodLabel}`
                  : 'No failed transactions match this filter'
              }
              description="Broaden the period to inspect all available sample failures in the ledger."
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setPeriodOverride(null);
                    setSelectedReason('All Reasons');
                  }}
                >
                  Broaden to All Sample Dates
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-border-subtle">
              {filtered.map((txn) => (
                <div
                  key={txn.id}
                  onClick={() => setActiveTxn(txn)}
                  className="py-3 px-3 -mx-2 rounded-lg hover:bg-danger-50/80 hover:shadow-[inset_3px_0_0_0_#C2413B] transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-ink-primary">
                        {txn.id}
                      </span>
                      <span className="text-xs font-medium text-ink-secondary truncate">
                        {txn.customer}
                      </span>
                      <Badge variant="neutral">{txn.paymentMethod}</Badge>
                      {txn.gateway && (
                        <span className="text-[11px] text-ink-subtle">{txn.gateway}</span>
                      )}
                    </div>
                    <p className="text-xs text-danger-700 mt-0.5">
                      {txn.failureReason || 'Gateway timeout'} • {txn.date}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs font-semibold text-ink-primary tabular-nums">
                      {formatINR(txn.amount)}
                    </span>
                    <Button size="sm" variant="ghost" leftIcon={Eye}>
                      Inspect
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Stage 2: Root Cause Breakdown */}
      {stage === 'root-cause' && (
        <div className="space-y-3">
          {rootCauseGroups.length === 0 ? (
            <EmptyState
              title="No failure groups to analyze"
              description="Broaden the period to group sample payment failures by reason and rail."
              action={
                <Button size="sm" variant="secondary" onClick={() => setPeriodOverride(null)}>
                  Broaden to All Sample Dates
                </Button>
              }
            />
          ) : (
            rootCauseGroups.map((grp) => (
              <div
                key={grp.key}
                className="p-3.5 rounded-xl bg-surface-card border border-border-subtle space-y-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-ink-primary">{grp.reason}</div>
                    <div className="text-[11px] text-ink-muted">
                      Rail: {grp.paymentMethod} • Gateway: {grp.gateway}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <Badge variant="danger">{grp.count} txn(s)</Badge>
                    <span className="font-mono text-xs font-semibold text-ink-primary">
                      {formatINR(grp.amount)} ({grp.sharePct}%)
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full rounded-full bg-danger-500"
                    style={{ width: `${grp.sharePct}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Stage 3: Related Events */}
      {stage === 'related-events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl bg-surface-card border border-border-subtle space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-primary">
                Affected Sample Accounts
              </span>
              <Badge variant="neutral">Demo Match</Badge>
            </div>
            {relatedCustomers.length === 0 ? (
              <p className="text-xs text-ink-muted">
                No matching customer profiles in the sample directory for this period.
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle text-xs">
                {relatedCustomers.map((cust) => (
                  <li key={cust.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-medium text-ink-primary">{cust.name}</div>
                      <div className="text-[11px] text-ink-muted">
                        Engagement {cust.engagementScore}/100 ({cust.trend})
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
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-surface-card border border-border-subtle space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-primary">
                Related Operational Alerts
              </span>
              <Badge variant="neutral">Sample Feed</Badge>
            </div>
            <ul className="divide-y divide-border-subtle text-xs">
              {relatedAlerts.map((alert) => (
                <li key={alert.id} className="py-2">
                  <div className="font-medium text-ink-primary">{alert.title}</div>
                  <p className="text-[11px] text-ink-muted mt-0.5">{alert.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Stage 4: Resolution */}
      {stage === 'resolution' && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-surface-card border border-border-subtle text-xs text-ink-secondary">
            Safe demonstration checklist — actions below record your investigation progress locally and do not modify any external payment gateway.
          </div>

          {[
            {
              id: 'gateway-check',
              label: 'Log gateway timeout & 3DS decline check for operations review (Demo)',
            },
            {
              id: 'customer-outreach',
              label: 'Queue billing contact follow-up for affected sample accounts (Demo)',
            },
          ].map((step) => {
            const checked = Boolean(demoActionsDone[step.id]);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleToggleDemoAction(step.id)}
                className={cn(
                  'w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer',
                  checked
                    ? 'bg-success-50/60 border-emerald-200 text-ink-primary'
                    : 'bg-surface-card border-border-subtle text-ink-secondary hover:border-brand-300'
                )}
              >
                <span className="font-medium">{step.label}</span>
                <Badge variant={checked ? 'success' : 'neutral'}>
                  {checked ? 'Done' : 'Pending'}
                </Badge>
              </button>
            );
          })}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={Download}
              onClick={() => exportTransactionsReportCsv('Failed')}
            >
              Export Failed Audit CSV
            </Button>
            <Button
              size="sm"
              variant={stageCompleted ? 'secondary' : 'primary'}
              leftIcon={CheckCircle2}
              onClick={() => setStageCompleted(true)}
            >
              {stageCompleted ? 'Investigation Marked Complete' : 'Mark Investigation Complete'}
            </Button>
          </div>
        </div>
      )}
        </motion.div>
      </AnimatePresence>

      {/* Stage Navigation Footer */}
      <div className="mt-4 pt-3.5 border-t border-border-subtle flex items-center justify-between gap-2">
        <Button
          size="sm"
          variant="ghost"
          leftIcon={ArrowLeft}
          disabled={stageIndex <= 0}
          onClick={() => setStage(INVESTIGATION_STAGES[stageIndex - 1].id)}
        >
          Previous Stage
        </Button>

        <span className="text-[11px] text-ink-muted">
          Stage {stageIndex + 1} of {INVESTIGATION_STAGES.length}
        </span>

        <Button
          size="sm"
          variant="primary"
          rightIcon={ArrowRight}
          disabled={stageIndex >= INVESTIGATION_STAGES.length - 1}
          onClick={() => setStage(INVESTIGATION_STAGES[stageIndex + 1].id)}
        >
          Next Stage
        </Button>
      </div>

      <Modal
        isOpen={Boolean(activeTxn)}
        onClose={() => setActiveTxn(null)}
        title={activeTxn ? `Failure Diagnostic: ${activeTxn.id}` : ''}
        description={activeTxn ? `${activeTxn.customer} (${activeTxn.contact})` : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setActiveTxn(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              rightIcon={ArrowRight}
              onClick={() => {
                setActiveTxn(null);
                setStage('root-cause');
              }}
            >
              Inspect Root Cause
            </Button>
          </>
        }
      >
        {activeTxn && (
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between py-1.5 border-b border-border-subtle">
              <dt className="text-ink-muted">Amount</dt>
              <dd className="font-mono font-semibold text-ink-primary">
                {formatINR(activeTxn.amount)}
              </dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-border-subtle">
              <dt className="text-ink-muted">Payment Method / Gateway</dt>
              <dd className="text-ink-primary font-medium">
                {activeTxn.paymentMethod} • {activeTxn.gateway || 'Gateway'}
              </dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-border-subtle">
              <dt className="text-ink-muted">Timestamp</dt>
              <dd className="font-mono text-ink-primary">{activeTxn.date}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-ink-muted">Failure Reason</dt>
              <dd className="text-danger-700 font-semibold">
                {activeTxn.failureReason || 'Gateway timeout'}
              </dd>
            </div>
          </dl>
        )}
      </Modal>
    </Card>
  );
}
