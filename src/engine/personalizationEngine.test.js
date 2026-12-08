import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  const {
    createDefaultPersonalizationState,
    normalizePersonalizationState,
    recordWidgetInteraction,
    togglePinWidget,
    hideWidget,
    restoreWidget,
    reorderWidgetList,
    resetWidgetArrangement,
    recordWorkspaceFeedback,
    calculateWidgetScore,
  } = await vite.ssrLoadModule('/src/engine/personalizationEngine.js');

  const { analyzeIntent } = await vite.ssrLoadModule('/src/engine/intentEngine.js');
  const { transformUI } = await vite.ssrLoadModule('/src/engine/uiTransformationEngine.js');

  // 1. Widget usage increases priority
  {
    let state = createDefaultPersonalizationState();
    const baseScore = calculateWidgetScore(
      state,
      'performance-overview',
      'TRANSACTION_INVESTIGATION',
      5,
      false
    );
    state = recordWidgetInteraction(state, 'performance-overview', 'TRANSACTION_INVESTIGATION');
    state = recordWidgetInteraction(state, 'performance-overview', 'TRANSACTION_INVESTIGATION');
    const boostedScore = calculateWidgetScore(
      state,
      'performance-overview',
      'TRANSACTION_INVESTIGATION',
      5,
      false
    );
    assert.ok(boostedScore > baseScore, 'Widget interactions must increase priority score');
  }

  // 2. Pinning keeps a widget visible even when intent deprioritizes it
  {
    let state = createDefaultPersonalizationState();
    state = togglePinWidget(state, 'revenue-analytics');
    assert.ok(state.pinnedWidgets.includes('revenue-analytics'));

    const intent = analyzeIntent("Investigate today's failed transactions.");
    const workspace = transformUI({ ...intent, confirmed: true }, state);
    assert.ok(
      workspace.visibleWidgetIds.includes('revenue-analytics'),
      'Pinned widget must remain visible in Transaction Investigation'
    );
    assert.ok(
      workspace.personalizationReasons.some((r) => r.includes('Revenue Analytics')),
      'Adaptation explanation must reflect pinned widget'
    );
  }

  // 3. Unpinning removes pinned status
  {
    let state = createDefaultPersonalizationState();
    state = togglePinWidget(state, 'revenue-analytics');
    assert.equal(state.pinnedWidgets.includes('revenue-analytics'), true);
    state = togglePinWidget(state, 'revenue-analytics');
    assert.equal(state.pinnedWidgets.includes('revenue-analytics'), false);
  }

  // 4. Hiding a widget updates visibility
  {
    let state = createDefaultPersonalizationState();
    state = hideWidget(state, 'customer-activity');
    assert.ok(state.hiddenWidgets.includes('customer-activity'));

    const intent = analyzeIntent("Investigate today's failed transactions.");
    const workspace = transformUI({ ...intent, confirmed: true }, state);
    assert.equal(
      workspace.visibleWidgetIds.includes('customer-activity'),
      false,
      'Hidden widget must not appear in transformed layout'
    );
  }

  // 5. Restoring a widget makes it visible
  {
    let state = createDefaultPersonalizationState();
    state = hideWidget(state, 'customer-activity');
    state = restoreWidget(state, 'customer-activity');
    assert.equal(state.hiddenWidgets.includes('customer-activity'), false);

    const intent = analyzeIntent("Investigate today's failed transactions.");
    const workspace = transformUI({ ...intent, confirmed: true }, state);
    assert.ok(workspace.visibleWidgetIds.includes('customer-activity'));
  }

  // 6. Helpful feedback influences prioritization
  {
    let state = createDefaultPersonalizationState();
    const before = calculateWidgetScore(
      state,
      'customer-activity',
      'TRANSACTION_INVESTIGATION',
      4,
      false
    );
    state = recordWorkspaceFeedback(state, {
      intentId: 'TRANSACTION_INVESTIGATION',
      intentLabel: 'Transaction Investigation',
      rating: 'very_helpful',
      widgetIds: ['customer-activity'],
    });
    const after = calculateWidgetScore(
      state,
      'customer-activity',
      'TRANSACTION_INVESTIGATION',
      4,
      false
    );
    assert.ok(after > before, 'Very helpful feedback must boost widget score');
  }

  // 7. Negative feedback reduces non-essential widget priority (without hiding essential widgets)
  {
    let state = createDefaultPersonalizationState();
    const nonEssentialBefore = calculateWidgetScore(
      state,
      'customer-activity',
      'TRANSACTION_INVESTIGATION',
      4,
      false
    );

    state = recordWorkspaceFeedback(state, {
      intentId: 'TRANSACTION_INVESTIGATION',
      intentLabel: 'Transaction Investigation',
      rating: 'not_helpful',
      widgetIds: ['customer-activity', 'failed-transactions'],
    });

    const nonEssentialAfter = calculateWidgetScore(
      state,
      'customer-activity',
      'TRANSACTION_INVESTIGATION',
      4,
      false
    );
    const essentialAfter = calculateWidgetScore(
      state,
      'failed-transactions',
      'TRANSACTION_INVESTIGATION',
      1,
      true
    );

    assert.ok(nonEssentialAfter < nonEssentialBefore, 'Negative feedback reduces non-essential score');
    assert.ok(essentialAfter >= 20, 'Essential widget must keep minimum floor');

    const intent = analyzeIntent("Investigate today's failed transactions.");
    const workspace = transformUI({ ...intent, confirmed: true }, state);
    assert.ok(workspace.visibleWidgetIds.includes('failed-transactions'));
  }

  // 8. Intent-specific preferences work correctly
  {
    let state = createDefaultPersonalizationState();
    state = recordWidgetInteraction(state, 'performance-overview', 'CUSTOMER_ANALYSIS');
    state = recordWidgetInteraction(state, 'performance-overview', 'CUSTOMER_ANALYSIS');

    const custScore = calculateWidgetScore(
      state,
      'performance-overview',
      'CUSTOMER_ANALYSIS',
      2,
      false
    );
    const revScore = calculateWidgetScore(
      state,
      'performance-overview',
      'REVENUE_ANALYSIS',
      2,
      false
    );
    assert.ok(custScore > revScore, 'Intent-specific usage must boost only that intent');
  }

  // 9. Reordering & Resilience (corrupted/partial storage hydration)
  {
    let state = normalizePersonalizationState({ pinnedWidgets: 'corrupted', adaptiveEnabled: null });
    assert.deepEqual(state.pinnedWidgets, []);
    assert.equal(state.adaptiveEnabled, true);

    state = reorderWidgetList(
      state,
      'recent-transactions',
      'up',
      ['failed-transactions', 'transaction-distribution', 'recent-transactions']
    );
    assert.equal(state.customOrder[1], 'recent-transactions');
  }

  // 10. Reset personalization restores defaults & adaptiveEnabled=false uses base priorities
  {
    let state = createDefaultPersonalizationState();
    state = recordWidgetInteraction(state, 'customer-activity', 'TRANSACTION_INVESTIGATION');
    state = recordWidgetInteraction(state, 'customer-activity', 'TRANSACTION_INVESTIGATION');
    state = recordWidgetInteraction(state, 'customer-activity', 'TRANSACTION_INVESTIGATION');
    state = { ...state, adaptiveEnabled: false };

    const intent = analyzeIntent("Investigate today's failed transactions.");
    const workspace = transformUI({ ...intent, confirmed: true }, state);
    assert.equal(
      workspace.visibleWidgetIds[0],
      'failed-transactions',
      'Disabling adaptive prioritization must preserve base preset ordering'
    );
    assert.equal(workspace.personalizationReasons.length, 0);

    state = togglePinWidget(state, 'kpi-summary');
    state = hideWidget(state, 'notifications');
    state = resetWidgetArrangement(state);
    assert.deepEqual(state.pinnedWidgets, []);
    assert.deepEqual(state.hiddenWidgets, []);
    assert.deepEqual(state.customOrder, []);
  }

  console.log('ALL 10 PHASE 5 PERSONALIZATION TESTS PASSED.');
} finally {
  await vite.close();
}
