export const INTENT_MODES = {
  overview: {
    id: 'overview',
    label: 'Executive Overview',
    description: 'Balanced workspace across revenue, growth, and operational health.',
    accent: 'indigo',
  },
  revenue: {
    id: 'revenue',
    label: 'Revenue & Pipeline',
    description: 'Prioritizes ARR velocity, deal conversion, and segment expansion.',
    accent: 'emerald',
  },
  retention: {
    id: 'retention',
    label: 'Retention & Churn',
    description: 'Surfaces net dollar retention, cohort health, and at-risk accounts.',
    accent: 'amber',
  },
  operations: {
    id: 'operations',
    label: 'Operational Efficiency',
    description: 'Focuses on unit economics, CAC payback, and SLA reliability.',
    accent: 'violet',
  },
};

export const TIMEFRAME_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '12m', label: 'Last 12 months' },
];

export const WORKSPACE_OPTIONS = [
  { value: 'prod-in', label: 'MorphIQ India (Prod)' },
  { value: 'apac-hub', label: 'APAC Settlements' },
  { value: 'sandbox', label: 'Staging Sandbox' },
];

export const WORKSPACE_MULTIPLIERS = {
  'prod-in': { scale: 1, region: 'India (Mumbai / Bengaluru)', growthOffset: 0 },
  'apac-hub': { scale: 1.35, region: 'APAC (Singapore / Tokyo)', growthOffset: 2.4 },
  sandbox: { scale: 0.15, region: 'Staging Test Environment', growthOffset: -4.2 },
};

export function getWorkspaceProfile(workspaceId = 'prod-in') {
  return WORKSPACE_MULTIPLIERS[workspaceId] || WORKSPACE_MULTIPLIERS['prod-in'];
}
