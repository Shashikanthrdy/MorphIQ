/**
 * WebMorph / MorphIQ Local Semantic & Rule-Based Intent Detection Engine
 * Pure, deterministic JavaScript module independent of React.
 * Note: Runs 100% locally with transparent matched signals and confidence scoring (no mocked external LLM API).
 */

export const INTENT_DEFINITIONS = {
  TRANSACTION_INVESTIGATION: {
    id: 'TRANSACTION_INVESTIGATION',
    label: 'Transaction Investigation',
    modeName: 'Investigate',
    explanation: 'Your request focuses on investigating unsuccessful, declined, or flagged payments.',
    recommendedWidgets: [
      'failed-transactions',
      'transaction-distribution',
      'recent-transactions',
    ],
    recommendedNavigation: ['transactions', 'performance'],
    phrases: [
      'failed transactions',
      'failed payments',
      'unsuccessful payments',
      'why are transactions failing',
      'transactions failing',
      'declined payments',
      'declined charges',
      'payments are bouncing',
      'payments bouncing',
      'card errors',
      'gateway timeout',
      'investigate transactions',
      'investigate failed',
      'investigate payment',
    ],
    keywords: [
      'failed',
      'fail',
      'failing',
      'failure',
      'failures',
      'unsuccessful',
      'declined',
      'bouncing',
      'errors',
      'error',
      'investigate',
      'rejected',
      'timeout',
      'dispute',
    ],
    domainBoostKeywords: ['transaction', 'transactions', 'payment', 'payments', 'gateway'],
  },
  MONITOR_ALERTS: {
    id: 'MONITOR_ALERTS',
    label: 'Live Failure & SLA Monitor',
    modeName: 'Monitor',
    explanation:
      'Your request focuses on continuous monitoring of critical payment failures, anomalies, and gateway health.',
    recommendedWidgets: [
      'live-monitor',
      'notifications',
      'performance-overview',
      'failed-transactions',
    ],
    recommendedNavigation: ['performance', 'transactions'],
    phrases: [
      'monitor critical payment failures',
      'monitor payment failures',
      'monitor critical failures',
      'live payment monitor',
      'gateway health',
      'watch anomalies',
      'real time alerts',
      'critical alerts',
      'anomaly detection',
      'sla watchdog',
      'monitor system',
      'monitor transactions',
    ],
    keywords: [
      'monitor',
      'monitoring',
      'watch',
      'watchdog',
      'alerts',
      'alert',
      'anomaly',
      'anomalies',
      'spike',
      'spikes',
      'uptime',
      'stream',
      'live',
      'critical',
    ],
    domainBoostKeywords: ['sla', 'gateway', 'failures', 'status', 'health'],
  },
  OPTIMIZE_BOTTLENECKS: {
    id: 'OPTIMIZE_BOTTLENECKS',
    label: 'Operational Bottleneck Optimizer',
    modeName: 'Optimize',
    explanation:
      'Your request focuses on identifying operational bottlenecks, friction points, and actionable recovery plays.',
    recommendedWidgets: [
      'bottleneck-optimizer',
      'performance-overview',
      'failed-transactions',
    ],
    recommendedNavigation: ['performance', 'transactions', 'customers'],
    phrases: [
      'biggest operational bottlenecks',
      'operational bottlenecks',
      'find bottlenecks',
      'biggest bottlenecks',
      'bottlenecks',
      'optimization opportunities',
      'improve conversion',
      'reduce failures',
      'fix slowdowns',
      'friction points',
      'recommendations to improve',
    ],
    keywords: [
      'bottleneck',
      'bottlenecks',
      'optimize',
      'optimization',
      'improve',
      'improvement',
      'slowdown',
      'slowdowns',
      'friction',
      'dropoff',
      'recommend',
      'recommendations',
      'mitigate',
    ],
    domainBoostKeywords: ['operational', 'biggest', 'efficiency', 'conversion'],
  },
  REVENUE_COMPARISON: {
    id: 'REVENUE_COMPARISON',
    label: 'Period Comparison Mode',
    modeName: 'Compare',
    explanation:
      'Your request focuses on side-by-side comparison of current and prior period performance metrics.',
    recommendedWidgets: ['period-comparison', 'revenue-analytics'],
    recommendedNavigation: ['revenue', 'overview', 'reports'],
    phrases: [
      'compare this month',
      "compare this month's performance with last month",
      "compare this month's revenue with last month",
      'performance with last month',
      'with last month',
      'vs last month',
      'earnings vs last month',
      'previous revenue',
      'current and previous',
      'revenue growth',
      'monthly revenue growth',
      'month over month',
      'mom growth',
      'compare revenue',
      'compare performance',
      'versus last month',
      'side by side',
    ],
    keywords: [
      'compare',
      'comparison',
      'versus',
      'vs',
      'previous',
      'prior',
      'delta',
      'difference',
      'benchmarking',
    ],
    domainBoostKeywords: ['revenue', 'earnings', 'sales', 'income', 'performance', 'month'],
  },
  REVENUE_ANALYSIS: {
    id: 'REVENUE_ANALYSIS',
    label: 'Revenue Analysis',
    modeName: 'Revenue',
    explanation:
      'Your request focuses on analyzing total revenue, earnings, and sales performance.',
    recommendedWidgets: ['revenue-analytics', 'kpi-summary'],
    recommendedNavigation: ['revenue', 'overview'],
    phrases: [
      'revenue analytics',
      'show revenue',
      'business revenue',
      'how much revenue',
      'how did sales do',
      'display earnings',
      'sales performance',
      'total revenue',
      'revenue breakdown',
      'earnings report',
    ],
    keywords: [
      'revenue',
      'earnings',
      'sales',
      'income',
      'arr',
      'mrr',
      'turnover',
      'bookings',
      'collections',
    ],
    domainBoostKeywords: ['analytics', 'performance', 'analyze', 'rail'],
  },
  CUSTOMER_ANALYSIS: {
    id: 'CUSTOMER_ANALYSIS',
    label: 'Customer Analysis',
    modeName: 'Retention',
    explanation:
      'Your request focuses on customer engagement, retention cohorts, and at-risk accounts.',
    recommendedWidgets: ['customer-activity', 'performance-overview'],
    recommendedNavigation: ['customers', 'overview'],
    phrases: [
      'inactive customers',
      'customer engagement',
      'customer retention',
      'declining customers',
      'declining engagement',
      'who stopped engaging',
      'churning accounts',
      'customer activity',
      'at risk customers',
      'churn risk',
      'check churn',
      'returning customers',
    ],
    keywords: [
      'customer',
      'customers',
      'client',
      'clients',
      'account',
      'accounts',
      'engagement',
      'engaging',
      'retention',
      'churn',
      'churning',
      'inactive',
      'declining',
      'cohort',
      'active',
    ],
    domainBoostKeywords: ['activity', 'users', 'subscribers'],
  },
  REPORT_GENERATION: {
    id: 'REPORT_GENERATION',
    label: 'Report Generation',
    modeName: 'Report',
    explanation:
      'Your request focuses on compiling, preparing, previewing, or exporting a structured business report.',
    recommendedWidgets: [
      'report-generator',
      'kpi-summary',
      'revenue-analytics',
      'performance-overview',
    ],
    recommendedNavigation: ['reports', 'overview'],
    phrases: [
      'monthly report',
      'performance report',
      'prepare a performance report',
      'prepare performance report',
      'revenue report',
      'transaction summary',
      'generate report',
      'export report',
      'prepare a report',
      'download summary',
      'download csv summary',
      'executive brief',
    ],
    keywords: [
      'report',
      'reports',
      'export',
      'download',
      'pdf',
      'csv',
      'prepare',
      'compile',
      'digest',
      'document',
    ],
    domainBoostKeywords: ['monthly', 'summary', 'generate', 'create', 'performance'],
  },
  PERFORMANCE_ANALYSIS: {
    id: 'PERFORMANCE_ANALYSIS',
    label: 'Performance Analysis',
    modeName: 'Performance',
    explanation:
      'Your request focuses on overall operational KPIs, success rates, and system benchmarks.',
    recommendedWidgets: ['performance-overview', 'kpi-summary'],
    recommendedNavigation: ['performance', 'overview'],
    phrases: [
      'business performance',
      'overall business performance',
      'important kpis',
      'how is the business performing',
      'operational metrics',
      'success rate',
      'unit economics',
      'sla metrics',
    ],
    keywords: [
      'performance',
      'performing',
      'kpi',
      'kpis',
      'metrics',
      'operational',
      'benchmark',
      'benchmarks',
      'efficiency',
      'latency',
      'sla',
      'health',
    ],
    domainBoostKeywords: ['overall', 'business', 'system'],
  },
  SEARCH_WORKSPACE: {
    id: 'SEARCH_WORKSPACE',
    label: 'Unified Record Search',
    modeName: 'Search',
    explanation:
      'Your request searches across transactions, customer accounts, gateways, and operational alerts.',
    recommendedWidgets: ['unified-search', 'recent-transactions', 'notifications'],
    recommendedNavigation: ['transactions', 'customers'],
    phrases: [
      'search transactions',
      'search customer',
      'search records',
      'look up',
      'lookup',
      'find transaction',
      'find account',
      'search for',
    ],
    keywords: ['search', 'find', 'lookup', 'query', 'locate', 'filter', 'show'],
    domainBoostKeywords: ['record', 'records', 'txn', 'upi', 'neft', 'card', 'gateway'],
  },
  MOBILE_FOCUS: {
    id: 'MOBILE_FOCUS',
    label: 'Mobile Priority Layout',
    modeName: 'Mobile Focus',
    explanation:
      'Adapting workspace to compact mobile-first priority: keeping essential KPIs and critical actions while collapsing secondary panels.',
    recommendedWidgets: ['kpi-summary', 'notifications', 'failed-transactions'],
    recommendedNavigation: ['overview', 'transactions'],
    phrases: [
      'most important information on my mobile',
      'important information on mobile',
      'mobile screen',
      'mobile layout',
      'mobile view',
      'phone screen',
      'compact mobile',
      'switch to mobile',
    ],
    keywords: ['mobile', 'phone', 'handheld', 'compact', 'essential'],
    domainBoostKeywords: ['screen', 'important', 'information', 'only'],
  },
  FASTRACK_TOGGLE: {
    id: 'FASTRACK_TOGGLE',
    label: 'Fastrack & Accessibility Mode',
    modeName: 'Accessibility',
    explanation:
      'Switching to Fastrack / Accessibility Mode: plain high-clarity surface, large controls, and reduced visual noise.',
    recommendedWidgets: [],
    recommendedNavigation: ['overview'],
    phrases: [
      'fastrack mode',
      'fast track mode',
      'simple mode',
      'plain background',
      'minimal ui',
      'simplify interface',
      'reduce clutter',
      'high contrast',
      'large text',
      'accessible mode',
    ],
    keywords: ['fastrack', 'fasttrack', 'simple', 'simplify', 'minimal', 'plain', 'clutter', 'contrast', 'accessible'],
    domainBoostKeywords: ['mode', 'ui', 'interface'],
  },
  GENERAL_OVERVIEW: {
    id: 'GENERAL_OVERVIEW',
    label: 'Executive Overview',
    modeName: 'Overview',
    explanation:
      'Your request asks for an executive summary across key workspace metrics and transactions.',
    recommendedWidgets: [
      'kpi-summary',
      'revenue-analytics',
      'transaction-distribution',
      'recent-transactions',
    ],
    recommendedNavigation: ['overview'],
    phrases: [
      'show dashboard',
      'show me the dashboard',
      'the dashboard',
      'give me an overview',
      'overview of today',
      'business summary',
      'executive summary',
      'full dashboard',
      'main workspace',
      'reset workspace',
      'restore default',
    ],
    keywords: ['dashboard', 'overview', 'summary', 'home', 'everything', 'all'],
    domainBoostKeywords: ['business', 'workspace', 'transactions'],
  },
};

