import { DEFAULT_DASHBOARD_LAYOUT } from './widgetRegistry';
import { getWelcomeHeading } from '../utils/dateUtils';

/**
 * Adaptive Workspace Presets for all supported MorphIQ operational modes.
 * Consumed by src/engine/uiTransformationEngine.js to dynamically restructure
 * widget visibility, ordering, layout spans, page headers, navigation, and actions.
 */
export const ADAPTIVE_WORKSPACE_PRESETS = {
  TRANSACTION_INVESTIGATION: {
    intentId: 'TRANSACTION_INVESTIGATION',
    badgeLabel: 'Investigate Mode',
    pageTitle: 'Transaction Investigation',
    pageDescription: 'Investigate unsuccessful payments and step through root-cause resolution.',
    recommendedNavigation: ['overview', 'transactions', 'performance'],
    contextualActions: [
      { id: 'view-failed', label: 'View Failed Payments', type: 'navigate', target: 'transactions' },
      { id: 'filter-pending', label: 'Filter Pending Transactions', type: 'filter_status', status: 'Pending' },
      { id: 'review-activity', label: 'Review All Activity', type: 'filter_status', status: 'All' },
    ],
    adaptationChanges: [
      '4-stage Failed Transaction diagnostics moved to the top of the workspace.',
      'Transaction distribution and recent payment ledger pre-filtered to failures.',
      'Revenue-only charts were removed to keep focus on payment recovery.',
      'Sidebar navigation promotes Transactions and Performance.',
    ],
    layout: [
      {
        rowId: 'row-investigate-top',
        items: [
          { widgetId: 'failed-transactions', spanClass: 'col-span-12 xl:col-span-8', priority: 1 },
          { widgetId: 'transaction-distribution', spanClass: 'col-span-12 xl:col-span-4', priority: 2 },
        ],
      },
      {
        rowId: 'row-investigate-ledger',
        items: [
          {
            widgetId: 'recent-transactions',
            spanClass: 'col-span-12',
            priority: 3,
            props: { initialStatusFilter: 'Failed', initialLimit: 8 },
          },
        ],
      },
      {
        rowId: 'row-investigate-context',
        items: [
          { widgetId: 'customer-activity', spanClass: 'col-span-12 md:col-span-6', priority: 4 },
          { widgetId: 'performance-overview', spanClass: 'col-span-12 md:col-span-6', priority: 5 },
        ],
      },
    ],
  },

  MONITOR_ALERTS: {
    intentId: 'MONITOR_ALERTS',
    badgeLabel: 'Monitor Mode',
    pageTitle: 'Live Failure & SLA Monitor',
    pageDescription: 'Track active gateway anomalies, live alerts, and settlement reliability benchmarks.',
    recommendedNavigation: ['overview', 'performance', 'transactions'],
    contextualActions: [
      { id: 'open-perf', label: 'Open SLA Performance', type: 'navigate', target: 'performance' },
      { id: 'open-txns', label: 'Inspect Failed Queue', type: 'navigate', target: 'transactions' },
      { id: 'set-7d', label: 'Focus 7-Day Window', type: 'set_timeframe', timeframe: '7d' },
    ],
    adaptationChanges: [
      'Live Gateway Telemetry monitor placed at primary focal position.',
      'Real-time operational notifications feed & SLA benchmarks elevated.',
      'Revenue charts and export panels hidden to eliminate non-alert noise.',
      'Sidebar navigation emphasizes Performance and Transactions.',
    ],
    layout: [
      {
        rowId: 'row-monitor-stream',
        items: [{ widgetId: 'live-monitor', spanClass: 'col-span-12', priority: 1 }],
      },
      {
        rowId: 'row-monitor-split',
        items: [
          { widgetId: 'notifications', spanClass: 'col-span-12 xl:col-span-6', priority: 2 },
          { widgetId: 'performance-overview', spanClass: 'col-span-12 xl:col-span-6', priority: 3 },
        ],
      },
      {
        rowId: 'row-monitor-failures',
        items: [{ widgetId: 'failed-transactions', spanClass: 'col-span-12', priority: 4 }],
      },
    ],
  },

  OPTIMIZE_BOTTLENECKS: {
    intentId: 'OPTIMIZE_BOTTLENECKS',
    badgeLabel: 'Optimize Mode',
    pageTitle: 'Operational Bottleneck Optimizer',
    pageDescription: 'Ranked operational bottlenecks, revenue impact, and actionable mitigation steps.',
    recommendedNavigation: ['overview', 'performance', 'transactions', 'customers'],
    contextualActions: [
      { id: 'inspect-perf', label: 'Review SLA Metrics', type: 'navigate', target: 'performance' },
      { id: 'inspect-cust', label: 'Review At-Risk Accounts', type: 'navigate', target: 'customers' },
      { id: 'export-perf-opt', label: 'Export Audit CSV', type: 'export_csv', reportType: 'performance' },
    ],
    adaptationChanges: [
      'Operational Bottleneck Ranking widget promoted with simulated mitigation playbooks.',
      'Unit economics & reliability benchmarks paired directly below bottlenecks.',
      'Failed transaction root-cause panel retained for remediation drilldown.',
      'Sidebar navigation highlights Performance, Transactions, and Customers.',
    ],
    layout: [
      {
        rowId: 'row-opt-ranking',
        items: [{ widgetId: 'bottleneck-optimizer', spanClass: 'col-span-12', priority: 1 }],
      },
      {
        rowId: 'row-opt-context',
        items: [
          { widgetId: 'performance-overview', spanClass: 'col-span-12 xl:col-span-5', priority: 2 },
          { widgetId: 'failed-transactions', spanClass: 'col-span-12 xl:col-span-7', priority: 3 },
        ],
      },
    ],
  },

  REVENUE_COMPARISON: {
    intentId: 'REVENUE_COMPARISON',
    badgeLabel: 'Compare Mode',
    pageTitle: 'Month-over-Month Performance Comparison',
    pageDescription: 'Side-by-side comparison of current and previous calendar period performance.',
    recommendedNavigation: ['overview', 'revenue', 'reports'],
    contextualActions: [
      { id: 'compare-periods', label: 'Open Revenue Details', type: 'navigate', target: 'revenue' },
      { id: 'view-growth', label: 'Switch to 90-Day Trend', type: 'set_timeframe', timeframe: '90d' },
      { id: 'export-comparison', label: 'Export Comparison CSV', type: 'export_csv', reportType: 'revenue' },
    ],
    adaptationChanges: [
      'Side-by-Side Period Comparison metrics promoted with delta percentages.',
      'Revenue Analytics switched to aligned calendar month-over-month mode.',
      'Unrelated alerts and failure queues removed to keep period comparison clean.',
      'Sidebar navigation emphasizes Revenue Analytics and Reports.',
    ],
    layout: [
      {
        rowId: 'row-comp-cards',
        items: [{ widgetId: 'period-comparison', spanClass: 'col-span-12', priority: 1 }],
      },
      {
        rowId: 'row-comp-chart',
        items: [{ widgetId: 'revenue-analytics', spanClass: 'col-span-12', priority: 2 }],
      },
    ],
  },

  REVENUE_ANALYSIS: {
    intentId: 'REVENUE_ANALYSIS',
    badgeLabel: 'Revenue Mode',
    pageTitle: 'Revenue Intelligence',
    pageDescription: 'Analyze total revenue velocity, payment rails, and business earnings.',
    recommendedNavigation: ['overview', 'revenue', 'transactions', 'reports'],
    contextualActions: [
      { id: 'view-trends', label: 'View Revenue Trends', type: 'navigate', target: 'revenue' },
      { id: 'explore-txns', label: 'Explore Transactions', type: 'navigate', target: 'transactions' },
      { id: 'export-rev', label: 'Export Revenue Summary', type: 'export_csv', reportType: 'revenue' },
    ],
    adaptationChanges: [
      'Revenue Analytics chart promoted to the primary focal position.',
      'KPI Summary and Performance Overview aligned for earnings review.',
      'Transaction Distribution retained for settlement health context.',
      'Sidebar navigation highlights Revenue Analytics and Reports.',
    ],
    layout: [
      {
        rowId: 'row-rev-primary',
        items: [{ widgetId: 'revenue-analytics', spanClass: 'col-span-12', priority: 1 }],
      },
      {
        rowId: 'row-rev-kpis',
        items: [{ widgetId: 'kpi-summary', spanClass: 'col-span-12', priority: 2 }],
      },
      {
        rowId: 'row-rev-secondary',
        items: [
          { widgetId: 'performance-overview', spanClass: 'col-span-12 md:col-span-6', priority: 3 },
          { widgetId: 'transaction-distribution', spanClass: 'col-span-12 md:col-span-6', priority: 4 },
        ],
      },
    ],
  },

  CUSTOMER_ANALYSIS: {
    intentId: 'CUSTOMER_ANALYSIS',
    badgeLabel: 'Retention Mode',
    pageTitle: 'Customer Intelligence',
    pageDescription: 'Inspect customer engagement, retention cohorts, and at-risk accounts.',
    recommendedNavigation: ['overview', 'customers', 'transactions'],
    contextualActions: [
      { id: 'view-activity', label: 'Open Customers Directory', type: 'navigate', target: 'customers' },
      { id: 'review-retention', label: 'Review Retention SLA', type: 'navigate', target: 'performance' },
    ],
    adaptationChanges: [
      'Customer Activity & engagement trend promoted to top focus.',
      'Performance Overview paired alongside customer cohorts for retention context.',
      'Recent Transactions included to correlate account billing activity.',
      'Sidebar navigation emphasizes Customers and Transactions.',
    ],
    layout: [
      {
        rowId: 'row-cust-top',
        items: [
          { widgetId: 'customer-activity', spanClass: 'col-span-12 xl:col-span-7', priority: 1 },
          { widgetId: 'performance-overview', spanClass: 'col-span-12 xl:col-span-5', priority: 2 },
        ],
      },
      {
        rowId: 'row-cust-kpis',
        items: [{ widgetId: 'kpi-summary', spanClass: 'col-span-12', priority: 3 }],
      },
      {
        rowId: 'row-cust-txns',
        items: [{ widgetId: 'recent-transactions', spanClass: 'col-span-12', priority: 4 }],
      },
    ],
  },

  REPORT_GENERATION: {
    intentId: 'REPORT_GENERATION',
    badgeLabel: 'Report Mode',
    pageTitle: 'Report Workspace',
    pageDescription: 'Preview executive briefs and export structured business performance reports.',
    recommendedNavigation: ['overview', 'reports', 'revenue', 'performance'],
    contextualActions: [
      { id: 'gen-perf', label: 'Export Performance CSV', type: 'export_csv', reportType: 'performance' },
      { id: 'gen-rev', label: 'Export Revenue CSV', type: 'export_csv', reportType: 'revenue' },
      { id: 'gen-txn', label: 'Export Transactions CSV', type: 'export_csv', reportType: 'transactions' },
    ],
    adaptationChanges: [
      'CSV Report Export Studio & Executive Brief promoted to top position.',
      'KPI Summary, Revenue Analytics, and Performance Overview arranged for audit.',
      'Transaction ledger included for pre-export verification.',
      'Sidebar navigation highlights Reports, Revenue Analytics, and Performance.',
    ],
    layout: [
      {
        rowId: 'row-rep-studio',
        items: [{ widgetId: 'report-generator', spanClass: 'col-span-12', priority: 1 }],
      },
      {
        rowId: 'row-rep-kpis',
        items: [{ widgetId: 'kpi-summary', spanClass: 'col-span-12', priority: 2 }],
      },
      {
        rowId: 'row-rep-charts',
        items: [
          { widgetId: 'revenue-analytics', spanClass: 'col-span-12 xl:col-span-8', priority: 3 },
          { widgetId: 'performance-overview', spanClass: 'col-span-12 xl:col-span-4', priority: 4 },
        ],
      },
      {
        rowId: 'row-rep-tables',
        items: [
          { widgetId: 'recent-transactions', spanClass: 'col-span-12 xl:col-span-8', priority: 5 },
          { widgetId: 'customer-activity', spanClass: 'col-span-12 xl:col-span-4', priority: 6 },
        ],
      },
    ],
  },

  PERFORMANCE_ANALYSIS: {
    intentId: 'PERFORMANCE_ANALYSIS',
    badgeLabel: 'Performance Mode',
    pageTitle: 'Business Performance',
    pageDescription: 'Monitor key operational performance indicators and SLA benchmarks.',
    recommendedNavigation: ['overview', 'performance', 'revenue'],
    contextualActions: [
      { id: 'review-kpis', label: 'Review SLA Page', type: 'navigate', target: 'performance' },
      { id: 'analyze-rev', label: 'Analyze Revenue', type: 'navigate', target: 'revenue' },
      { id: 'review-txns', label: 'Review Transactions', type: 'navigate', target: 'transactions' },
    ],
    adaptationChanges: [
      'Performance Overview benchmarks and Transaction Distribution placed at top.',
      'KPI Summary and Revenue Analytics aligned for operational health review.',
      'Customer Activity retained as a supporting retention signal.',
      'Sidebar navigation emphasizes Performance and Revenue Analytics.',
    ],
    layout: [
      {
        rowId: 'row-perf-top',
        items: [
          { widgetId: 'performance-overview', spanClass: 'col-span-12 xl:col-span-5', priority: 1 },
          { widgetId: 'transaction-distribution', spanClass: 'col-span-12 xl:col-span-7', priority: 2 },
        ],
      },
      {
        rowId: 'row-perf-kpis',
        items: [{ widgetId: 'kpi-summary', spanClass: 'col-span-12', priority: 3 }],
      },
      {
        rowId: 'row-perf-bottom',
        items: [
          { widgetId: 'revenue-analytics', spanClass: 'col-span-12 xl:col-span-8', priority: 4 },
          { widgetId: 'customer-activity', spanClass: 'col-span-12 xl:col-span-4', priority: 5 },
        ],
      },
    ],
  },

  SEARCH_WORKSPACE: {
    intentId: 'SEARCH_WORKSPACE',
    badgeLabel: 'Search Mode',
    pageTitle: 'Unified Record Search',
    pageDescription: 'Prioritized cross-workspace search across transactions, customers, and alerts.',
    recommendedNavigation: ['overview', 'transactions', 'customers'],
    contextualActions: [
      { id: 'open-txns-search', label: 'Open Full Ledger', type: 'navigate', target: 'transactions' },
      { id: 'open-cust-search', label: 'Open Customers Directory', type: 'navigate', target: 'customers' },
    ],
    adaptationChanges: [
      'Unified Record Search elevated to primary focus with live entity filtering.',
      'Recent Transactions ledger synced with the active search query.',
      'Notifications alert feed surfaced for quick cross-reference.',
      'Sidebar navigation emphasizes Transactions and Customers.',
    ],
    layout: [
      {
        rowId: 'row-search-primary',
        items: [{ widgetId: 'unified-search', spanClass: 'col-span-12', priority: 1 }],
      },
      {
        rowId: 'row-search-secondary',
        items: [
          { widgetId: 'recent-transactions', spanClass: 'col-span-12 xl:col-span-8', priority: 2 },
          { widgetId: 'notifications', spanClass: 'col-span-12 xl:col-span-4', priority: 3 },
        ],
      },
    ],
  },

  MOBILE_FOCUS: {
    intentId: 'MOBILE_FOCUS',
    badgeLabel: 'Essential Focus',
    pageTitle: 'Compact Essential Workspace',
    pageDescription: 'Essential-only layout keeping top KPIs, alerts, and critical failures prioritized.',
    recommendedNavigation: ['overview', 'transactions'],
    contextualActions: [
      { id: 'mobile-txns', label: 'Inspect Transactions', type: 'navigate', target: 'transactions' },
    ],
    adaptationChanges: [
      'Layout density switched to compact Essential Focus with collapsible secondary panels.',
      'KPI Summary and urgent alerts prioritized at the top of the screen.',
      'Non-essential charts stripped to keep the viewport focused.',
    ],
    layout: [
      {
        rowId: 'row-mobile-kpis',
        items: [{ widgetId: 'kpi-summary', spanClass: 'col-span-12', priority: 1 }],
      },
      {
        rowId: 'row-mobile-alerts',
        items: [{ widgetId: 'notifications', spanClass: 'col-span-12', priority: 2 }],
      },
      {
        rowId: 'row-mobile-failures',
        items: [{ widgetId: 'failed-transactions', spanClass: 'col-span-12', priority: 3 }],
      },
    ],
  },

  GENERAL_OVERVIEW: {
    intentId: 'GENERAL_OVERVIEW',
    badgeLabel: 'Default Workspace',
    pageTitle: getWelcomeHeading(),
    pageDescription: 'Your business intelligence workspace, intelligently organized.',
    recommendedNavigation: ['overview'],
    contextualActions: [],
    adaptationChanges: [],
    layout: DEFAULT_DASHBOARD_LAYOUT,
  },
};
