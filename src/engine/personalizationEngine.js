/**
 * MorphIQ Personalization & Adaptive Learning Engine (Phase 5)
 * Pure, deterministic local algorithms independent of React.
 */

const MAX_FEEDBACK_HISTORY = 30;
const MAX_INTERACTION_LOG = 50;

export function createDefaultPersonalizationState() {
  return {
    adaptiveEnabled: true,
    pinnedWidgets: [],
    hiddenWidgets: [],
    customOrder: [],
    widgetStats: {},
    intentCounts: {},
    feedbackHistory: [],
    interactionLog: [],
  };
}

/**
 * Safely hydrate personalization state from potentially partial or corrupted storage.
 */
export function normalizePersonalizationState(raw) {
  const defaults = createDefaultPersonalizationState();
  if (!raw || typeof raw !== 'object') return defaults;

  return {
    adaptiveEnabled:
      typeof raw.adaptiveEnabled === 'boolean' ? raw.adaptiveEnabled : defaults.adaptiveEnabled,
    pinnedWidgets: Array.isArray(raw.pinnedWidgets) ? raw.pinnedWidgets : [],
    hiddenWidgets: Array.isArray(raw.hiddenWidgets) ? raw.hiddenWidgets : [],
    customOrder: Array.isArray(raw.customOrder) ? raw.customOrder : [],
    widgetStats:
      raw.widgetStats && typeof raw.widgetStats === 'object' ? raw.widgetStats : {},
    intentCounts:
      raw.intentCounts && typeof raw.intentCounts === 'object' ? raw.intentCounts : {},
    feedbackHistory: Array.isArray(raw.feedbackHistory) ? raw.feedbackHistory : [],
    interactionLog: Array.isArray(raw.interactionLog) ? raw.interactionLog : [],
  };
}

function appendLog(log = [], entry) {
  return [entry, ...log].slice(0, MAX_INTERACTION_LOG);
}

export function recordIntentSelection(state, intentId) {
  const safe = normalizePersonalizationState(state);
  if (!intentId || intentId === 'AMBIGUOUS') return safe;

  const prevCount = safe.intentCounts[intentId] || 0;
  return {
    ...safe,
    intentCounts: {
      ...safe.intentCounts,
      [intentId]: prevCount + 1,
    },
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-intent`,
      type: 'intent_selected',
      intentId,
      detail: `Activated ${intentId}`,
      timestamp: new Date().toISOString(),
    }),
  };
}

export function recordWidgetInteraction(state, widgetId, intentId = 'GENERAL_OVERVIEW') {
  const safe = normalizePersonalizationState(state);
  if (!widgetId) return safe;

  const existing = safe.widgetStats[widgetId] || {
    interactions: 0,
    lastUsedAt: null,
    byIntent: {},
  };

  const now = new Date().toISOString();
  return {
    ...safe,
    widgetStats: {
      ...safe.widgetStats,
      [widgetId]: {
        interactions: existing.interactions + 1,
        lastUsedAt: now,
        byIntent: {
          ...existing.byIntent,
          [intentId]: (existing.byIntent[intentId] || 0) + 1,
        },
      },
    },
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-${widgetId}`,
      type: 'widget_interaction',
      widgetId,
      intentId,
      detail: `Interacted with ${widgetId}`,
      timestamp: now,
    }),
  };
}

export function togglePinWidget(state, widgetId) {
  const safe = normalizePersonalizationState(state);
  if (!widgetId) return safe;

  const isPinned = safe.pinnedWidgets.includes(widgetId);
  const nextPinned = isPinned
    ? safe.pinnedWidgets.filter((id) => id !== widgetId)
    : [...safe.pinnedWidgets, widgetId];

  // Pinning a hidden widget automatically restores its visibility
  const nextHidden = isPinned
    ? safe.hiddenWidgets
    : safe.hiddenWidgets.filter((id) => id !== widgetId);

  return {
    ...safe,
    pinnedWidgets: nextPinned,
    hiddenWidgets: nextHidden,
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-pin`,
      type: isPinned ? 'widget_unpinned' : 'widget_pinned',
      widgetId,
      detail: `${isPinned ? 'Unpinned' : 'Pinned'} ${widgetId}`,
      timestamp: new Date().toISOString(),
    }),
  };
}

export function hideWidget(state, widgetId) {
  const safe = normalizePersonalizationState(state);
  if (!widgetId) return safe;

  if (safe.hiddenWidgets.includes(widgetId)) return safe;

  return {
    ...safe,
    hiddenWidgets: [...safe.hiddenWidgets, widgetId],
    pinnedWidgets: safe.pinnedWidgets.filter((id) => id !== widgetId),
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-hide`,
      type: 'widget_hidden',
      widgetId,
      detail: `Hid ${widgetId}`,
      timestamp: new Date().toISOString(),
    }),
  };
}

