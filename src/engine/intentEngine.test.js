import assert from 'node:assert/strict';
import { analyzeIntent } from './intentEngine.js';

const TEST_CASES = [
  {
    name: 'Transaction investigation: today failed',
    query: "Investigate today's failed transactions.",
    expectedIntent: 'TRANSACTION_INVESTIGATION',
    minConfidence: 0.8,
    expectedEntities: { status: 'failed', period: 'today', domain: 'transactions' },
  },
  {
    name: 'Urgent transaction investigation',
    query: 'Urgent: investigate failed transactions.',
    expectedIntent: 'TRANSACTION_INVESTIGATION',
    minConfidence: 0.8,
    expectedEntities: { status: 'failed', urgency: 'urgent' },
  },
  {
    name: 'Revenue analysis',
    query: 'Show me revenue analytics.',
    expectedIntent: 'REVENUE_ANALYSIS',
    minConfidence: 0.65,
    expectedEntities: { domain: 'revenue' },
  },
  {
    name: 'Revenue comparison: this month vs last month',
    query: "Compare this month's revenue with last month.",
    expectedIntent: 'REVENUE_COMPARISON',
    minConfidence: 0.8,
    expectedEntities: { domain: 'revenue' },
  },
  {
    name: 'Customer analysis: declining engagement',
    query: 'Find customers with declining engagement.',
    expectedIntent: 'CUSTOMER_ANALYSIS',
    minConfidence: 0.8,
    expectedEntities: { domain: 'customers' },
  },
  {
    name: 'Report generation: monthly performance report',
    query: 'Generate a monthly performance report.',
    expectedIntent: 'REPORT_GENERATION',
    minConfidence: 0.75,
    expectedEntities: { period: 'this_month', domain: 'reports' },
  },
  {
    name: 'Performance analysis',
    query: 'Analyze overall business performance.',
    expectedIntent: 'PERFORMANCE_ANALYSIS',
    minConfidence: 0.75,
  },
  {
    name: 'General overview: dashboard',
    query: 'Show me the dashboard.',
    expectedIntent: 'GENERAL_OVERVIEW',
    minConfidence: 0.65,
  },
  {
    name: 'Fastrack mode command',
    query: 'Enable fastrack mode',
    expectedIntent: 'FASTRACK_TOGGLE',
    minConfidence: 0.75,
    expectedEntities: { fastrack: true },
  },
  {
    name: 'Ambiguous query: show me the numbers',
    query: 'Show me the numbers.',
    expectClarification: true,
    maxConfidence: 0.59,
  },
  {
    name: 'Conflicting keywords',
    query: 'Check failed transactions and customer retention',
    expectClarification: true,
    maxConfidence: 0.59,
  },
  {
    name: 'Empty input',
    query: '   ',
    expectedIntent: 'AMBIGUOUS',
    expectClarification: true,
    maxConfidence: 0,
  },
  {
    name: 'Synonym: payments are bouncing',
    query: 'Why are payments bouncing today?',
    expectedIntent: 'TRANSACTION_INVESTIGATION',
    minConfidence: 0.6,
    expectedEntities: { status: 'failed', period: 'today' },
  },
  {
    name: 'Synonym: who stopped engaging',
    query: 'Show me who stopped engaging recently',
    expectedIntent: 'CUSTOMER_ANALYSIS',
    minConfidence: 0.6,
  },
  {
    name: 'Accessibility: high contrast mode',
    query: 'Enable high contrast mode',
    expectedIntent: 'FASTRACK_TOGGLE',
    minConfidence: 0.65,
    expectedEntities: { highContrast: true },
  },
  {
    name: 'Benchmark 1: overview of todays transactions',
    query: "Show me an overview of today's transactions.",
    expectedIntent: 'GENERAL_OVERVIEW',
    minConfidence: 0.75,
    expectedEntities: { period: 'today', domain: 'transactions' },
  },
  {
    name: 'Benchmark 2: investigate failed transactions from today',
    query: 'Investigate failed transactions from today.',
    expectedIntent: 'TRANSACTION_INVESTIGATION',
    minConfidence: 0.8,
    expectedEntities: { status: 'failed', period: 'today', domain: 'transactions' },
  },
  {
    name: 'Benchmark 3: compare this months performance with last month',
    query: "Compare this month's performance with last month.",
    expectedIntent: 'REVENUE_COMPARISON',
    minConfidence: 0.8,
  },
  {
    name: 'Benchmark 4: monitor critical payment failures',
    query: 'Monitor critical payment failures.',
    expectedIntent: 'MONITOR_ALERTS',
    minConfidence: 0.8,
    expectedEntities: { urgency: 'urgent', status: 'failed' },
  },
  {
    name: 'Benchmark 5: find biggest operational bottlenecks',
    query: 'Find the biggest operational bottlenecks.',
    expectedIntent: 'OPTIMIZE_BOTTLENECKS',
    minConfidence: 0.8,
    expectedEntities: { domain: 'performance' },
  },
  {
    name: 'Benchmark 6: prepare performance report',
    query: 'Prepare a performance report.',
    expectedIntent: 'REPORT_GENERATION',
    minConfidence: 0.8,
    expectedEntities: { domain: 'reports' },
  },
  {
    name: 'Benchmark 7: mobile priority screen',
    query: 'Show only the most important information on my mobile screen.',
    expectedIntent: 'MOBILE_FOCUS',
    minConfidence: 0.8,
    expectedEntities: { device: 'mobile' },
  },
  {
    name: 'Search workspace: specific customer/payment',
    query: 'Search transactions for Vertex Logistics',
    expectedIntent: 'SEARCH_WORKSPACE',
    minConfidence: 0.75,
    expectedEntities: { searchTerm: 'Vertex', domain: 'transactions' },
  },
  {
    name: 'Search workspace: transaction ID lookup',
    query: 'Find TXN-94825',
    expectedIntent: 'SEARCH_WORKSPACE',
    minConfidence: 0.75,
    expectedEntities: { searchTerm: 'TXN-94825' },
  },
];

