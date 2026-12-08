import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  const { analyzeIntent } = await vite.ssrLoadModule('/src/engine/intentEngine.js');
  const { transformUI, createDefaultWorkspaceConfig } = await vite.ssrLoadModule(
    '/src/engine/uiTransformationEngine.js'
  );
  const {
    exportCustomerRetentionReportCsv,
    exportRevenueReportCsv,
    exportTransactionsReportCsv,
    exportPerformanceReportCsv,
  } = await vite.ssrLoadModule('/src/utils/exportCsv.js');
  const { matchesTransactionPeriod, TRANSACTIONS_DATA, getTransactionDistribution } =
    await vite.ssrLoadModule('/src/data/transactions.js');
  const { getCalendarMonthComparison } = await vite.ssrLoadModule('/src/data/revenue.js');

  // TEST 1: Transaction Investigation
  {
    const intent = analyzeIntent("Investigate today's failed transactions.");
    const payload = { ...intent, confirmed: intent.confidence >= 0.8 };
    const transformed = transformUI(payload);

    assert.ok(transformed, 'Expected transformation for Transaction Investigation');
    assert.equal(transformed.isAdapted, true);
    assert.equal(transformed.intentId, 'TRANSACTION_INVESTIGATION');
    assert.equal(transformed.pageTitle, 'Transaction Investigation');
    assert.equal(transformed.visibleWidgetIds[0], 'failed-transactions');
    assert.ok(transformed.visibleWidgetIds.includes('transaction-distribution'));
    assert.ok(transformed.visibleWidgetIds.includes('recent-transactions'));
    const transactionWidgets = transformed.layout.flatMap((row) => row.items);
    assert.equal(
      transactionWidgets.find((item) => item.widgetId === 'failed-transactions')?.props
        ?.initialPeriodFilter,
      'today'
    );
    assert.equal(
      transactionWidgets.find((item) => item.widgetId === 'recent-transactions')?.props
        ?.initialPeriodFilter,
      'today'
    );
    assert.equal(
      transactionWidgets.find((item) => item.widgetId === 'recent-transactions')?.props
        ?.initialStatusFilter,
      'Failed'
    );
    const failedToday = TRANSACTIONS_DATA.filter(
      (transaction) =>
        transaction.status === 'Failed' &&
        matchesTransactionPeriod(transaction, 'today')
    );
    assert.deepEqual(failedToday.map((transaction) => transaction.id), ['TXN-94825', 'TXN-94824']);
    const failedYesterday = TRANSACTIONS_DATA.filter(
      (transaction) =>
        transaction.status === 'Failed' &&
        matchesTransactionPeriod(transaction, 'yesterday')
    );
    assert.deepEqual(failedYesterday.map((transaction) => transaction.id), ['TXN-94820']);
    assert.deepEqual(transformed.recommendedNavigation, [
      'overview',
      'transactions',
      'performance',
    ]);
    assert.ok(transformed.adaptationChanges.length > 0);

    const urgentIntent = analyzeIntent('Urgently investigate failed payments today.');
    const urgentWorkspace = transformUI({ ...urgentIntent, confirmed: true });
    assert.equal(urgentWorkspace.urgency, 'urgent');
    assert.equal(urgentWorkspace.layout[0].items[0].spanClass, 'col-span-12');
    assert.ok(urgentWorkspace.adaptationChanges.some((change) => change.includes('Urgent request')));
  }

  // TEST 2: Revenue Comparison (Compare Mode)
  {
    const intent = analyzeIntent("Compare this month's performance with last month.");
    const payload = { ...intent, confirmed: intent.confidence >= 0.8 };
    const transformed = transformUI(payload);

    assert.ok(transformed, 'Expected transformation for Compare Mode');
    assert.equal(transformed.intentId, 'REVENUE_COMPARISON');
    assert.equal(transformed.pageTitle, 'Month-over-Month Performance Comparison');
    assert.deepEqual(transformed.visibleWidgetIds, ['period-comparison', 'revenue-analytics']);
    assert.deepEqual(payload.recommendedWidgets, ['period-comparison', 'revenue-analytics']);
    assert.ok(
      transformed.adaptationChanges.some((change) => change.includes('Side-by-Side Period Comparison')),
      'Comparison workspace should describe side-by-side layout'
    );
  }

  // TEST 3: Customer Analysis
  {
    const intent = analyzeIntent('Find inactive customers.');
    const payload = { ...intent, confirmed: intent.confidence >= 0.8 };
    const transformed = transformUI(payload);

    assert.ok(transformed, 'Expected transformation for Customer Analysis');
    assert.equal(transformed.intentId, 'CUSTOMER_ANALYSIS');
    assert.equal(transformed.pageTitle, 'Customer Intelligence');
    assert.equal(transformed.visibleWidgetIds[0], 'customer-activity');
    assert.ok(transformed.recommendedNavigation.includes('customers'));
  }

  // TEST 4: Report Generation + CSV Export
  {
    const intent = analyzeIntent('Generate a monthly performance report.');
    const payload = { ...intent, confirmed: intent.confidence >= 0.8 };
    const transformed = transformUI(payload);

    assert.ok(transformed, 'Expected transformation for Report Generation');
    assert.equal(transformed.intentId, 'REPORT_GENERATION');
    assert.equal(transformed.pageTitle, 'Report Workspace');
    assert.equal(transformed.visibleWidgetIds[0], 'report-generator');

    const revCsv = exportRevenueReportCsv('30d');
    const txnCsv = exportTransactionsReportCsv('All');
    const perfCsv = exportPerformanceReportCsv('30d');
    assert.ok(revCsv.includes('Current Revenue (INR)'));
    assert.ok(txnCsv.includes('TXN-94821'));
    assert.ok(perfCsv.includes('Success Rate (%)'));
    const customerCsv = exportCustomerRetentionReportCsv();
    assert.ok(customerCsv.includes('Customer Retention Rate (%)'));
  }

  // TEST 5: Ambiguous Query -> No Transformation
  {
    const intent = analyzeIntent('Show me the numbers.');
    assert.equal(intent.requiresClarification, true);
    const transformed = transformUI({ ...intent, confirmed: false });
    assert.equal(transformed, null, 'Ambiguous intent must not transform workspace');
  }

  // TEST 6: Performance Analysis & Revenue Analysis
  {
    const perfIntent = analyzeIntent('Analyze overall business performance.');
    const perfWorkspace = transformUI({ ...perfIntent, confirmed: true });
    assert.equal(perfWorkspace.intentId, 'PERFORMANCE_ANALYSIS');
    assert.equal(perfWorkspace.visibleWidgetIds[0], 'performance-overview');

    const revIntent = analyzeIntent('Show revenue analytics.');
    const revWorkspace = transformUI({ ...revIntent, confirmed: true });
    assert.equal(revWorkspace.intentId, 'REVENUE_ANALYSIS');
    assert.equal(revWorkspace.pageTitle, 'Revenue Intelligence');
  }

  // TEST 7: Default Workspace Restoration
  {
    const defaultConfig = createDefaultWorkspaceConfig();
    assert.equal(defaultConfig.isAdapted, false);
    assert.equal(defaultConfig.intentId, 'GENERAL_OVERVIEW');
    assert.ok(defaultConfig.visibleWidgetIds.includes('kpi-summary'));
    assert.ok(defaultConfig.visibleWidgetIds.includes('notifications'));
  }

  // TEST 8: Date/Data consistency for "today" and Calendar Month Comparison
  {
    const todayFailed = TRANSACTIONS_DATA.filter(
      (t) => t.status === 'Failed' && matchesTransactionPeriod(t, 'today')
    );
    assert.ok(todayFailed.length > 0, 'Sample ledger must contain failed transactions for today');

    const todayDist = getTransactionDistribution('30d', 'today');
    const distFailed = todayDist.items.find((i) => i.name === 'Failed')?.value;
    assert.equal(distFailed, todayFailed.length, 'Today distribution must match today sample failures');

    const calComp = getCalendarMonthComparison();
    assert.ok(calComp.currentLabel.includes('2026'));
    assert.ok(calComp.delta > 0);
    assert.ok(calComp.growthPct > 0);
  }

  // TEST 9: Urgent request reduces noise and sets urgency
  {
    const urgentIntent = analyzeIntent('Urgent: investigate failed transactions.');
    assert.equal(urgentIntent.entities.urgency, 'urgent');
    const urgentWorkspace = transformUI({ ...urgentIntent, confirmed: true });
    assert.equal(urgentWorkspace.urgency, 'urgent');
    assert.ok(urgentWorkspace.visibleWidgetIds.includes('failed-transactions'));
    assert.equal(urgentWorkspace.visibleWidgetIds.includes('customer-activity'), false);
  }

  // TEST 10: Monitor, Optimize, Search, Scoped Overview & Mobile Focus Modes
  {
    const monitorIntent = analyzeIntent('Monitor critical payment failures.');
    const monitorWs = transformUI({ ...monitorIntent, confirmed: true });
    assert.equal(monitorWs.intentId, 'MONITOR_ALERTS');
    assert.equal(monitorWs.visibleWidgetIds[0], 'live-monitor');
    assert.equal(monitorWs.urgency, 'urgent');

    const optIntent = analyzeIntent('Find the biggest operational bottlenecks.');
    const optWs = transformUI({ ...optIntent, confirmed: true });
    assert.equal(optWs.intentId, 'OPTIMIZE_BOTTLENECKS');
    assert.equal(optWs.visibleWidgetIds[0], 'bottleneck-optimizer');

    const searchIntent = analyzeIntent('Search transactions for Vertex Logistics');
    const searchWs = transformUI({ ...searchIntent, confirmed: true });
    assert.equal(searchWs.intentId, 'SEARCH_WORKSPACE');
    assert.equal(searchWs.visibleWidgetIds[0], 'unified-search');
    const searchProps = searchWs.layout[0].items[0].props;
    assert.equal(searchProps.initialSearchQuery, 'Vertex');

    const todayOverview = analyzeIntent("Show me an overview of today's transactions.");
    const todayWs = transformUI({ ...todayOverview, confirmed: true });
    assert.equal(todayWs.isAdapted, true);
    assert.ok(todayWs.visibleWidgetIds.includes('recent-transactions'));
    assert.equal(todayWs.layout[0].items[0].props.initialPeriodFilter, 'today');

    const mobileIntent = analyzeIntent('Show only the most important information on my mobile screen.');
    const mobileWs = transformUI({ ...mobileIntent, confirmed: true });
    assert.equal(mobileWs.intentId, 'MOBILE_FOCUS');
    assert.equal(mobileWs.deviceFocus, 'mobile');
    assert.equal(mobileWs.visibleWidgetIds[0], 'kpi-summary');
  }

  console.log('ALL 10 PHASE 4/6 UI TRANSFORMATION & DATA CONSISTENCY WORKFLOWS PASSED.');
} finally {
  await vite.close();
}