const STATUS_ENTITY_PATTERNS = [
  {
    value: 'failed',
    patterns: ['failed', 'fail', 'failing', 'failure', 'failures', 'unsuccessful', 'declined', 'rejected', 'bouncing'],
  },
  { value: 'successful', patterns: ['successful', 'succeeded', 'completed', 'settled', 'approved'] },
  { value: 'pending', patterns: ['pending', 'in progress', 'processing', 'queued', 'awaiting'] },
];

const URGENCY_PATTERNS = ['urgent', 'urgently', 'immediately', 'asap', 'right now', 'critical', 'emergency'];

const PERIOD_ENTITY_PATTERNS = [
  { value: 'today', patterns: ['today', "today's", 'todays'] },
  { value: 'yesterday', patterns: ['yesterday', "yesterday's", 'yesterdays'] },
  { value: 'this_week', patterns: ['this week', 'current week', 'weekly'] },
  { value: 'last_month', patterns: ['last month', 'previous month', 'prior month'] },
  { value: 'this_month', patterns: ['this month', 'current month', 'monthly'] },
  { value: 'last_30_days', patterns: ['last 30 days', 'past 30 days', '30 days', '30d'] },
  { value: 'last_90_days', patterns: ['last 90 days', 'past 90 days', '90 days', '90d', 'quarter'] },
];

