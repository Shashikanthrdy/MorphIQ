import { WIDGET_REGISTRY } from '../data/widgetRegistry';
import { ADAPTIVE_WORKSPACE_PRESETS } from '../data/adaptiveWorkspacePresets';
import { PERIOD_LABELS } from '../utils/dateUtils';
import {
  createDefaultPersonalizationState,
  personalizeWorkspaceConfig,
} from './personalizationEngine';

const PERIOD_TO_TIMEFRAME = {
  last_30_days: '30d',
  last_90_days: '90d',
};

function collectWidgetIds(layout = []) {
  const ids = [];
  for (const row of layout) {
    for (const item of row.items || []) {
      if (WIDGET_REGISTRY[item.widgetId]) {
        ids.push(item.widgetId);
      }
    }
  }
  return ids;
}

const COMPACT_DENSITY_INTENTS = new Set([
  'TRANSACTION_INVESTIGATION',
  'MONITOR_ALERTS',
  'OPTIMIZE_BOTTLENECKS',
  'SEARCH_WORKSPACE',
  'MOBILE_FOCUS',
]);

function getSuppressedWidgetIds(visibleWidgetIds = []) {
  const visibleSet = new Set(visibleWidgetIds);
  return Object.keys(WIDGET_REGISTRY).filter((id) => !visibleSet.has(id));
}

function hasCustomizations(personalizationState) {
  if (!personalizationState) return false;
  return (
    (personalizationState.pinnedWidgets?.length || 0) > 0 ||
    (personalizationState.hiddenWidgets?.length || 0) > 0 ||
    (personalizationState.customOrder?.length || 0) > 0
  );
}

export function createDefaultWorkspaceConfig(personalizationState = null) {
  const preset = ADAPTIVE_WORKSPACE_PRESETS.GENERAL_OVERVIEW;
  const baseConfig = {
    isAdapted: false,
    intentId: 'GENERAL_OVERVIEW',
    intentLabel: 'General Overview',
    confidence: 1,
    originalQuery: '',
    badgeLabel: preset.badgeLabel,
    pageTitle: preset.pageTitle,
    pageDescription: preset.pageDescription,
    recommendedNavigation: preset.recommendedNavigation,
    contextualActions: preset.contextualActions,
    adaptationChanges: preset.adaptationChanges,
    layout: preset.layout,
    visibleWidgetIds: collectWidgetIds(preset.layout),
    suppressedWidgetIds: getSuppressedWidgetIds(collectWidgetIds(preset.layout)),
    recommendedDensity: 'comfortable',
    personalizationReasons: [],
    suggestedTimeframe: null,
    transformedAt: null,
  };

  if (hasCustomizations(personalizationState)) {
    return personalizeWorkspaceConfig(baseConfig, personalizationState, WIDGET_REGISTRY);
  }

  return baseConfig;
}

function enrichLayoutWithEntities(layout, entities = {}) {
  const effectiveSearch = entities.searchTerm || entities.paymentMethod || '';
  const statusCapitalized = entities.status
    ? entities.status.charAt(0).toUpperCase() + entities.status.slice(1)
    : undefined;

  return layout.map((row) => ({
    ...row,
    items: row.items
      .filter((item) => Boolean(WIDGET_REGISTRY[item.widgetId]))
      .map((item) => {
        if (item.widgetId === 'unified-search' && effectiveSearch) {
          return {
            ...item,
            props: {
              ...(item.props || {}),
              initialSearchQuery: effectiveSearch,
            },
          };
        }

        if (
          ['recent-transactions', 'failed-transactions', 'transaction-distribution'].includes(
            item.widgetId
          ) &&
          (entities.status || entities.period || effectiveSearch || entities.urgency)
        ) {
          return {
            ...item,
            props: {
              ...(item.props || {}),
              ...(item.widgetId === 'recent-transactions' && statusCapitalized
                ? { initialStatusFilter: statusCapitalized }
                : {}),
              ...(item.widgetId === 'recent-transactions' && effectiveSearch
                ? { initialSearchQuery: effectiveSearch }
                : {}),
              ...(entities.period ? { initialPeriodFilter: entities.period } : {}),
              ...(entities.urgency === 'urgent' ? { urgentMode: true } : {}),
            },
          };
        }
        return item;
      }),
  }));
}

/**
 * Transform structured intent output + personalization state into a live workspace config.
 */
