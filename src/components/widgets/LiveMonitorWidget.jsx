import { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  Pause,
  Play,
  RefreshCw,
  ShieldAlert,
  Wifi,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../../hooks/useApp';
import { TRANSACTIONS_DATA } from '../../data/transactions';
import { formatINR } from '../../utils/formatters';
import { Badge, Button, Card, CardHeader, CardTitle, CardDescription } from '../common';
import { cn } from '../../utils/cn';

const BASE_GATEWAYS = [
  { id: 'hdfc', name: 'HDFC CyberSource', rail: 'Credit Card', latencyMs: 412, uptime: '97.80%', status: 'Degraded', priority: 1 },
  { id: 'icici', name: 'ICICI PaySeal', rail: 'Debit Card', latencyMs: 365, uptime: '98.40%', status: 'Watch', priority: 2 },
  { id: 'npci', name: 'NPCI UPI Switch', rail: 'UPI', latencyMs: 118, uptime: '99.96%', status: 'Healthy', priority: 3 },
  { id: 'axis', name: 'Axis Corporate', rail: 'Net Banking', latencyMs: 146, uptime: '99.92%', status: 'Healthy', priority: 4 },
  { id: 'rbi', name: 'RBI NEFT Direct', rail: 'NEFT', latencyMs: 94, uptime: '99.99%', status: 'Healthy', priority: 5 },
];

const ANOMALY_TREND_SERIES = [
  { time: '06:00', latency: 145, failureRate: 2.1 },
  { time: '08:00', latency: 172, failureRate: 2.4 },
  { time: '10:00', latency: 294, failureRate: 4.8 },
  { time: '12:00', latency: 412, failureRate: 6.2 },
  { time: '14:00', latency: 368, failureRate: 5.1 },
  { time: 'Now', latency: 389, failureRate: 5.4 },
];

function MonitorTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-border-subtle rounded-xl shadow-popover px-3 py-2 text-xs">
      <div className="font-semibold text-ink-primary mb-1">{label} (Sample Window)</div>
      <div className="text-ink-secondary tabular-nums">
        Gateway P95: <strong className="text-navy-900">{payload[0]?.value} ms</strong>
      </div>
      <div className="text-danger-700 tabular-nums">
        Failure Rate: <strong>{payload[1]?.value ?? payload[0]?.payload?.failureRate}%</strong>
      </div>
    </div>
  );
}