const DOMAIN_ENTITY_PATTERNS = [
  { value: 'revenue', patterns: ['revenue', 'earnings', 'sales', 'income', 'arr', 'mrr'] },
  { value: 'transactions', patterns: ['transaction', 'transactions', 'payment', 'payments'] },
  { value: 'customers', patterns: ['customer', 'customers', 'client', 'clients', 'retention', 'engagement'] },
  { value: 'reports', patterns: ['report', 'reports', 'export', 'csv', 'pdf'] },
  { value: 'performance', patterns: ['performance', 'bottleneck', 'bottlenecks', 'latency', 'sla'] },
];

const PAYMENT_METHOD_PATTERNS = [
  { value: 'UPI', patterns: ['upi', 'npci'] },
  { value: 'Credit Card', patterns: ['credit card', 'credit', 'cybersource'] },
  { value: 'Debit Card', patterns: ['debit card', 'debit', 'payseal'] },
  { value: 'NEFT', patterns: ['neft', 'wire', 'rbi'] },
  { value: 'Net Banking', patterns: ['net banking', 'netbanking'] },
];

const KNOWN_SEARCH_TERMS = [
  'vertex',
  'nexapay',
  'fincore',
  'metroquick',
  'cloudb2b',
  'groww',
  'cred',
  'lenskart',
  'zerodha',
  'nykaa',
  'freshworks',
  'postman',
  'hdfc',
  'icici',
  'axis',
  'npci',
];