for (const tc of TEST_CASES) {
  const result = analyzeIntent(tc.query);
  if (tc.expectedIntent) {
    assert.equal(result.intent, tc.expectedIntent, `[${tc.name}] got ${result.intent} (conf ${result.confidence})`);
  }
  if (tc.minConfidence !== undefined) {
    assert.ok(result.confidence >= tc.minConfidence, `[${tc.name}] conf ${result.confidence}`);
  }
  if (tc.maxConfidence !== undefined) {
    assert.ok(result.confidence <= tc.maxConfidence, `[${tc.name}] conf ${result.confidence}`);
  }
  if (tc.expectClarification !== undefined) {
    assert.equal(result.requiresClarification, tc.expectClarification, `[${tc.name}] clarif=${result.requiresClarification}`);
  }
  if (tc.expectedEntities) {
    for (const [k, v] of Object.entries(tc.expectedEntities)) {
      assert.equal(result.entities[k], v, `[${tc.name}] entity ${k}`);
    }
  }
}

// Follow-up Context Tests
{
  const initial = analyzeIntent('Investigate failed transactions from today.');
  const followUpPeriod = analyzeIntent('What about yesterday?', { previousIntent: initial });
  assert.equal(followUpPeriod.intent, 'TRANSACTION_INVESTIGATION');
  assert.equal(followUpPeriod.followUpApplied, true);
  assert.equal(followUpPeriod.entities.period, 'yesterday');
  assert.equal(followUpPeriod.entities.status, 'failed');

  const followUpMethod = analyzeIntent('Filter by UPI only', { previousIntent: initial });
  assert.equal(followUpMethod.intent, 'TRANSACTION_INVESTIGATION');
  assert.equal(followUpMethod.followUpApplied, true);
  assert.equal(followUpMethod.entities.paymentMethod, 'UPI');

  const followUpExport = analyzeIntent('Export that as CSV', { previousIntent: initial });
  assert.equal(followUpExport.intent, 'REPORT_GENERATION');
  assert.equal(followUpExport.followUpApplied, true);
}

console.log(`ALL ${TEST_CASES.length + 3} INTENT ENGINE TESTS PASSED.`);
