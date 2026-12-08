import { useState, useCallback, useMemo, useEffect } from 'react';
import { AppContext } from './appContextInstance';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../utils/storage';
import { INTENT_MODES } from '../data/workspacePresets';
import { INITIAL_NOTIFICATIONS } from '../data/notifications';
import { analyzeIntent } from '../engine/intentEngine';
import {
  createDefaultWorkspaceConfig,
  transformUI,
} from '../engine/uiTransformationEngine';
import {
  clearInteractionHistory,
  createDefaultPersonalizationState,
  hideWidget,
  normalizePersonalizationState,
  recordIntentSelection,
  recordWidgetInteraction,
  recordWorkspaceFeedback,
  recordWorkspaceRestoration,
  reorderWidgetList,
  reorderWidgetByDrop,
  resetWidgetArrangement,
  restoreWidget,
  togglePinWidget,
} from '../engine/personalizationEngine';
import {
  exportPerformanceReportCsv,
  exportRevenueReportCsv,
  exportTransactionsReportCsv,
} from '../utils/exportCsv';

const DEFAULT_PREFERENCES = {
  density: 'auto',
  sidebarCollapsed: false,
  animationsEnabled: true,
  fastrackMode: false,
  highContrast: false,
  largeText: false,
  defaultTimeframe: '30d',
  workspaceId: 'prod-in',
};

function detectDeviceCategory() {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  const isTouchDevice =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const isMobileUA =
    typeof navigator !== 'undefined' &&
    /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  if (width < 768 || (isTouchDevice && isMobileUA && width < 900)) {
    return 'mobile';
  }
  if (width < 1024) {
    return 'tablet';
  }
  return 'desktop';
}

const DEFAULT_INTENT = {
  query: '',
  originalQuery: '',
  intent: 'GENERAL_OVERVIEW',
  intentLabel: 'General Overview',
  confidence: 0,
  confidenceLevel: 'low',
  requiresClarification: false,
  clarificationPrompt: null,
  clarificationOptions: [],
  alternativeIntents: [],
  entities: {},
  recommendedWidgets: [],
  recommendedNavigation: [],
  explanation: '',
  confirmed: false,
  modeId: 'overview',
  timestamp: null,
};

const INTENT_TO_MODE_ID = {
  TRANSACTION_INVESTIGATION: 'operations',
  MONITOR_ALERTS: 'operations',
  OPTIMIZE_BOTTLENECKS: 'operations',
  REVENUE_ANALYSIS: 'revenue',
  REVENUE_COMPARISON: 'revenue',
  CUSTOMER_ANALYSIS: 'retention',
  REPORT_GENERATION: 'overview',
  PERFORMANCE_ANALYSIS: 'operations',
  SEARCH_WORKSPACE: 'overview',
  MOBILE_FOCUS: 'overview',
  GENERAL_OVERVIEW: 'overview',
  FASTRACK_TOGGLE: 'overview',
  AMBIGUOUS: 'overview',
};