export function restoreWidget(state, widgetId) {
  const safe = normalizePersonalizationState(state);
  if (!widgetId) return safe;

  return {
    ...safe,
    hiddenWidgets: safe.hiddenWidgets.filter((id) => id !== widgetId),
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-restore`,
      type: 'widget_restored',
      widgetId,
      detail: `Restored ${widgetId}`,
      timestamp: new Date().toISOString(),
    }),
  };
}

export function reorderWidgetList(state, widgetId, direction, visibleOrder = []) {
  const safe = normalizePersonalizationState(state);
  const baseOrder =
    safe.customOrder.length > 0
      ? [...safe.customOrder]
      : [...visibleOrder];

  visibleOrder.forEach((id) => {
    if (!baseOrder.includes(id)) baseOrder.push(id);
  });

  const idx = baseOrder.indexOf(widgetId);
  if (idx === -1) return safe;

  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= baseOrder.length) return safe;

  const nextOrder = [...baseOrder];
  const [moved] = nextOrder.splice(idx, 1);
  nextOrder.splice(targetIdx, 0, moved);

  return {
    ...safe,
    customOrder: nextOrder,
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-reorder`,
      type: 'widget_reordered',
      widgetId,
      detail: `Moved ${widgetId} ${direction}`,
      timestamp: new Date().toISOString(),
    }),
  };
}

export function reorderWidgetByDrop(state, sourceId, targetId, visibleOrder = []) {
  const safe = normalizePersonalizationState(state);
  if (!sourceId || !targetId || sourceId === targetId) return safe;

  const baseOrder =
    safe.customOrder.length > 0
      ? [...safe.customOrder]
      : [...visibleOrder];

  visibleOrder.forEach((id) => {
    if (!baseOrder.includes(id)) baseOrder.push(id);
  });

  const fromIdx = baseOrder.indexOf(sourceId);
  const toIdx = baseOrder.indexOf(targetId);
  if (fromIdx === -1 || toIdx === -1) return safe;

  const nextOrder = [...baseOrder];
  const [moved] = nextOrder.splice(fromIdx, 1);
  nextOrder.splice(toIdx, 0, moved);

  return {
    ...safe,
    customOrder: nextOrder,
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-drag`,
      type: 'widget_reordered',
      widgetId: sourceId,
      detail: `Reordered ${sourceId} before ${targetId}`,
      timestamp: new Date().toISOString(),
    }),
  };
}

export function resetWidgetArrangement(state) {
  const safe = normalizePersonalizationState(state);
  return {
    ...safe,
    pinnedWidgets: [],
    hiddenWidgets: [],
    customOrder: [],
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-reset-arr`,
      type: 'arrangement_reset',
      detail: 'Reset widget arrangement to default',
      timestamp: new Date().toISOString(),
    }),
  };
}

