import { TRANSACTIONS_DATA, TRANSACTION_SUMMARY_BY_TIMEFRAME } from '../data/transactions';
import { REVENUE_SERIES_BY_TIMEFRAME, REVENUE_BY_CHANNEL } from '../data/revenue';
import { CUSTOMER_ACTIVITY_SUMMARY, CUSTOMERS_DIRECTORY } from '../data/customers';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsvFile(filename, headers, rows) {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const csvContent = csvLines.join('\n');

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return csvContent;
  }

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return csvContent;
}

export function exportRevenueReportCsv(timeframe = '30d') {
  const series = REVENUE_SERIES_BY_TIMEFRAME[timeframe] || REVENUE_SERIES_BY_TIMEFRAME['30d'];
  const headers = ['Period', 'Current Revenue (INR)', 'Previous Revenue (INR)', 'Variance (INR)'];
  const rows = series.map((pt) => [
    pt.label,
    pt.current,
    pt.previous,
    pt.current - pt.previous,
  ]);
  REVENUE_BY_CHANNEL.forEach((ch) => {
    rows.push([`Channel: ${ch.channel}`, ch.amount, '-', `${ch.share}%`]);
  });
  return downloadCsvFile(`morphiq-revenue-report-${timeframe}.csv`, headers, rows);
}

export function exportTransactionsReportCsv(statusFilter = 'All') {
  const rowsData =
    statusFilter === 'All'
      ? TRANSACTIONS_DATA
      : TRANSACTIONS_DATA.filter((t) => t.status === statusFilter);
  const headers = ['Transaction ID', 'Customer', 'Contact', 'Date', 'Amount (INR)', 'Payment Method', 'Status', 'Notes'];
  const rows = rowsData.map((t) => [
    t.id,
    t.customer,
    t.contact,
    t.date,
    t.amount,
    t.paymentMethod,
    t.status,
    t.failureReason || '',
  ]);
  return downloadCsvFile(`morphiq-transactions-${statusFilter.toLowerCase()}.csv`, headers, rows);
}

export function exportPerformanceReportCsv(timeframe = '30d') {
  const summary =
    TRANSACTION_SUMMARY_BY_TIMEFRAME[timeframe] || TRANSACTION_SUMMARY_BY_TIMEFRAME['30d'];
  const headers = ['Metric', 'Value'];
  const rows = [
    ['Timeframe', timeframe],
    ['Total Revenue (INR)', summary.totalRevenue],
    ['Revenue Growth (%)', `${summary.revenueGrowth}%`],
    ['Total Transactions', summary.totalTransactions],
    ['Successful Transactions', summary.successfulTransactions],
    ['Failed Transactions', summary.failedTransactions],
    ['Success Rate (%)', `${summary.successRate}%`],
    ['Average Transaction Value (INR)', summary.avgTransactionValue],
    ['Active Customers', CUSTOMER_ACTIVITY_SUMMARY.activeCustomers],
    ['Customer Retention Rate (%)', `${CUSTOMER_ACTIVITY_SUMMARY.retentionRate}%`],
  ];
  CUSTOMERS_DIRECTORY.forEach((c) => {
    rows.push([`Account: ${c.name} (${c.segment})`, `${c.status} - Score ${c.engagementScore}`]);
  });
  return downloadCsvFile(`morphiq-performance-report-${timeframe}.csv`, headers, rows);
}

export function exportCustomerRetentionReportCsv() {
  const headers = ['Metric', 'Value'];
  const rows = [
    ['Active Customers', CUSTOMER_ACTIVITY_SUMMARY.activeCustomers],
    ['New Customers', CUSTOMER_ACTIVITY_SUMMARY.newCustomers],
    ['Returning Customers', CUSTOMER_ACTIVITY_SUMMARY.returningCustomers],
    ['Customer Retention Rate (%)', `${CUSTOMER_ACTIVITY_SUMMARY.retentionRate}%`],
    ['Account Health Detail', ''],
  ];

  CUSTOMERS_DIRECTORY.forEach((customer) => {
    rows.push([
      `Account: ${customer.name} (${customer.segment})`,
      `${customer.status}; engagement ${customer.engagementScore}/100 (${customer.trend}); MRR INR ${customer.mrr}`,
    ]);
  });

  return downloadCsvFile('morphiq-customer-retention-report.csv', headers, rows);
}