export function AppProvider({ children }) {
  const [preferences, setPreferences] = useLocalStorage(
    STORAGE_KEYS.PREFERENCES,
    DEFAULT_PREFERENCES
  );
  const [intentHistory, setIntentHistory] = useLocalStorage(
    STORAGE_KEYS.INTENT_HISTORY,
    []
  );
  const [activeIntent, setActiveIntent] = useLocalStorage(
    STORAGE_KEYS.ACTIVE_INTENT,
    DEFAULT_INTENT
  );
  const [rawPersonalization, setPersonalization] = useLocalStorage(
    STORAGE_KEYS.PERSONALIZATION,
    createDefaultPersonalizationState()
  );
  const [savedWorkspaces, setSavedWorkspaces] = useLocalStorage(
    STORAGE_KEYS.SAVED_WORKSPACES,
    []
  );

  const personalization = useMemo(
    () => normalizePersonalizationState(rawPersonalization),
    [rawPersonalization]
  );

  const [activeNav, setActiveNavState] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isMorphing, setIsMorphing] = useState(false);
  const [notifications, setNotifications] = useLocalStorage(
    STORAGE_KEYS.NOTIFICATIONS,
    INITIAL_NOTIFICATIONS
  );
  const [effectiveDevice, setEffectiveDevice] = useState(detectDeviceCategory);

  // Reactive Adapted Intent Snapshot + Restoration Stack (hydrated from persisted activeIntent)
  const [adaptedIntentSnapshot, setAdaptedIntentSnapshot] = useState(() =>
    activeIntent?.confirmed &&
    !activeIntent?.requiresClarification &&
    activeIntent?.intent &&
    activeIntent.intent !== 'GENERAL_OVERVIEW' &&
    activeIntent.intent !== 'AMBIGUOUS'
      ? activeIntent
      : null
  );
  const [previousIntentSnapshot, setPreviousIntentSnapshot] = useState(null);
  const [hasPreviousSnapshot, setHasPreviousSnapshot] = useState(false);
  const [transactionFilterOverride, setTransactionFilterOverride] = useState(null);

  const setActiveNav = useCallback(
    (nextNav) => {
      setActiveNavState((current) => {
        if (
          current !== nextNav &&
          typeof window !== 'undefined' &&
          window.history?.pushState
        ) {
          window.history.pushState(
            { morphiqNav: nextNav, morphiqIntent: adaptedIntentSnapshot || null },
            ''
          );
        }
        return nextNav;
      });
    },
    [adaptedIntentSnapshot]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.history) return undefined;

    if (!window.history.state?.morphiqNav) {
      window.history.replaceState(
        { morphiqNav: activeNav, morphiqIntent: adaptedIntentSnapshot || null },
        ''
      );
    }

    const handlePopState = (event) => {
      setMobileSidebarOpen(false);
      const nextNav = event.state?.morphiqNav || 'overview';
      setActiveNavState(nextNav);
      if (event.state && 'morphiqIntent' in event.state) {
        setAdaptedIntentSnapshot(event.state.morphiqIntent);
      } else {
        setAdaptedIntentSnapshot(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
    // Only register listener once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncDevice = () => setEffectiveDevice(detectDeviceCategory());
    syncDevice();

    const mobileMq = window.matchMedia?.('(max-width: 767px)');
    const tabletMq = window.matchMedia?.('(max-width: 1023px)');

    window.addEventListener('resize', syncDevice);
    window.addEventListener('orientationchange', syncDevice);
    mobileMq?.addEventListener?.('change', syncDevice);
    tabletMq?.addEventListener?.('change', syncDevice);

    return () => {
      window.removeEventListener('resize', syncDevice);
      window.removeEventListener('orientationchange', syncDevice);
      mobileMq?.removeEventListener?.('change', syncDevice);
      tabletMq?.removeEventListener?.('change', syncDevice);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('fastrack-mode', Boolean(preferences.fastrackMode));
    document.documentElement.classList.toggle('high-contrast', Boolean(preferences.highContrast));
    document.documentElement.classList.toggle('large-text', Boolean(preferences.largeText));
  }, [preferences.fastrackMode, preferences.highContrast, preferences.largeText]);

  const workspaceConfig = useMemo(() => {
    if (adaptedIntentSnapshot) {
      return (
        transformUI(adaptedIntentSnapshot, personalization) ||
        createDefaultWorkspaceConfig(personalization)
      );
    }
    return createDefaultWorkspaceConfig(personalization);
  }, [adaptedIntentSnapshot, personalization]);

  const previousWorkspaceConfig = useMemo(() => {
    if (!hasPreviousSnapshot) return null;
    if (previousIntentSnapshot) {
      return transformUI(previousIntentSnapshot, personalization);
    }
    return createDefaultWorkspaceConfig(personalization);
  }, [hasPreviousSnapshot, previousIntentSnapshot, personalization]);

  const updatePreference = useCallback(
    (key, value) => {
      setPreferences((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    [setPreferences]
  );

  const toggleFastrackMode = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      fastrackMode: !prev.fastrackMode,
    }));
  }, [setPreferences]);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
  }, [setPreferences]);

  const applyTransformation = useCallback(
    (intentPayload) => {
      if (intentPayload.intent === 'FASTRACK_TOGGLE') {
        setPreferences((prev) => ({
          ...prev,
          fastrackMode: intentPayload.entities?.fastrack ? true : prev.fastrackMode,
          highContrast: intentPayload.entities?.highContrast ? true : prev.highContrast,
          largeText: intentPayload.entities?.largeText ? true : prev.largeText,
          ...(!intentPayload.entities?.highContrast && !intentPayload.entities?.largeText
            ? { fastrackMode: true }
            : {}),
        }));
        return true;
      }

      const testTransform = transformUI(intentPayload, personalization);
      if (!testTransform) return false;

      setAdaptedIntentSnapshot((current) => {
        setPreviousIntentSnapshot(current);
        setHasPreviousSnapshot(true);
        return intentPayload;
      });
      setTransactionFilterOverride(null);
      setPersonalization((prev) => recordIntentSelection(prev, intentPayload.intent));

      if (testTransform.suggestedTimeframe) {
        setPreferences((prev) => ({
          ...prev,
          defaultTimeframe: testTransform.suggestedTimeframe,
        }));
      }
      if (typeof window !== 'undefined' && window.history?.pushState) {
        window.history.pushState(
          { morphiqNav: 'overview', morphiqIntent: intentPayload },
          ''
        );
      }
      return true;
    },
    [personalization, setPersonalization, setPreferences]
  );

  const applyIntent = useCallback(
    (rawQuery) => {
      const analysis = analyzeIntent(rawQuery, { previousIntent: activeIntent });
      setIsMorphing(true);

      const timestamp = new Date().toISOString();
      const autoConfirmed = analysis.confidence >= 0.6 && !analysis.requiresClarification;
      const nextIntent = {
        query: analysis.originalQuery,
        originalQuery: analysis.originalQuery,
        intent: analysis.intent,
        intentLabel: analysis.intentLabel,
        confidence: analysis.confidence,
        confidenceLevel: analysis.confidenceLevel,
        requiresClarification: analysis.requiresClarification,
        clarificationPrompt: analysis.clarificationPrompt,
        clarificationOptions: analysis.clarificationOptions,
        alternativeIntents: analysis.alternativeIntents,
        entities: analysis.entities,
        recommendedWidgets: analysis.recommendedWidgets,
        recommendedNavigation: analysis.recommendedNavigation,
        matchedSignals: analysis.matchedSignals || [],
        followUpApplied: Boolean(analysis.followUpApplied),
        inheritedFrom: analysis.inheritedFrom || null,
        explanation: analysis.explanation,
        confirmed: autoConfirmed,
        modeId: INTENT_TO_MODE_ID[analysis.intent] || 'overview',
        timestamp,
      };

      setActiveIntent(nextIntent);

      if (analysis.originalQuery) {
        const historyEntry = {
          query: analysis.originalQuery,
          originalQuery: analysis.originalQuery,
          intent: analysis.intent,
          intentLabel: analysis.intentLabel,
          confidence: analysis.confidence,
          entities: analysis.entities,
          timestamp,
          modeId: nextIntent.modeId,
        };

        setIntentHistory((prev) => {
          const filtered = prev.filter(
            (item) =>
              (item.originalQuery || item.query || '').toLowerCase() !==
              analysis.originalQuery.toLowerCase()
          );
          return [historyEntry, ...filtered].slice(0, 10);
        });
      }

      if (autoConfirmed) {
        applyTransformation(nextIntent);
        setActiveNavState('overview');
      }

      window.setTimeout(() => {
        setIsMorphing(false);
      }, 240);

      return nextIntent;
    },
    [activeIntent, setActiveIntent, setIntentHistory, applyTransformation]
  );

  const confirmIntent = useCallback(() => {
    setActiveIntent((prev) => {
      const confirmedPayload = {
        ...prev,
        confirmed: true,
        requiresClarification: false,
      };
      applyTransformation(confirmedPayload);
      return confirmedPayload;
    });
  }, [setActiveIntent, applyTransformation]);

  const clearActiveIntent = useCallback(() => {
    setActiveIntent(DEFAULT_INTENT);
  }, [setActiveIntent]);

  const restorePreviousWorkspace = useCallback(() => {
    if (!hasPreviousSnapshot) return;
    setAdaptedIntentSnapshot(previousIntentSnapshot);
    setPreviousIntentSnapshot(null);
    setHasPreviousSnapshot(false);
    setTransactionFilterOverride(null);
    setPersonalization((prev) => recordWorkspaceRestoration(prev, 'previous'));
  }, [hasPreviousSnapshot, previousIntentSnapshot, setPersonalization]);

  const restoreDefaultWorkspace = useCallback(() => {
    setAdaptedIntentSnapshot((current) => {
      if (current) {
        setPreviousIntentSnapshot(current);
        setHasPreviousSnapshot(true);
      }
      return null;
    });
    setActiveIntent(DEFAULT_INTENT);
    setTransactionFilterOverride(null);
    setActiveNavState('overview');
    setPersonalization((prev) => recordWorkspaceRestoration(prev, 'default'));
  }, [setActiveIntent, setPersonalization]);

  const togglePin = useCallback(
    (widgetId) => {
      setPersonalization((prev) => togglePinWidget(prev, widgetId));
    },
    [setPersonalization]
  );

  const hideWidgetById = useCallback(
    (widgetId) => {
      setPersonalization((prev) => hideWidget(prev, widgetId));
    },
    [setPersonalization]
  );

  const restoreWidgetById = useCallback(
    (widgetId) => {
      setPersonalization((prev) => restoreWidget(prev, widgetId));
    },
    [setPersonalization]
  );

  const moveWidget = useCallback(
    (widgetId, direction) => {
      setPersonalization((prev) =>
        reorderWidgetList(prev, widgetId, direction, workspaceConfig.visibleWidgetIds)
      );
    },
    [setPersonalization, workspaceConfig.visibleWidgetIds]
  );

  const reorderWidgetDragDrop = useCallback(
    (sourceId, targetId) => {
      setPersonalization((prev) =>
        reorderWidgetByDrop(prev, sourceId, targetId, workspaceConfig.visibleWidgetIds)
      );
    },
    [setPersonalization, workspaceConfig.visibleWidgetIds]
  );

  const resetWidgetCustomization = useCallback(() => {
    setPersonalization((prev) => resetWidgetArrangement(prev));
  }, [setPersonalization]);

  const trackWidgetInteraction = useCallback(
    (widgetId) => {
      setPersonalization((prev) =>
        recordWidgetInteraction(prev, widgetId, workspaceConfig.intentId)
      );
    },
    [setPersonalization, workspaceConfig.intentId]
  );

  const submitWorkspaceFeedback = useCallback(
    (rating) => {
      setPersonalization((prev) =>
        recordWorkspaceFeedback(prev, {
          intentId: workspaceConfig.intentId,
          intentLabel: workspaceConfig.intentLabel,
          rating,
          widgetIds: workspaceConfig.visibleWidgetIds,
        })
      );
    },
    [
      setPersonalization,
      workspaceConfig.intentId,
      workspaceConfig.intentLabel,
      workspaceConfig.visibleWidgetIds,
    ]
  );

  const submitWidgetFeedback = useCallback(
    (widgetId, rating) => {
      if (!widgetId) return;
      setPersonalization((prev) =>
        recordWorkspaceFeedback(prev, {
          intentId: workspaceConfig.intentId,
          intentLabel: `${workspaceConfig.intentLabel} (${widgetId})`,
          rating,
          widgetIds: [widgetId],
        })
      );
    },
    [setPersonalization, workspaceConfig.intentId, workspaceConfig.intentLabel]
  );

  const toggleAdaptivePrioritization = useCallback(() => {
    setPersonalization((prev) => ({
      ...normalizePersonalizationState(prev),
      adaptiveEnabled: !normalizePersonalizationState(prev).adaptiveEnabled,
    }));
  }, [setPersonalization]);

  const resetAllPersonalization = useCallback(() => {
    setPersonalization(createDefaultPersonalizationState());
  }, [setPersonalization]);

  const clearPersonalizationHistory = useCallback(() => {
    setPersonalization((prev) => clearInteractionHistory(prev));
  }, [setPersonalization]);

  const executeContextualAction = useCallback(
    (action) => {
      if (!action) return;
      if (action.type === 'navigate' && action.target) {
        setActiveNav(action.target);
        return;
      }
      if (action.type === 'filter_status' && action.status) {
        setTransactionFilterOverride(action.status);
        return;
      }
      if (action.type === 'set_timeframe' && action.timeframe) {
        updatePreference('defaultTimeframe', action.timeframe);
        return;
      }
      if (action.type === 'export_csv') {
        const tf = preferences.defaultTimeframe || '30d';
        if (action.reportType === 'revenue') exportRevenueReportCsv(tf);
        else if (action.reportType === 'transactions') exportTransactionsReportCsv('All');
        else exportPerformanceReportCsv(tf);
      }
    },
    [preferences.defaultTimeframe, updatePreference, setActiveNav]
  );

  const clearIntentHistory = useCallback(() => {
    setIntentHistory([]);
  }, [setIntentHistory]);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, [setNotifications]);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, [setNotifications]);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, [setNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const effectiveDensity = useMemo(() => {
    if (preferences.fastrackMode || effectiveDevice === 'mobile') return 'compact';
    if (preferences.density && preferences.density !== 'auto') return preferences.density;
    if (
      effectiveDevice === 'tablet' ||
      workspaceConfig?.urgency === 'urgent' ||
      workspaceConfig?.recommendedDensity === 'compact'
    ) {
      return 'compact';
    }
    return 'comfortable';
  }, [preferences.fastrackMode, preferences.density, effectiveDevice, workspaceConfig]);

  const saveCurrentWorkspace = useCallback(
    (customName) => {
      const label = (customName || workspaceConfig.intentLabel || 'Custom Layout').trim();
      const snapshot = {
        id: `ws-${Date.now()}`,
        name: label,
        intent: adaptedIntentSnapshot,
        intentLabel: workspaceConfig.intentLabel,
        badgeLabel: workspaceConfig.badgeLabel,
        density: preferences.density,
        defaultTimeframe: preferences.defaultTimeframe,
        pinnedWidgets: personalization.pinnedWidgets || [],
        hiddenWidgets: personalization.hiddenWidgets || [],
        customOrder: personalization.customOrder || [],
        widgetCount: workspaceConfig.visibleWidgetIds?.length || 0,
        savedAt: new Date().toISOString(),
      };
      setSavedWorkspaces((prev) => [snapshot, ...(Array.isArray(prev) ? prev : [])].slice(0, 8));
      return snapshot;
    },
    [
      adaptedIntentSnapshot,
      personalization.customOrder,
      personalization.hiddenWidgets,
      personalization.pinnedWidgets,
      preferences.defaultTimeframe,
      preferences.density,
      setSavedWorkspaces,
      workspaceConfig.badgeLabel,
      workspaceConfig.intentLabel,
      workspaceConfig.visibleWidgetIds,
    ]
  );

  const loadSavedWorkspace = useCallback(
    (workspaceId) => {
      const target = (savedWorkspaces || []).find((w) => w.id === workspaceId);
      if (!target) return;
      setPersonalization((prev) => ({
        ...normalizePersonalizationState(prev),
        pinnedWidgets: target.pinnedWidgets || [],
        hiddenWidgets: target.hiddenWidgets || [],
        customOrder: target.customOrder || [],
      }));
      setPreferences((prev) => ({
        ...prev,
        ...(target.density ? { density: target.density } : {}),
        ...(target.defaultTimeframe ? { defaultTimeframe: target.defaultTimeframe } : {}),
      }));
      if (target.intent) {
        setAdaptedIntentSnapshot(target.intent);
        setActiveIntent(target.intent);
      } else {
        setAdaptedIntentSnapshot(null);
        setActiveIntent(DEFAULT_INTENT);
      }
      setActiveNavState('overview');
    },
    [savedWorkspaces, setActiveIntent, setPersonalization, setPreferences]
  );

  const deleteSavedWorkspace = useCallback(
    (workspaceId) => {
      setSavedWorkspaces((prev) => (Array.isArray(prev) ? prev.filter((w) => w.id !== workspaceId) : []));
    },
    [setSavedWorkspaces]
  );

  const activeMode = INTENT_MODES[activeIntent?.modeId] || INTENT_MODES.overview;

  const value = useMemo(
    () => ({
      preferences,
      updatePreference,
      toggleFastrackMode,
      effectiveDevice,
      effectiveDensity,
      resetPreferences,
      activeIntent,
      activeMode,
      intentHistory,
      applyIntent,
      confirmIntent,
      clearActiveIntent,
      clearIntentHistory,
      workspaceConfig,
      previousWorkspaceConfig,
      restorePreviousWorkspace,
      restoreDefaultWorkspace,
      executeContextualAction,
      transactionFilterOverride,
      personalization,
      togglePin,
      hideWidgetById,
      restoreWidgetById,
      moveWidget,
      reorderWidgetDragDrop,
      resetWidgetCustomization,
      trackWidgetInteraction,
      submitWorkspaceFeedback,
      submitWidgetFeedback,
      toggleAdaptivePrioritization,
      resetAllPersonalization,
      clearPersonalizationHistory,
      savedWorkspaces,
      saveCurrentWorkspace,
      loadSavedWorkspace,
      deleteSavedWorkspace,
      activeNav,
      setActiveNav,
      mobileSidebarOpen,
      setMobileSidebarOpen,
      isMorphing,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      dismissNotification,
    }),
    [
      preferences,
      updatePreference,
      toggleFastrackMode,
      effectiveDevice,
      effectiveDensity,
      resetPreferences,
      activeIntent,
      activeMode,
      intentHistory,
      applyIntent,
      confirmIntent,
      clearActiveIntent,
      clearIntentHistory,
      workspaceConfig,
      previousWorkspaceConfig,
      restorePreviousWorkspace,
      restoreDefaultWorkspace,
      executeContextualAction,
      transactionFilterOverride,
      personalization,
      togglePin,
      hideWidgetById,
      restoreWidgetById,
      moveWidget,
      reorderWidgetDragDrop,
      resetWidgetCustomization,
      trackWidgetInteraction,
      submitWorkspaceFeedback,
      submitWidgetFeedback,
      toggleAdaptivePrioritization,
      resetAllPersonalization,
      clearPersonalizationHistory,
      savedWorkspaces,
      saveCurrentWorkspace,
      loadSavedWorkspace,
      deleteSavedWorkspace,
      activeNav,
      setActiveNav,
      mobileSidebarOpen,
      isMorphing,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      dismissNotification,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
