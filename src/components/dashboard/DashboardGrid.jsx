import { lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pin,
  PinOff,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { getWidgetById } from '../../data/widgetRegistry';
import { useApp } from '../../hooks/useApp';
import { cn } from '../../utils/cn';
import { Badge, Button, Tooltip } from '../common';

const WIDGET_COMPONENTS = {
  'failed-transactions': lazy(() => import('../widgets/FailedTransactionsWidget').then((m) => ({ default: m.FailedTransactionsWidget }))),
  'live-monitor': lazy(() => import('../widgets/LiveMonitorWidget').then((m) => ({ default: m.LiveMonitorWidget }))),
  'bottleneck-optimizer': lazy(() => import('../widgets/BottleneckOptimizerWidget').then((m) => ({ default: m.BottleneckOptimizerWidget }))),
  'period-comparison': lazy(() => import('../widgets/PeriodComparisonWidget').then((m) => ({ default: m.PeriodComparisonWidget }))),
  'unified-search': lazy(() => import('../widgets/UnifiedSearchWidget').then((m) => ({ default: m.UnifiedSearchWidget }))),
  'report-generator': lazy(() => import('../widgets/ReportGeneratorWidget').then((m) => ({ default: m.ReportGeneratorWidget }))),
  'kpi-summary': lazy(() => import('../widgets/KpiGridWidget').then((m) => ({ default: m.KpiGridWidget }))),
  'revenue-analytics': lazy(() => import('../widgets/RevenueAnalyticsWidget').then((m) => ({ default: m.RevenueAnalyticsWidget }))),
  'transaction-distribution': lazy(() => import('../widgets/TransactionDistributionWidget').then((m) => ({ default: m.TransactionDistributionWidget }))),
  'recent-transactions': lazy(() => import('../widgets/RecentTransactionsWidget').then((m) => ({ default: m.RecentTransactionsWidget }))),
  'customer-activity': lazy(() => import('../widgets/CustomerActivityWidget').then((m) => ({ default: m.CustomerActivityWidget }))),
  'performance-overview': lazy(() => import('../widgets/PerformanceOverviewWidget').then((m) => ({ default: m.PerformanceOverviewWidget }))),
  notifications: lazy(() => import('../widgets/NotificationsWidget').then((m) => ({ default: m.NotificationsWidget }))),
};

export function DashboardGrid({
  layout = [],
  density = 'comfortable',
  animationsEnabled = true,
  intentKey = 'default',
  transactionFilterOverride = null,
}) {
  const {
    personalization,
    workspaceConfig,
    togglePin,
    hideWidgetById,
    restoreWidgetById,
    moveWidget,
    resetWidgetCustomization,
    trackWidgetInteraction,
    submitWidgetFeedback,
  } = useApp();

  const gapClass = density === 'compact' ? 'gap-3.5' : 'gap-5';
  const visibleOrder = workspaceConfig?.visibleWidgetIds || [];
  const hiddenIds = personalization?.hiddenWidgets || [];
  const hasCustomizations =
    (personalization?.pinnedWidgets?.length || 0) > 0 ||
    hiddenIds.length > 0 ||
    (personalization?.customOrder?.length || 0) > 0;

  return (
    <div className={cn('space-y-5', density === 'compact' && 'space-y-3.5')}>
      <AnimatePresence mode="popLayout">
        {layout.map((row, rowIdx) => (
          <motion.div
            key={`${intentKey}-${row.rowId}`}
            layout={animationsEnabled}
            initial={animationsEnabled ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={animationsEnabled ? { opacity: 0, y: -6 } : undefined}
            transition={{
              duration: 0.26,
              delay: animationsEnabled ? Math.min(rowIdx * 0.035, 0.14) : 0,
              ease: [0.22, 1, 0.36, 1],
              layout: { type: 'spring', stiffness: 340, damping: 30 },
            }}
            className={cn('grid grid-cols-12', gapClass)}
          >
            {row.items.map(({ widgetId, spanClass, props = {} }) => {
              const widget = getWidgetById(widgetId);
              if (!widget) return null;

              const WidgetComponent = WIDGET_COMPONENTS[widget.id];
              if (!WidgetComponent) return null;
              const isPinned = personalization?.pinnedWidgets?.includes(widget.id);
              const orderIndex = visibleOrder.indexOf(widget.id);
              const canMoveUp = orderIndex > 0;
              const canMoveDown = orderIndex !== -1 && orderIndex < visibleOrder.length - 1;

              const mergedProps = {
                ...props,
                ...(widgetId === 'recent-transactions' && transactionFilterOverride
                  ? { initialStatusFilter: transactionFilterOverride }
                  : {}),
                ...(widgetId === 'kpi-summary' ? { density } : {}),
              };

              return (
                <motion.div
                  key={widget.id}
                  layout={animationsEnabled}
                  transition={{ type: 'spring', stiffness: 340, damping: 30 }}
                  onClick={() => trackWidgetInteraction(widget.id)}
                  className={cn(spanClass, 'group relative')}
                >
                  {/* Widget Customization Bar */}
                  <div className="flex items-center justify-between gap-2 mb-1.5 px-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[11px] font-medium text-ink-subtle truncate">
                        {widget.title}
                      </span>
                      {isPinned && (
                        <Badge variant="brand" size="sm">
                          Pinned
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                      <Tooltip content={isPinned ? 'Unpin widget' : 'Pin widget'} placement="top">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePin(widget.id);
                          }}
                          aria-label={isPinned ? `Unpin ${widget.title}` : `Pin ${widget.title}`}
                          className={cn(
                            'p-1 rounded-md transition-colors cursor-pointer',
                            isPinned
                              ? 'text-brand-600 bg-brand-50'
                              : 'text-ink-subtle hover:text-ink-primary hover:bg-surface-subtle'
                          )}
                        >
                          {isPinned ? (
                            <PinOff className="h-3.5 w-3.5" />
                          ) : (
                            <Pin className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </Tooltip>

                      <Tooltip content="Move up" placement="top">
                        <button
                          type="button"
                          disabled={!canMoveUp}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveWidget(widget.id, 'up');
                          }}
                          aria-label={`Move ${widget.title} up`}
                          className="p-1 rounded-md text-ink-subtle hover:text-ink-primary hover:bg-surface-subtle disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                      </Tooltip>

                      <Tooltip content="Move down" placement="top">
                        <button
                          type="button"
                          disabled={!canMoveDown}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveWidget(widget.id, 'down');
                          }}
                          aria-label={`Move ${widget.title} down`}
                          className="p-1 rounded-md text-ink-subtle hover:text-ink-primary hover:bg-surface-subtle disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </Tooltip>

                      <Tooltip content="Hide widget" placement="top">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            hideWidgetById(widget.id);
                          }}
                          aria-label={`Hide ${widget.title}`}
                          className="p-1 rounded-md text-ink-subtle hover:text-danger-600 hover:bg-danger-50 transition-colors cursor-pointer"
                        >
                          <EyeOff className="h-3.5 w-3.5" />
                        </button>
                      </Tooltip>
                      <Tooltip content="This widget is helpful" placement="top">
                        <button type="button" onClick={(e) => { e.stopPropagation(); submitWidgetFeedback(widget.id, 'helpful'); }} aria-label={`Mark ${widget.title} helpful`} className="p-1 rounded-md text-ink-subtle hover:text-success-700 hover:bg-success-50 transition-colors cursor-pointer"><ThumbsUp className="h-3.5 w-3.5" /></button>
                      </Tooltip>
                      <Tooltip content="This widget is not helpful" placement="top">
                        <button type="button" onClick={(e) => { e.stopPropagation(); submitWidgetFeedback(widget.id, 'not_helpful'); }} aria-label={`Mark ${widget.title} not helpful`} className="p-1 rounded-md text-ink-subtle hover:text-danger-600 hover:bg-danger-50 transition-colors cursor-pointer"><ThumbsDown className="h-3.5 w-3.5" /></button>
                      </Tooltip>
                    </div>
                  </div>

                  <Suspense fallback={<div className="rounded-xl border border-border-subtle bg-surface-card p-4 text-sm text-ink-muted" role="status">Loading {widget.title}…</div>}>
                    <WidgetComponent {...mergedProps} />
                  </Suspense>
                </motion.div>
              );
            })}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Restore Hidden Widgets & Reset Arrangement Bar */}
      {(hiddenIds.length > 0 || hasCustomizations) && (
        <div className="rounded-xl border border-dashed border-border-default bg-surface-card/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {hiddenIds.length > 0 ? (
              <>
                <span className="text-xs font-medium text-ink-muted">Hidden widgets:</span>
                {hiddenIds.map((id) => {
                  const w = getWidgetById(id);
                  return (
                    <Button
                      key={id}
                      size="sm"
                      variant="secondary"
                      leftIcon={Eye}
                      onClick={() => restoreWidgetById(id)}
                    >
                      Restore {w?.title || id}
                    </Button>
                  );
                })}
              </>
            ) : (
              <span className="text-xs text-ink-muted">
                Custom widget arrangement active.
              </span>
            )}
          </div>

          {hasCustomizations && (
            <Button
              size="sm"
              variant="ghost"
              leftIcon={RotateCcw}
              onClick={resetWidgetCustomization}
            >
              Reset Arrangement
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