export function transformUI(intentResult, personalizationState = createDefaultPersonalizationState()) {
  if (!intentResult || intentResult.requiresClarification || intentResult.intent === 'AMBIGUOUS') {
    return null;
  }

  if (!intentResult.confirmed && (intentResult.confidence || 0) < 0.8) {
    return null;
  }

  const intentId = ADAPTIVE_WORKSPACE_PRESETS[intentResult.intent]
    ? intentResult.intent
    : 'GENERAL_OVERVIEW';

  const entities = intentResult.entities || {};
  const hasScopedOverviewEntities =
    intentId === 'GENERAL_OVERVIEW' &&
    Boolean(entities.period || entities.status || entities.paymentMethod);

  if (intentId === 'GENERAL_OVERVIEW' && !hasScopedOverviewEntities) {
    return createDefaultWorkspaceConfig(personalizationState);
  }

  // Scoped Overview (e.g. "Show me an overview of today's transactions.")
  if (intentId === 'GENERAL_OVERVIEW' && hasScopedOverviewEntities) {
    const periodLabel = PERIOD_LABELS[entities.period] || entities.period || 'Active';
    const scopedLayout = enrichLayoutWithEntities(
      [
        {
          rowId: 'row-scoped-txns',
          items: [
            { widgetId: 'recent-transactions', spanClass: 'col-span-12 xl:col-span-8', priority: 1 },
            { widgetId: 'transaction-distribution', spanClass: 'col-span-12 xl:col-span-4', priority: 2 },
          ],
        },
        {
          rowId: 'row-scoped-kpis',
          items: [{ widgetId: 'kpi-summary', spanClass: 'col-span-12', priority: 3 }],
        },
      ],
      entities
    );

    const baseConfig = {
      isAdapted: true,
      intentId: 'GENERAL_OVERVIEW',
      intentLabel: `${periodLabel} Transaction Overview`,
      confidence: intentResult.confidence ?? 0.9,
      originalQuery: intentResult.originalQuery || '',
      badgeLabel: `Overview • ${periodLabel}`,
      pageTitle: `${periodLabel} Transaction Overview`,
      pageDescription: `Executive transaction summary and settlement breakdown scoped to ${periodLabel.toLowerCase()}.`,
      recommendedNavigation: ['overview', 'transactions'],
      contextualActions: [
        { id: 'view-all-txns', label: 'Open Full Transactions', type: 'navigate', target: 'transactions' },
        { id: 'investigate-today-fail', label: 'Filter Failed Only', type: 'filter_status', status: 'Failed' },
      ],
      adaptationChanges: [
        `Transaction ledger and distribution chart promoted and scoped to ${periodLabel}.`,
        'KPI Summary retained below transaction details for volume context.',
        'Sidebar navigation highlights Overview and Transactions.',
      ],
      layout: scopedLayout,
      visibleWidgetIds: collectWidgetIds(scopedLayout),
      suppressedWidgetIds: getSuppressedWidgetIds(collectWidgetIds(scopedLayout)),
      recommendedDensity: entities.urgency === 'urgent' ? 'compact' : 'comfortable',
      personalizationReasons: [],
      urgency: entities.urgency === 'urgent' ? 'urgent' : 'normal',
      suggestedTimeframe: null,
      transformedAt: intentResult.timestamp || new Date().toISOString(),
    };

    return personalizeWorkspaceConfig(baseConfig, personalizationState, WIDGET_REGISTRY);
  }

  const preset = ADAPTIVE_WORKSPACE_PRESETS[intentId];
  const enrichedLayout = enrichLayoutWithEntities(preset.layout, entities);
  const isUrgent = entities.urgency === 'urgent';
  const adaptedLayout =
    isUrgent && intentId === 'TRANSACTION_INVESTIGATION'
      ? enrichedLayout.map((row) => ({
          ...row,
          items: row.items
            .filter((item) => ['failed-transactions', 'recent-transactions'].includes(item.widgetId))
            .map((item) =>
              item.widgetId === 'failed-transactions'
                ? { ...item, spanClass: 'col-span-12', priority: 0 }
                : { ...item, spanClass: 'col-span-12', priority: 1 }
            ),
        }))
      : enrichedLayout;

  const suggestedTimeframe = entities.period
    ? PERIOD_TO_TIMEFRAME[entities.period] || null
    : null;

  const baseConfig = {
    isAdapted: true,
    intentId,
    intentLabel: intentResult.intentLabel || preset.badgeLabel,
    confidence: intentResult.confidence ?? 0.9,
    originalQuery: intentResult.originalQuery || '',
    badgeLabel: preset.badgeLabel,
    pageTitle: preset.pageTitle,
    pageDescription: preset.pageDescription,
    recommendedNavigation: preset.recommendedNavigation,
    contextualActions: preset.contextualActions,
    adaptationChanges: isUrgent
      ? [
          ...preset.adaptationChanges,
          'Urgent request detected; critical diagnostics were expanded and prioritized.',
        ]
      : preset.adaptationChanges,
    layout: adaptedLayout,
    visibleWidgetIds: collectWidgetIds(adaptedLayout),
    suppressedWidgetIds: getSuppressedWidgetIds(collectWidgetIds(adaptedLayout)),
    recommendedDensity:
      isUrgent || COMPACT_DENSITY_INTENTS.has(intentId) ? 'compact' : 'comfortable',
    personalizationReasons: [],
    urgency: isUrgent ? 'urgent' : 'normal',
    deviceFocus: intentId === 'MOBILE_FOCUS' ? 'mobile' : entities.device || null,
    suggestedTimeframe,
    transformedAt: intentResult.timestamp || new Date().toISOString(),
  };

  return personalizeWorkspaceConfig(baseConfig, personalizationState, WIDGET_REGISTRY);
}