const FOLLOW_UP_CUES = [
  'what about',
  'how about',
  'same for',
  'instead',
  'narrow',
  'filter by',
  'only ',
  'just ',
  'those',
  'that ',
  'also ',
];

const CLARIFICATION_SUGGESTIONS = [
  {
    label: 'Investigate Failed Transactions',
    query: "Investigate today's failed transactions",
    intent: 'TRANSACTION_INVESTIGATION',
  },
  {
    label: 'Monitor Critical Failures',
    query: 'Monitor critical payment failures',
    intent: 'MONITOR_ALERTS',
  },
  {
    label: 'Compare Monthly Performance',
    query: "Compare this month's performance with last month",
    intent: 'REVENUE_COMPARISON',
  },
  {
    label: 'Find Operational Bottlenecks',
    query: 'Find the biggest operational bottlenecks',
    intent: 'OPTIMIZE_BOTTLENECKS',
  },
];

export function normalizeQuery(rawQuery) {
  if (typeof rawQuery !== 'string') return '';
  return rawQuery
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeQuery(normalizedText) {
  if (!normalizedText) return [];
  return normalizedText.split(' ').filter(Boolean);
}

export function extractEntities(normalizedText, tokens, rawOriginal = '') {
  const entities = {};
  const tokenSet = new Set(tokens);

  if (
    URGENCY_PATTERNS.some((pattern) =>
      pattern.includes(' ') ? normalizedText.includes(pattern) : tokenSet.has(pattern)
    )
  ) {
    entities.urgency = 'urgent';
  }

  for (const group of STATUS_ENTITY_PATTERNS) {
    if (group.patterns.some((p) => (p.includes(' ') ? normalizedText.includes(p) : tokenSet.has(p)))) {
      entities.status = group.value;
      break;
    }
  }

  for (const group of PERIOD_ENTITY_PATTERNS) {
    if (group.patterns.some((p) => (p.includes(' ') ? normalizedText.includes(p) : tokenSet.has(p)))) {
      entities.period = group.value;
      break;
    }
  }

  for (const group of DOMAIN_ENTITY_PATTERNS) {
    if (group.patterns.some((p) => (p.includes(' ') ? normalizedText.includes(p) : tokenSet.has(p)))) {
      entities.domain = group.value;
      break;
    }
  }

  for (const group of PAYMENT_METHOD_PATTERNS) {
    if (group.patterns.some((p) => (p.includes(' ') ? normalizedText.includes(p) : tokenSet.has(p)))) {
      entities.paymentMethod = group.value;
      break;
    }
  }

  const txnMatch = rawOriginal.match(/TXN-\d+/i);
  if (txnMatch) {
    entities.searchTerm = txnMatch[0].toUpperCase();
  } else {
    const matchedTerm = KNOWN_SEARCH_TERMS.find((term) => normalizedText.includes(term));
    if (matchedTerm) {
      entities.searchTerm = matchedTerm.charAt(0).toUpperCase() + matchedTerm.slice(1);
    }
  }

  if (
    tokenSet.has('mobile') ||
    tokenSet.has('phone') ||
    normalizedText.includes('mobile screen')
  ) {
    entities.device = 'mobile';
  } else if (tokenSet.has('desktop')) {
    entities.device = 'desktop';
  }

  if (
    tokenSet.has('fastrack') ||
    tokenSet.has('fasttrack') ||
    normalizedText.includes('simple mode')
  ) {
    entities.fastrack = true;
  }

  if (normalizedText.includes('high contrast')) {
    entities.highContrast = true;
  }

  if (normalizedText.includes('large text')) {
    entities.largeText = true;
  }

  return entities;
}

function scoreIntent(def, normalizedText, tokens, entities) {
  const tokenSet = new Set(tokens);
  let score = 0;
  const matchedSignals = [];

  for (const phrase of def.phrases) {
    if (normalizedText.includes(phrase)) {
      score += 0.52;
      matchedSignals.push(phrase);
    }
  }

  let keywordHits = 0;
  for (const kw of def.keywords) {
    if (tokenSet.has(kw)) {
      keywordHits += 1;
      matchedSignals.push(kw);
    }
  }
  score += Math.min(keywordHits * 0.24, 0.56);

  let boostHits = 0;
  for (const bkw of def.domainBoostKeywords) {
    if (tokenSet.has(bkw)) {
      boostHits += 1;
    }
  }
  score += Math.min(boostHits * 0.1, 0.18);

  if (def.id === 'TRANSACTION_INVESTIGATION' && entities.status === 'failed') {
    score += 0.12;
  }
  if (def.id === 'MONITOR_ALERTS' && (tokenSet.has('monitor') || tokenSet.has('watch') || tokenSet.has('alerts'))) {
    score += 0.24;
  }
  if (def.id === 'OPTIMIZE_BOTTLENECKS' && (tokenSet.has('bottleneck') || tokenSet.has('bottlenecks') || tokenSet.has('optimize'))) {
    score += 0.24;
  }
  if (
    (def.id === 'REVENUE_ANALYSIS' || def.id === 'REVENUE_COMPARISON') &&
    entities.domain === 'revenue'
  ) {
    score += 0.08;
  }
  if (
    def.id === 'REVENUE_COMPARISON' &&
    (tokenSet.has('compare') || tokenSet.has('vs') || tokenSet.has('versus'))
  ) {
    score += 0.22;
  }
  if (def.id === 'CUSTOMER_ANALYSIS' && entities.domain === 'customers') {
    score += 0.1;
  }
  if (def.id === 'REPORT_GENERATION' && entities.domain === 'reports') {
    score += 0.22;
  }
  if (def.id === 'SEARCH_WORKSPACE') {
    if (entities.searchTerm) {
      score += 0.52;
    } else if (tokenSet.has('search') || tokenSet.has('lookup')) {
      score += 0.44;
    } else if (
      !tokenSet.has('search') &&
      !tokenSet.has('lookup') &&
      !entities.searchTerm &&
      (tokenSet.has('inactive') || tokenSet.has('bottleneck') || tokenSet.has('bottlenecks'))
    ) {
      // Prevent generic "find" in "find bottlenecks" or "find inactive customers" from hijacking Search
      score -= 0.25;
    }
  }
  if (def.id === 'MOBILE_FOCUS' && entities.device === 'mobile') {
    score += 0.28;
  }
  if (def.id === 'GENERAL_OVERVIEW' && tokenSet.has('overview') && entities.period) {
    score += 0.2;
  }

  return {
    id: def.id,
    rawScore: Math.min(Math.max(score, 0), 0.99),
    matchedSignals: Array.from(new Set(matchedSignals)),
  };
}

function getConfidenceLevel(confidence) {
  if (confidence >= 0.8) return 'high';
  if (confidence >= 0.6) return 'moderate';
  return 'low';
}

function isExpectedCompositePair(topId, secondId, normalizedText) {
  if (topId === 'REVENUE_COMPARISON' && (secondId === 'REVENUE_ANALYSIS' || secondId === 'PERFORMANCE_ANALYSIS')) {
    return normalizedText.includes('compare') || normalizedText.includes('vs') || normalizedText.includes('versus');
  }
  if (topId === 'REPORT_GENERATION' && (secondId === 'PERFORMANCE_ANALYSIS' || secondId === 'REVENUE_ANALYSIS')) {
    return normalizedText.includes('report') || normalizedText.includes('export') || normalizedText.includes('prepare');
  }
  if (topId === 'MONITOR_ALERTS' && secondId === 'TRANSACTION_INVESTIGATION') {
    return normalizedText.includes('monitor') || normalizedText.includes('watch') || normalizedText.includes('alert');
  }
  if (topId === 'OPTIMIZE_BOTTLENECKS' && (secondId === 'SEARCH_WORKSPACE' || secondId === 'PERFORMANCE_ANALYSIS')) {
    return true;
  }
  if (topId === 'GENERAL_OVERVIEW' && (secondId === 'TRANSACTION_INVESTIGATION' || secondId === 'SEARCH_WORKSPACE')) {
    return normalizedText.includes('overview') || normalizedText.includes('dashboard');
  }
  if (topId === 'SEARCH_WORKSPACE' && secondId === 'TRANSACTION_INVESTIGATION') {
    return normalizedText.includes('search') || normalizedText.includes('lookup') || /txn-\d+/i.test(normalizedText);
  }
  return false;
}

/**
 * Resolve follow-up refinements (e.g. "what about yesterday?", "only urgent ones", "filter by UPI")
 * when a previous confirmed/active intent exists in session context.
 */
function tryApplyFollowUpContext(rawQuery, normalizedQuery, tokens, entities, context) {
  const prev = context?.previousIntent;
  if (!prev || !prev.intent || prev.intent === 'AMBIGUOUS' || prev.requiresClarification) {
    return null;
  }

  const looksLikeFollowUp =
    FOLLOW_UP_CUES.some((cue) => normalizedQuery.includes(cue)) ||
    (tokens.length <= 4 &&
      (Boolean(entities.period) ||
        Boolean(entities.urgency) ||
        Boolean(entities.paymentMethod) ||
        Boolean(entities.status) ||
        Boolean(entities.searchTerm)));

  if (!looksLikeFollowUp) return null;

  // Allow follow-up to pivot intent cleanly if user explicitly says "export it" / "compare it"
  const isExportPivot = tokens.includes('export') || tokens.includes('csv') || tokens.includes('report');
  const isComparePivot = tokens.includes('compare') || tokens.includes('versus') || tokens.includes('vs');

  const targetIntentId = isExportPivot
    ? 'REPORT_GENERATION'
    : isComparePivot
      ? 'REVENUE_COMPARISON'
      : prev.intent;

  const targetDef = INTENT_DEFINITIONS[targetIntentId];
  if (!targetDef) return null;

  const mergedEntities = {
    ...(prev.entities || {}),
    ...entities,
  };

  const confidence = 0.86;
  return {
    intent: targetDef.id,
    intentLabel: targetDef.label,
    modeName: targetDef.modeName,
    confidence,
    confidenceLevel: getConfidenceLevel(confidence),
    requiresClarification: false,
    clarificationPrompt: null,
    clarificationOptions: [],
    alternativeIntents: [],
    originalQuery: rawQuery.trim(),
    normalizedQuery,
    entities: mergedEntities,
    matchedSignals: ['follow-up context', ...Object.keys(entities)],
    recommendedWidgets: targetDef.recommendedWidgets,
    recommendedNavigation: targetDef.recommendedNavigation,
    followUpApplied: true,
    inheritedFrom: prev.intentLabel || prev.intent,
    explanation: `${targetDef.explanation} Refined from your previous "${prev.intentLabel}" context.`,
  };
}

export function analyzeIntent(rawQuery, context = {}) {
  const originalQuery = typeof rawQuery === 'string' ? rawQuery.trim() : '';
  const normalizedQuery = normalizeQuery(originalQuery);
  const tokens = tokenizeQuery(normalizedQuery);
  const entities = extractEntities(normalizedQuery, tokens, originalQuery);

  if (!normalizedQuery || tokens.length === 0) {
    return {
      intent: 'AMBIGUOUS',
      intentLabel: 'Clarification Needed',
      modeName: 'Clarify',
      confidence: 0,
      confidenceLevel: 'low',
      requiresClarification: true,
      clarificationPrompt:
        'Please enter what you would like to inspect — for example, failed transactions, monitoring critical alerts, or operational bottlenecks.',
      clarificationOptions: CLARIFICATION_SUGGESTIONS,
      alternativeIntents: [],
      originalQuery,
      normalizedQuery,
      entities,
      matchedSignals: [],
      recommendedWidgets: [],
      recommendedNavigation: [],
      followUpApplied: false,
      explanation: 'No objective was provided to classify.',
    };
  }

  const scored = Object.values(INTENT_DEFINITIONS)
    .map((def) => scoreIntent(def, normalizedQuery, tokens, entities))
    .sort((a, b) => b.rawScore - a.rawScore);

  const top = scored[0];
  const second = scored[1];

  // Check if a low/narrow query is actually a natural follow-up refinement to the previous objective
  if (top.rawScore < 0.72 || tokens.length <= 5) {
    const followUpResult = tryApplyFollowUpContext(
      originalQuery,
      normalizedQuery,
      tokens,
      entities,
      context
    );
    if (followUpResult && (top.rawScore < 0.72 || FOLLOW_UP_CUES.some((c) => normalizedQuery.includes(c)))) {
      return followUpResult;
    }
  }

  let adjustedConfidence = top.rawScore;
  const isCloseConflict =
    second &&
    second.rawScore >= 0.35 &&
    top.rawScore - second.rawScore < 0.16 &&
    !isExpectedCompositePair(top.id, second.id, normalizedQuery);

  if (isCloseConflict) {
    adjustedConfidence =
      second.rawScore >= 0.55
        ? Math.min(adjustedConfidence - 0.35, 0.54)
        : Math.max(0.35, adjustedConfidence - 0.25);
  }

  if (top.rawScore < 0.35) {
    adjustedConfidence = Math.min(adjustedConfidence, 0.42);
  }

  const confidence = Number(Math.min(Math.max(adjustedConfidence, 0), 0.98).toFixed(2));
  const confidenceLevel = getConfidenceLevel(confidence);
  const requiresClarification = confidence < 0.6;

  const topDef = INTENT_DEFINITIONS[top.id];
  const alternativeIntents = scored
    .slice(1, 4)
    .filter((item) => item.rawScore >= 0.2)
    .map((item) => ({
      intent: item.id,
      label: INTENT_DEFINITIONS[item.id].label,
      score: Number(item.rawScore.toFixed(2)),
    }));

  if (requiresClarification) {
    return {
      intent: top.rawScore >= 0.35 ? top.id : 'AMBIGUOUS',
      intentLabel: top.rawScore >= 0.35 ? topDef.label : 'Clarification Needed',
      modeName: 'Clarify',
      confidence,
      confidenceLevel,
      requiresClarification: true,
      clarificationPrompt:
        'Your request could apply to multiple areas. Which workflow would you like to open?',
      clarificationOptions: CLARIFICATION_SUGGESTIONS,
      alternativeIntents,
      originalQuery,
      normalizedQuery,
      entities,
      matchedSignals: top.matchedSignals,
      recommendedWidgets: top.rawScore >= 0.35 ? topDef.recommendedWidgets : [],
      recommendedNavigation: top.rawScore >= 0.35 ? topDef.recommendedNavigation : [],
      followUpApplied: false,
      explanation: isCloseConflict
        ? `Conflicting signals detected between ${topDef.label} and ${INTENT_DEFINITIONS[second.id].label}.`
        : 'The request is too broad to determine a single objective with high confidence.',
    };
  }

  return {
    intent: topDef.id,
    intentLabel: topDef.label,
    modeName: topDef.modeName,
    confidence,
    confidenceLevel,
    requiresClarification: false,
    clarificationPrompt: null,
    clarificationOptions: [],
    alternativeIntents,
    originalQuery,
    normalizedQuery,
    entities,
    matchedSignals: top.matchedSignals,
    recommendedWidgets: topDef.recommendedWidgets,
    recommendedNavigation: topDef.recommendedNavigation,
    followUpApplied: false,
    explanation: topDef.explanation,
  };
}