export function LiveMonitorWidget({ urgentMode = false }) {
  const { applyIntent, notifications, markNotificationRead, setActiveNav } = useApp();
  const [streaming, setStreaming] = useState(true);
  const [tickCount, setTickCount] = useState(0);
  const [acknowledged, setAcknowledged] = useState({});

  useEffect(() => {
    if (!streaming) return undefined;
    const timer = window.setInterval(() => {
      setTickCount((prev) => prev + 1);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [streaming]);

  const gateways = useMemo(() => {
    const jitter = [-12, 18, -8, 24, -5];
    return [...BASE_GATEWAYS]
      .sort((a, b) => a.priority - b.priority)
      .map((gw, idx) => {
        const offset = jitter[(idx + tickCount) % jitter.length];
        return {
          ...gw,
          latencyMs: Math.max(60, gw.latencyMs + offset),
        };
      });
  }, [tickCount]);

  const trendSeries = useMemo(() => {
    const delta = (tickCount % 3) * 11 - 10;
    return ANOMALY_TREND_SERIES.map((pt, idx) =>
      idx === ANOMALY_TREND_SERIES.length - 1
        ? { ...pt, latency: Math.max(180, pt.latency + delta) }
        : pt
    );
  }, [tickCount]);

  const criticalFailures = useMemo(
    () => TRANSACTIONS_DATA.filter((t) => t.status === 'Failed'),
    []
  );

  const criticalAlerts = useMemo(
    () => notifications.filter((n) => n.variant === 'danger' || !n.read),
    [notifications]
  );

  return (
    <Card
      className={cn(
        'border-border-subtle bg-surface-card',
        urgentMode && 'border-l-4 border-l-danger-600'
      )}
    >
      <CardHeader className="flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex items-start gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-danger-50 border border-[#f2c1be] flex items-center justify-center text-danger-600 shrink-0">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">Live Failure &amp; Gateway Telemetry</CardTitle>
              <Badge variant={streaming ? 'danger' : 'neutral'} dot>
                {streaming ? 'Simulated Stream Active' : 'Stream Paused'}
              </Badge>
              <Badge variant="neutral">Tick #{tickCount + 1}</Badge>
            </div>
            <CardDescription>
              Priority-sorted gateway health, anomaly trend monitoring, and active failure signals (sample data).
            </CardDescription>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="secondary"
            leftIcon={streaming ? Pause : Play}
            onClick={() => setStreaming((prev) => !prev)}
          >
            {streaming ? 'Pause Stream' : 'Resume Stream'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            leftIcon={RefreshCw}
            onClick={() => setTickCount((prev) => prev + 1)}
          >
            Sample Tick
          </Button>
        </div>
      </CardHeader>

      {/* Priority-Sorted Gateway Health Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {gateways.map((gw) => {
          const badgeVariant =
            gw.status === 'Degraded'
              ? 'danger'
              : gw.status === 'Watch'
                ? 'warning'
                : 'success';
          return (
            <div
              key={gw.id}
              className={cn(
                'p-3 rounded-xl border transition-all duration-150 hover:shadow-card',
                gw.status === 'Degraded'
                  ? 'bg-danger-50/40 border-[#f2c1be]'
                  : gw.status === 'Watch'
                    ? 'bg-warning-50/40 border-[#f2dca0]'
                    : 'bg-surface-canvas border-border-subtle hover:border-brand-300'
              )}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[11px] font-semibold text-ink-primary truncate">
                  {gw.name}
                </span>
                <Wifi className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden="true" />
              </div>
              <div className="text-[11px] text-ink-muted mt-0.5">{gw.rail}</div>
              <div className="mt-2.5 flex items-baseline justify-between">
                <span className="font-mono text-sm font-bold text-navy-900 tabular-nums">
                  {gw.latencyMs} ms
                </span>
                <span className="text-[11px] text-ink-secondary tabular-nums">{gw.uptime}</span>
              </div>
              <div className="mt-2">
                <Badge variant={badgeVariant} size="sm" dot>
                  {gw.status}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>

      {/* Anomaly Trend Chart */}
      <div className="mb-5 p-3.5 rounded-xl bg-surface-canvas border border-border-subtle">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="text-xs font-semibold text-ink-primary">
            Anomaly Trend — P95 Gateway Latency Spike (10:00–Now)
          </div>
          <Badge variant="danger" size="sm">Anomaly Detected: +184% vs 06:00 baseline</Badge>
        </div>
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendSeries} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="monitorAnomalyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C2413B" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#C2413B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<MonitorTooltip />} />
              <Area
                type="monotone"
                dataKey="latency"
                stroke="#C2413B"
                strokeWidth={2}
                fill="url(#monitorAnomalyGrad)"
                animationDuration={200}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Critical Failure Anomalies */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
            <ShieldAlert className="h-4 w-4 text-danger-600" aria-hidden="true" />
            <span>Priority Failure Queue ({criticalFailures.length} failed sample txns)</span>
          </div>
          <Button
            size="sm"
            variant="primary"
            rightIcon={ArrowRight}
            onClick={() => applyIntent("Investigate today's failed transactions.")}
          >
            Deep-Dive Investigation
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {criticalFailures.slice(0, 4).map((txn) => {
            const isAck = Boolean(acknowledged[txn.id]);
            return (
              <div
                key={txn.id}
                className={cn(
                  'p-3 rounded-xl border flex items-center justify-between gap-3 transition-all duration-150',
                  isAck
                    ? 'bg-surface-canvas border-border-subtle opacity-75'
                    : 'bg-surface-card border-[#f2c1be] hover:bg-danger-50/40'
                )}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <AlertOctagon className="h-3.5 w-3.5 text-danger-600 shrink-0" aria-hidden="true" />
                    <span className="font-mono text-xs font-semibold text-ink-primary">
                      {txn.id}
                    </span>
                    <span className="text-xs text-ink-secondary truncate">{txn.customer}</span>
                  </div>
                  <div className="text-[11px] text-danger-700 mt-1">
                    {txn.failureReason} • {txn.gateway} • {formatINR(txn.amount)}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={isAck ? 'ghost' : 'secondary'}
                  onClick={() => {
                    setAcknowledged((prev) => ({ ...prev, [txn.id]: !prev[txn.id] }));
                    if (criticalAlerts[0]) markNotificationRead(criticalAlerts[0].id);
                  }}
                >
                  {isAck ? 'Acked' : 'Acknowledge'}
                </Button>
              </div>
            );
          })}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
          <span>
            Simulated telemetry stream on sample operational records.
          </span>
          <button
            type="button"
            onClick={() => setActiveNav('transactions')}
            className="font-medium text-brand-700 hover:underline cursor-pointer"
          >
            Open Full Transactions Ledger →
          </button>
        </div>
      </div>
    </Card>
  );
}
