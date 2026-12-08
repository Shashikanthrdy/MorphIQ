import { useState } from 'react';
import { Calendar, CheckCircle2, Download, Eye, FileSpreadsheet, Printer } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { TRANSACTION_SUMMARY_BY_TIMEFRAME } from '../../data/transactions';
import { CUSTOMER_ACTIVITY_SUMMARY } from '../../data/customers';
import { TIMEFRAME_OPTIONS } from '../../data/workspacePresets';
import { formatINR, formatNumber } from '../../utils/formatters';
import {
  exportCustomerRetentionReportCsv,
  exportPerformanceReportCsv,
  exportRevenueReportCsv,
  exportTransactionsReportCsv,
} from '../../utils/exportCsv';
import { Badge, Button, Card, CardHeader, CardTitle, CardDescription, Dropdown } from '../common';

const REPORT_EXPORTS = [
  {
    id: 'performance',
    title: 'Executive Performance CSV',
    description: 'KPIs, success rate, customer retention, and account health.',
    run: (tf) => exportPerformanceReportCsv(tf),
  },
  {
    id: 'revenue',
    title: 'Revenue Summary CSV',
    description: 'Period-over-period revenue series and payment rail breakdown.',
    run: (tf) => exportRevenueReportCsv(tf),
  },
  {
    id: 'transactions',
    title: 'Transactions Ledger CSV',
    description: 'Complete transaction records with status and failure reasons.',
    run: () => exportTransactionsReportCsv('All'),
  },
  {
    id: 'retention',
    title: 'Customer Retention CSV',
    description: 'Cohort retention score, engagement trend, and watchlist accounts.',
    run: () => exportCustomerRetentionReportCsv(),
  },
];

export function ReportGeneratorWidget() {
  const { preferences, updatePreference } = useApp();
  const timeframe = preferences.defaultTimeframe || '30d';
  const [exportedId, setExportedId] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [sections, setSections] = useState({
    revenue: true,
    transactions: true,
    retention: true,
  });

  const summary =
    TRANSACTION_SUMMARY_BY_TIMEFRAME[timeframe] || TRANSACTION_SUMMARY_BY_TIMEFRAME['30d'];

  const handleExport = (item) => {
    item.run(timeframe);
    setExportedId(item.id);
    window.setTimeout(() => setExportedId(null), 2000);
  };

  const toggleSection = (key) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <Card className="border-brand-200 bg-surface-card">
      <CardHeader className="flex-col lg:flex-row lg:items-center gap-3 mb-3">
        <div className="flex items-start gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 shrink-0">
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">Interactive Report Builder &amp; Export Studio</CardTitle>
              <Badge variant="brand">CSV &amp; Print Ready ({timeframe.toUpperCase()})</Badge>
            </div>
            <CardDescription>
              Filter date windows, select report sections, preview computed metrics, and export datasets.
            </CardDescription>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Dropdown
            options={TIMEFRAME_OPTIONS}
            value={timeframe}
            onChange={(val) => updatePreference('defaultTimeframe', val)}
            icon={Calendar}
            align="right"
          />
          <Button
            size="sm"
            variant="secondary"
            leftIcon={Eye}
            onClick={() => setPreviewOpen((prev) => !prev)}
          >
            {previewOpen ? 'Hide Preview' : 'Show Preview'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            leftIcon={Printer}
            onClick={() => window.print()}
          >
            Print / PDF
          </Button>
        </div>
      </CardHeader>

      {/* Builder Controls */}
      <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
        <span className="font-medium text-ink-muted">Report Sections:</span>
        {[
          { key: 'revenue', label: 'Revenue & Growth' },
          { key: 'transactions', label: 'Settlement & Failures' },
          { key: 'retention', label: 'Customer Retention' },
        ].map((sec) => (
          <label key={sec.key} className="inline-flex items-center gap-1.5 cursor-pointer select-none text-ink-secondary hover:text-ink-primary">
            <input
              type="checkbox"
              checked={sections[sec.key]}
              onChange={() => toggleSection(sec.key)}
              className="rounded border-border-default text-brand-600 focus:ring-brand-500"
            />
            <span>{sec.label}</span>
          </label>
        ))}
      </div>

      {previewOpen && (
        <div className="mb-4 p-3.5 rounded-xl bg-surface-canvas border border-border-subtle grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {sections.revenue && (
            <div>
              <div className="text-ink-muted">Total Revenue ({timeframe})</div>
              <div className="font-mono font-bold text-navy-900 mt-0.5">{formatINR(summary.totalRevenue)}</div>
              <div className="text-[11px] text-success-700">+{summary.revenueGrowth}% growth</div>
            </div>
          )}
          {sections.transactions && (
            <>
              <div>
                <div className="text-ink-muted">Transactions ({timeframe})</div>
                <div className="font-mono font-bold text-navy-900 mt-0.5">{formatNumber(summary.totalTransactions)}</div>
                <div className="text-[11px] text-ink-secondary">{summary.successRate}% success rate</div>
              </div>
              <div>
                <div className="text-ink-muted">Failed Payments</div>
                <div className="font-mono font-bold text-danger-700 mt-0.5">{formatNumber(summary.failedTransactions)}</div>
                <div className="text-[11px] text-ink-muted">{summary.failedGrowth}% vs prior</div>
              </div>
            </>
          )}
          {sections.retention && (
            <div>
              <div className="text-ink-muted">Customer Retention</div>
              <div className="font-mono font-bold text-navy-900 mt-0.5">{CUSTOMER_ACTIVITY_SUMMARY.retentionRate}%</div>
              <div className="text-[11px] text-ink-secondary">{formatNumber(CUSTOMER_ACTIVITY_SUMMARY.activeCustomers)} active</div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {REPORT_EXPORTS.map((item) => {
          const isDone = exportedId === item.id;
          return (
            <div
              key={item.id}
              className="p-3.5 rounded-xl bg-surface-card border border-border-subtle hover:border-brand-400 hover:bg-brand-50/25 hover:-translate-y-0.5 hover:shadow-card transition-all duration-200 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-xs font-semibold text-ink-primary">{item.title}</div>
                <p className="text-[11px] text-ink-muted mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <Button
                size="sm"
                variant={isDone ? 'secondary' : 'primary'}
                leftIcon={isDone ? CheckCircle2 : Download}
                onClick={() => handleExport(item)}
              >
                {isDone ? 'Downloaded' : 'Export CSV'}
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
