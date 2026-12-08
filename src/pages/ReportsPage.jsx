import { useState } from 'react';
import { FileBarChart2, Download, Eye, CheckCircle2 } from 'lucide-react';
import { ActiveObjectiveBanner } from '../components/intent/ActiveObjectiveBanner';
import { ReportGeneratorWidget } from '../components/widgets/ReportGeneratorWidget';
import { Badge, Button, Card, CardHeader, CardTitle, CardDescription, Modal } from '../components/common';
import {
  exportCustomerRetentionReportCsv,
  exportPerformanceReportCsv,
  exportTransactionsReportCsv,
} from '../utils/exportCsv';

const REPORTS = [
  {
    id: 'rep-dec-exec',
    title: 'Monthly Executive Performance Report',
    period: 'December 2026',
    format: 'CSV',
    exportCsv: () => exportPerformanceReportCsv('30d'),
    status: 'Ready',
    summary:
      'Covers ₹24,85,600 total revenue (+12.8% MoM), 18,643 transactions, 96.0% success rate, and account performance.',
    rows: [
      { metric: 'Total Revenue (30d)', value: '₹24,85,600 (+12.8%)' },
      { metric: 'Total Transactions', value: '18,643 (96.0% settled)' },
      { metric: 'Customer Retention', value: '94.2% (4,820 active)' },
    ],
  },
  {
    id: 'rep-txn-audit',
    title: 'Failed Transaction & Gateway Audit',
    period: 'Last 30 Days',
    format: 'CSV',
    exportCsv: () => exportTransactionsReportCsv('Failed'),
    status: 'Ready',
    summary:
      'Detailed breakdown of failed sample settlements by card issuer, UPI handle, and gateway timeout codes.',
    rows: [
      { metric: 'TXN-94825 (Vertex Logistics)', value: '₹96,400 • Issuer gateway timeout' },
      { metric: 'TXN-94824 (NexaPay Retail)', value: '₹74,900 • 3DS authentication declined' },
      { metric: 'TXN-94820 (Groww Investments)', value: '₹1,12,000 • Insufficient card limit' },
    ],
  },
  {
    id: 'rep-cohort-ndr',
    title: 'Customer Retention & Cohort Digest',
    period: 'Q4 2026',
    format: 'CSV',
    exportCsv: () => exportCustomerRetentionReportCsv(),
    status: 'Ready',
    summary:
      'Tracks active and returning accounts, retention, engagement scores, and watchlist status.',
    rows: [
      { metric: 'Active / Returning Cohort', value: '4,820 active (86.7% returning)' },
      { metric: 'Top Enterprise Health', value: 'Zerodha Broking (98/100), FinCore (96/100)' },
      { metric: 'Watchlist & At-Risk', value: 'Groww Investments (-18%), Vertex (-14%)' },
    ],
  },
];

export function ReportsPage() {
  const [previewReport, setPreviewReport] = useState(null);
  const [downloadedId, setDownloadedId] = useState(null);

  const handleDownload = (report) => {
    report.exportCsv();
    setDownloadedId(report.id);
    window.setTimeout(() => setDownloadedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <ActiveObjectiveBanner />
      <ReportGeneratorWidget />
      <div>
        <h2 className="text-xl font-semibold text-ink-primary tracking-tight">
          Generated Reports
        </h2>
        <p className="text-sm text-ink-muted mt-1">
          Ready-to-download business summaries and operational audit exports.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {REPORTS.map((rep) => (
          <Card key={rep.id} interactive className="group flex flex-col justify-between">
            <div>
              <CardHeader className="mb-3">
                <div className="h-9 w-9 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600 group-hover:bg-brand-600 group-hover:text-white group-hover:border-brand-600 transition-colors duration-200">
                  <FileBarChart2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <Badge variant="success" dot>
                  {rep.status}
                </Badge>
              </CardHeader>
              <CardTitle className="text-base">{rep.title}</CardTitle>
              <CardDescription className="mt-1">
                {rep.period} • {rep.format}
              </CardDescription>
              <p className="text-xs text-ink-secondary mt-3 leading-relaxed">{rep.summary}</p>
            </div>

            <div className="mt-5 pt-3.5 border-t border-border-subtle flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                leftIcon={Eye}
                onClick={() => setPreviewReport(rep)}
                className="flex-1"
              >
                Preview
              </Button>
              <Button
                size="sm"
                variant="primary"
                leftIcon={downloadedId === rep.id ? CheckCircle2 : Download}
                onClick={() => handleDownload(rep)}
                className="flex-1"
              >
                {downloadedId === rep.id ? 'Downloaded' : 'Export CSV'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={Boolean(previewReport)}
        onClose={() => setPreviewReport(null)}
        title={previewReport?.title}
        description={previewReport ? `${previewReport.period} • ${previewReport.format}` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setPreviewReport(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              leftIcon={Download}
              onClick={() => {
                if (previewReport) handleDownload(previewReport);
                setPreviewReport(null);
              }}
            >
              Download Report
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-ink-secondary leading-relaxed">{previewReport?.summary}</p>
          {previewReport?.rows?.length > 0 && (
            <dl className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface-canvas/70 text-xs">
              {previewReport.rows.map((row) => (
                <div key={row.metric} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <dt className="font-medium text-ink-primary">{row.metric}</dt>
                  <dd className="font-mono text-ink-secondary">{row.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </Modal>
    </div>
  );
}
