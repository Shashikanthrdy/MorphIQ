import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  const { AppProvider } = await vite.ssrLoadModule('/src/context/AppContext.jsx');
  const { OverviewPage } = await vite.ssrLoadModule('/src/pages/OverviewPage.jsx');
  const { FailedTransactionsWidget } = await vite.ssrLoadModule(
    '/src/components/widgets/FailedTransactionsWidget.jsx'
  );
  const { RevenueAnalyticsWidget } = await vite.ssrLoadModule(
    '/src/components/widgets/RevenueAnalyticsWidget.jsx'
  );
  const { PreferencesPage } = await vite.ssrLoadModule('/src/pages/PreferencesPage.jsx');
  const { LiveMonitorWidget } = await vite.ssrLoadModule(
    '/src/components/widgets/LiveMonitorWidget.jsx'
  );
  const { BottleneckOptimizerWidget } = await vite.ssrLoadModule(
    '/src/components/widgets/BottleneckOptimizerWidget.jsx'
  );
  const { PeriodComparisonWidget } = await vite.ssrLoadModule(
    '/src/components/widgets/PeriodComparisonWidget.jsx'
  );
  const { UnifiedSearchWidget } = await vite.ssrLoadModule(
    '/src/components/widgets/UnifiedSearchWidget.jsx'
  );
  const { getWelcomeHeading } = await vite.ssrLoadModule('/src/utils/dateUtils.js');

  // 1. Render Default OverviewPage inside AppProvider
  const overviewHtml = renderToString(
    React.createElement(AppProvider, null, React.createElement(OverviewPage))
  );
  assert.ok(overviewHtml.includes(getWelcomeHeading()));
  assert.ok(overviewHtml.includes('What would you like to accomplish today?'));

  // 2. Render 4-Stage FailedTransactionsWidget directly
  const failedHtml = renderToString(
    React.createElement(
      AppProvider,
      null,
      React.createElement(FailedTransactionsWidget, {
        initialPeriodFilter: 'today',
        urgentMode: true,
      })
    )
  );
  assert.ok(failedHtml.includes('1. Failed Transactions'));
  assert.ok(failedHtml.includes('2. Root Cause'));
  assert.ok(failedHtml.includes('3. Related Events'));
  assert.ok(failedHtml.includes('4. Resolution'));
  assert.ok(failedHtml.includes('TXN-94825'));

  // 3. Render Calendar Month Revenue Comparison mode
  const revenueHtml = renderToString(
    React.createElement(
      AppProvider,
      null,
      React.createElement(RevenueAnalyticsWidget, { forceCalendarComparison: true })
    )
  );
  assert.ok(revenueHtml.includes('Calendar Month Revenue Comparison'));
  assert.ok(revenueHtml.includes('Month-over-Month Delta'));

  // 4. Render PreferencesPage with High-Contrast, Fastrack, Device, and Personalization sections
  const prefsHtml = renderToString(
    React.createElement(AppProvider, null, React.createElement(PreferencesPage))
  );
  assert.ok(prefsHtml.includes('High-Contrast Mode'));
  assert.ok(prefsHtml.includes('Fastrack Mode'));
  assert.ok(prefsHtml.includes('A. Workspace Preferences'));
  assert.ok(prefsHtml.includes('D. Personalization Controls'));

  // 5. Render Monitor, Optimize, Compare, and Search widgets inside AppProvider
  const monitorHtml = renderToString(
    React.createElement(AppProvider, null, React.createElement(LiveMonitorWidget, { urgentMode: true }))
  );
  assert.ok(monitorHtml.includes('Live Failure &amp; Gateway Telemetry'));

  const optimizerHtml = renderToString(
    React.createElement(AppProvider, null, React.createElement(BottleneckOptimizerWidget))
  );
  assert.ok(optimizerHtml.includes('Operational Bottleneck Ranking'));

  const comparisonHtml = renderToString(
    React.createElement(AppProvider, null, React.createElement(PeriodComparisonWidget))
  );
  assert.ok(comparisonHtml.includes('Side-by-Side Period Comparison'));

  const searchHtml = renderToString(
    React.createElement(
      AppProvider,
      null,
      React.createElement(UnifiedSearchWidget, { initialSearchQuery: 'Vertex' })
    )
  );
  assert.ok(searchHtml.includes('Unified Record Search'));
  assert.ok(searchHtml.includes('Vertex Logistics'));

  console.log('ALL 8 REACT COMPONENT TREE RENDER TESTS PASSED.');
} finally {
  await vite.close();
}
