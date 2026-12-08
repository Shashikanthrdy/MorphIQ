import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Gauge, Wrench, Zap } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { TRANSACTIONS_DATA } from '../../data/transactions';
import { CUSTOMERS_DIRECTORY } from '../../data/customers';
import { formatINR } from '../../utils/formatters';
import { Badge, Button, Card, CardHeader, CardTitle, CardDescription } from '../common';
import { cn } from '../../utils/cn';

export function BottleneckOptimizerWidget() {
  const { applyIntent, setActiveNav } = useApp();
  const [appliedPlays, setAppliedPlays] = useState({});

  const bottlenecks = useMemo(() => {
    const failedTxns = TRANSACTIONS_DATA.filter((t) => t.status === 'Failed');
    const timeoutAmount = failedTxns
      .filter((t) => (t.failureReason || '').toLowerCase().includes('timeout'))
      .reduce((sum, t) => sum + t.amount, 0);
    const threeDsAmount = failedTxns
      .filter((t) => (t.failureReason || '').toLowerCase().includes('3ds'))
      .reduce((sum, t) => sum + t.amount, 0);
    const pendingTxns = TRANSACTIONS_DATA.filter((t) => t.status === 'Pending');
    const pendingAmount = pendingTxns.reduce((sum, t) => sum + t.amount, 0);
    const atRiskAccounts = CUSTOMERS_DIRECTORY.filter(
      (c) => c.status === 'At Risk' || c.status === 'Watchlist'
    );
    const atRiskMrr = atRiskAccounts.reduce((sum, c) => sum + c.mrr, 0);

    return [
      {
        id: 'gateway-timeout',
        rank: '#1',
        title: 'Issuer Gateway Timeouts (HDFC CyberSource)',
        impactAmount: timeoutAmount || 96400,
        severity: 'Critical',
        variant: 'danger',
        evidence: '412 ms P95 gateway latency causing high-ticket card settlements to time out.',
        recommendation: 'Route retries >280ms to backup acquirer rail (PayU/Razorpay failover).',
        estimatedLift: '+1.8% settlement rate',
        actionLabel: 'Investigate Failures',
        onInspect: () => applyIntent("Investigate today's failed transactions."),
      },
      {
        id: '3ds-friction',
        rank: '#2',
        title: '3DS Authentication Drop-offs (ICICI PaySeal)',
        impactAmount: threeDsAmount || 74900,
        severity: 'High',
        variant: 'warning',
        evidence: 'Debit card challenges failing before OTP handoff during peak business hours.',
        recommendation: 'Promote 1-tap UPI Autopay fallback on high-friction debit BIN ranges.',
        estimatedLift: '+₹74.9k recoverable',
        actionLabel: 'Search Card Txns',
        onInspect: () => applyIntent('Search transactions for NexaPay'),
      },
      {
        id: 'pending-settlement',
        rank: '#3',
        title: 'Pending UPI Queue Latency',
        impactAmount: pendingAmount,
        severity: 'Moderate',
        variant: 'brand',
        evidence: `${pendingTxns.length} sample UPI transactions awaiting asynchronous callback confirmation.`,
        recommendation: 'Shorten webhook polling interval from 60s to 15s for NPCI UPI Switch.',
        estimatedLift: '-42% pending tail time',
        actionLabel: 'Monitor Alerts',
        onInspect: () => applyIntent('Monitor critical payment failures.'),
      },
      {
        id: 'churn-risk',
        rank: '#4',
        title: 'At-Risk Mid-Market Accounts',
        impactAmount: atRiskMrr,
        severity: 'Retention Risk',
        variant: 'warning',
        evidence: `${atRiskAccounts.length} accounts showing -9% to -18% engagement decline alongside billing friction.`,
        recommendation: 'Trigger proactive TAM outreach and payment method update links.',
        estimatedLift: `${formatINR(atRiskMrr)} MRR protected`,
        actionLabel: 'Inspect Accounts',
        onInspect: () => setActiveNav('customers'),
      },
    ];
  }, [applyIntent, setActiveNav]);

  const appliedCount = Object.values(appliedPlays).filter(Boolean).length;

  return (
    <Card className="border-brand-200 bg-surface-card">
      <CardHeader className="flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex items-start gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600 shrink-0">
            <Wrench className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">Operational Bottleneck Ranking</CardTitle>
              <Badge variant="brand" dot>
                {bottlenecks.length} bottlenecks ranked
              </Badge>
              {appliedCount > 0 && (
                <Badge variant="success">{appliedCount} simulated locally</Badge>
              )}
            </div>
            <CardDescription>
              Prioritized by revenue at risk across sample gateways, checkout friction, and retention health.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {bottlenecks.map((item) => {
          const isApplied = Boolean(appliedPlays[item.id]);
          return (
            <div
              key={item.id}
              className={cn(
                'p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between gap-3',
                isApplied
                  ? 'bg-success-50/45 border-emerald-200'
                  : 'bg-surface-canvas/70 border-border-subtle hover:border-brand-300 hover:bg-surface-card hover:shadow-card'
              )}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-navy-900 text-white">
                      {item.rank}
                    </span>
                    <span className="text-sm font-semibold text-ink-primary truncate">
                      {item.title}
                    </span>
                  </div>
                  <Badge variant={isApplied ? 'success' : item.variant}>
                    {isApplied ? 'Mitigation Queued' : item.severity}
                  </Badge>
                </div>

                <p className="text-xs text-ink-secondary leading-relaxed">{item.evidence}</p>

                <div className="p-2.5 rounded-lg bg-surface-card border border-border-subtle text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-0.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-brand-700">
                      <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Recommended Mitigation
                    </span>
                    <Badge variant="neutral" size="sm">
                      Estimated Impact: {item.estimatedLift}
                    </Badge>
                  </div>
                  <p className="text-ink-secondary">{item.recommendation}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle">
                <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <Gauge className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
                  <span>
                    Impact:{' '}
                    <strong className="font-mono text-ink-primary">
                      {formatINR(item.impactAmount)}
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    rightIcon={ArrowRight}
                    onClick={item.onInspect}
                  >
                    {item.actionLabel}
                  </Button>
                  <Button
                    size="sm"
                    variant={isApplied ? 'secondary' : 'primary'}
                    leftIcon={isApplied ? CheckCircle2 : undefined}
                    onClick={() =>
                      setAppliedPlays((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                  >
                    {isApplied ? 'Playbook Active (Demo)' : 'Simulate Fix'}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