export function recordWorkspaceFeedback(
  state,
  { intentId, intentLabel, rating, widgetIds = [] }
) {
  const safe = normalizePersonalizationState(state);
  const entry = {
    id: `fb-${Date.now()}`,
    intentId: intentId || 'GENERAL_OVERVIEW',
    intentLabel: intentLabel || 'General Overview',
    rating, // 'very_helpful' | 'helpful' | 'not_helpful'
    widgetIds,
    timestamp: new Date().toISOString(),
  };

  return {
    ...safe,
    feedbackHistory: [entry, ...safe.feedbackHistory].slice(0, MAX_FEEDBACK_HISTORY),
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-fb`,
      type: 'workspace_feedback',
      intentId: entry.intentId,
      detail: `Feedback "${rating}" for ${entry.intentLabel}`,
      timestamp: entry.timestamp,
    }),
  };
}

export function recordWorkspaceRestoration(state, restorationType = 'default') {
  const safe = normalizePersonalizationState(state);
  return {
    ...safe,
    interactionLog: appendLog(safe.interactionLog, {
      id: `log-${Date.now()}-restore-ws`,
      type: 'workspace_restored',
      detail: `Restored ${restorationType} workspace`,
      timestamp: new Date().toISOString(),
    }),
  };
}

export function clearInteractionHistory(state) {
  const safe = normalizePersonalizationState(state);
  return {
    ...safe,
    widgetStats: {},
    intentCounts: {},
    feedbackHistory: [],
    interactionLog: [],
  };
}

/**
 * Calculate deterministic preference score for a widget in a given intent context.
 */
export function calculateWidgetScore(
  state,
  widgetId,
  intentId = 'GENERAL_OVERVIEW',
  basePriority = 5,
  isEssential = false
) {
  const safe = normalizePersonalizationState(state);
  // Base score preserves preset ordering (priority 1 -> 50, priority 2 -> 45, etc.)
  let score = Math.max(10, 55 - basePriority * 5);

  if (!safe.adaptiveEnabled) {
    return score;
  }

  // Pinned boost
  if (safe.pinnedWidgets.includes(widgetId)) {
    score += 35;
  }

  // Usage frequency + intent-specific usage
  const stats = safe.widgetStats[widgetId];
  if (stats) {
    const globalBoost = Math.min(stats.interactions * 2, 16);
    const intentHits = stats.byIntent?.[intentId] || 0;
    const intentBoost = Math.min(intentHits * 4, 20);
    score += globalBoost + intentBoost;
  }

  // Feedback influence for this intent + widget combination
  const relevantFeedback = safe.feedbackHistory.filter(
    (fb) => fb.intentId === intentId && fb.widgetIds?.includes(widgetId)
  );
  for (const fb of relevantFeedback) {
    if (fb.rating === 'very_helpful') score += 10;
    else if (fb.rating === 'helpful') score += 5;
    else if (fb.rating === 'not_helpful') {
      // Essential widgets have a floor so negative feedback never buries them completely
      score -= isEssential ? 3 : 10;
    }
  }

  // Sensible bounds
  const minScore = isEssential ? 20 : 0;
  return Math.max(minScore, Math.min(score, 120));
}

/**
 * Apply personalization (pinning, hiding, reordering, adaptive scoring, and
 * evidence-backed explanations) onto a base workspace layout.
 */
export function personalizeWorkspaceConfig(baseConfig, rawState, widgetRegistry) {
  const state = normalizePersonalizationState(rawState);
  const intentId = baseConfig.intentId || 'GENERAL_OVERVIEW';

  // Flatten base layout items with their base priority
  const itemMap = new Map();
  let priorityCursor = 1;
  for (const row of baseConfig.layout || []) {
    for (const item of row.items || []) {
      if (!widgetRegistry[item.widgetId]) continue;
      itemMap.set(item.widgetId, {
        widgetId: item.widgetId,
        spanClass: item.spanClass || widgetRegistry[item.widgetId].defaultSpan || 'col-span-12',
        props: item.props || {},
        basePriority: item.priority ?? priorityCursor,
        isEssential: (item.priority ?? priorityCursor) <= 2,
      });
      priorityCursor += 1;
    }
  }

  // Ensure pinned widgets remain visible even if deprioritized by the intent preset
  const injectedPinned = [];
  for (const pinnedId of state.pinnedWidgets) {
    if (!itemMap.has(pinnedId) && widgetRegistry[pinnedId]) {
      itemMap.set(pinnedId, {
        widgetId: pinnedId,
        spanClass: widgetRegistry[pinnedId].defaultSpan || 'col-span-12 md:col-span-6',
        props: {},
        basePriority: 99,
        isEssential: false,
      });
      injectedPinned.push(pinnedId);
    }
  }

  // Filter out hidden widgets (unless pinned)
  const visibleItems = Array.from(itemMap.values()).filter(
    (item) =>
      state.pinnedWidgets.includes(item.widgetId) ||
      !state.hiddenWidgets.includes(item.widgetId)
  );

  // Score and sort
  const scoredItems = visibleItems.map((item) => ({
    ...item,
    score: calculateWidgetScore(
      state,
      item.widgetId,
      intentId,
      item.basePriority,
      item.isEssential
    ),
  }));

  if (state.customOrder.length > 0) {
    scoredItems.sort((a, b) => {
      const idxA = state.customOrder.indexOf(a.widgetId);
      const idxB = state.customOrder.indexOf(b.widgetId);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return b.score - a.score;
    });
  } else if (state.adaptiveEnabled) {
    scoredItems.sort((a, b) => b.score - a.score);
  }

  const baseOrderIds = Array.from(itemMap.keys());
  const sortedIds = scoredItems.map((i) => i.widgetId);
  const orderUnchanged =
    baseOrderIds.length === sortedIds.length &&
    baseOrderIds.every((id, idx) => id === sortedIds[idx]);

  // Preserve exact preset row spans when no personalization overrides changed the order
  const packedLayout =
    orderUnchanged && injectedPinned.length === 0 && state.hiddenWidgets.length === 0
      ? baseConfig.layout
      : packIntoResponsiveRows(scoredItems);

  // Generate strictly evidence-backed personalization explanations
  const personalizationReasons = buildEvidenceBackedReasons(
    scoredItems,
    injectedPinned,
    state,
    intentId,
    widgetRegistry
  );

  return {
    ...baseConfig,
    layout: packedLayout,
    visibleWidgetIds: scoredItems.map((i) => i.widgetId),
    personalizationReasons,
  };
}

function packIntoResponsiveRows(items) {
  const rows = [];
  let rowIndex = 1;

  for (const item of items) {
    rows.push({
      rowId: `row-p-${rowIndex}-${item.widgetId}`,
      items: [
        {
          widgetId: item.widgetId,
          spanClass: item.spanClass,
          props: item.props,
        },
      ],
    });
    rowIndex += 1;
  }

  // Pair compatible half/third-width consecutive rows into shared 12-column rows
  // when they are not full-width col-span-12-only widgets.
  const mergedRows = [];
  let i = 0;
  while (i < items.length) {
    const current = items[i];
    const next = items[i + 1];
    const isCurrentFull =
      current.spanClass === 'col-span-12' || current.widgetId === 'kpi-summary' || current.widgetId === 'recent-transactions' || current.widgetId === 'report-generator';
    const isNextFull =
      !next ||
      next.spanClass === 'col-span-12' ||
      next.widgetId === 'kpi-summary' ||
      next.widgetId === 'recent-transactions' ||
      next.widgetId === 'report-generator';

    if (!isCurrentFull && !isNextFull) {
      mergedRows.push({
        rowId: `row-merged-${current.widgetId}-${next.widgetId}`,
        items: [
          {
            widgetId: current.widgetId,
            spanClass: 'col-span-12 lg:col-span-6',
            props: current.props,
          },
          {
            widgetId: next.widgetId,
            spanClass: 'col-span-12 lg:col-span-6',
            props: next.props,
          },
        ],
      });
      i += 2;
    } else {
      mergedRows.push({
        rowId: `row-single-${current.widgetId}`,
        items: [
          {
            widgetId: current.widgetId,
            spanClass: 'col-span-12',
            props: current.props,
          },
        ],
      });
      i += 1;
    }
  }

  return mergedRows.length > 0 ? mergedRows : rows;
}

function buildEvidenceBackedReasons(scoredItems, injectedPinned, state, intentId, widgetRegistry) {
  if (!state.adaptiveEnabled) return [];

  const reasons = [];

  for (const pinnedId of injectedPinned) {
    const title = widgetRegistry[pinnedId]?.title || pinnedId;
    reasons.push(`${title} remains visible because you pinned it.`);
  }

  for (const item of scoredItems) {
    if (reasons.length >= 4) break;
    const title = widgetRegistry[item.widgetId]?.title || item.widgetId;

    if (
      state.pinnedWidgets.includes(item.widgetId) &&
      !injectedPinned.includes(item.widgetId)
    ) {
      reasons.push(`${title} is prioritized because you pinned it.`);
      continue;
    }

    const stats = state.widgetStats[item.widgetId];
    const intentHits = stats?.byIntent?.[intentId] || 0;
    if (intentHits >= 2 || (stats?.interactions || 0) >= 3) {
      reasons.push(`${title} is prioritized because you frequently interact with it.`);
      continue;
    }

    const positiveFb = state.feedbackHistory.some(
      (fb) =>
        fb.intentId === intentId &&
        (fb.rating === 'very_helpful' || fb.rating === 'helpful') &&
        fb.widgetIds?.includes(item.widgetId)
    );
    if (positiveFb) {
      reasons.push(`${title} is displayed prominently based on your previous positive feedback.`);
    }
  }

  return reasons;
}
