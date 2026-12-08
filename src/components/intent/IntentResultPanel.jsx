import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Edit3,
  HelpCircle,
  Layers,
  Sparkles,
  Tag,
  ArrowRight,
  X,
} from 'lucide-react';
import { Badge, Button } from '../common';

const WIDGET_LABELS = {
  'failed-transactions': 'Failed Transactions',
  'live-monitor': 'Live Failure Telemetry',
  'bottleneck-optimizer': 'Bottleneck Optimizer',
  'period-comparison': 'Period Comparison',
  'unified-search': 'Unified Record Search',
  'report-generator': 'Report Export Studio',
  'transaction-distribution': 'Transaction Distribution',
  'recent-transactions': 'Recent Transactions',
  'kpi-summary': 'KPI Summary',
  'revenue-analytics': 'Revenue Analytics',
  'customer-activity': 'Customer Activity',
  'performance-overview': 'Performance Overview',
  notifications: 'Notifications',
};

const PERIOD_LABELS = {
  today: 'Today',
  yesterday: 'Yesterday',
  this_week: 'This Week',
  this_month: 'This Month',
  last_month: 'Last Month',
  last_30_days: 'Last 30 Days',
  last_90_days: 'Last 90 Days',
};

function formatEntityValue(key, value) {
  if (!value) return '';
  if (key === 'period' && PERIOD_LABELS[value]) {
    return PERIOD_LABELS[value];
  }
  if (typeof value === 'boolean') return 'Active';
  return String(value).charAt(0).toUpperCase() + String(value).slice(1).replace(/_/g, ' ');
}

function getConfidenceVariant(confidence) {
  if (confidence >= 0.8) return 'success';
  if (confidence >= 0.6) return 'warning';
  return 'danger';
}

export function IntentResultPanel({
  result,
  onConfirm,
  onEditQuery,
  onSelectSuggestion,
  onDismiss,
}) {
  if (!result || !result.originalQuery) return null;

  const confidencePercent = Math.round((result.confidence || 0) * 100);
  const entityEntries = Object.entries(result.entities || {}).filter(([, val]) => Boolean(val));
  const confidenceVariant = getConfidenceVariant(result.confidence || 0);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${result.originalQuery}-${result.intent}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="mt-4 pt-4 border-t border-border-subtle"
      >
        <div className="rounded-xl border border-border-subtle bg-surface-card p-4 sm:p-5 shadow-xs">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-border-subtle">
            <div className="flex items-start sm:items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 shrink-0">
                {result.requiresClarification ? (
                  <HelpCircle className="h-4 w-4 text-warning-600" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                )}
              </div>
              <div>
                <div className="text-[11px] font-medium text-ink-muted uppercase tracking-wider">
                  Detected Objective
                </div>
                <div className="text-sm sm:text-base font-semibold text-ink-primary">
                  {result.intentLabel}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center">
              <Badge variant={confidenceVariant} size="md" dot>
                Confidence: {confidencePercent}%
              </Badge>
              {result.followUpApplied && (
                <Badge variant="brand" size="md">
                  Follow-Up Context
                </Badge>
              )}
              {result.confirmed && !result.requiresClarification && (
                <Badge variant="brand" size="md">
                  Confirmed
                </Badge>
              )}
              {onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Dismiss intent result"
                  className="p-1 rounded-md text-ink-subtle hover:text-ink-primary hover:bg-surface-subtle transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Clarification Flow (Confidence < 60%) */}
          {result.requiresClarification ? (
            <div className="py-3.5 space-y-3">
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                {result.clarificationPrompt}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {result.clarificationOptions?.map((opt) => (
                  <Button
                    key={opt.label}
                    size="sm"
                    variant="secondary"
                    rightIcon={ArrowRight}
                    onClick={() => onSelectSuggestion?.(opt.query)}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-3.5 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Explanation */}
              <div className="md:col-span-1 space-y-1">
                <div className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
                  Explanation
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  “{result.explanation}”
                </p>
                {result.matchedSignals?.length > 0 && (
                  <div className="pt-1.5 flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-medium text-ink-muted">Matched signals:</span>
                    {result.matchedSignals.slice(0, 4).map((sig) => (
                      <span
                        key={sig}
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-subtle text-ink-secondary"
                      >
                        {sig}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Extracted Entities */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  <span>Extracted Entities</span>
                </div>
                {entityEntries.length === 0 ? (
                  <p className="text-xs text-ink-subtle">No explicit filters detected</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {entityEntries.map(([key, val]) => (
                      <Badge key={key} variant="neutral" size="sm">
                        <span className="capitalize text-ink-muted">{key}:</span>{' '}
                        <strong className="text-ink-primary">
                          {formatEntityValue(key, val)}
                        </strong>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Recommended Components */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  <span>Recommended Components</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.recommendedWidgets?.map((widgetId) => (
                    <Badge key={widgetId} variant="brand" size="sm">
                      {WIDGET_LABELS[widgetId] || widgetId}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer: Actions & Alternative Objectives */}
          <div className="pt-3 border-t border-border-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {!result.requiresClarification && (
                <Button
                  size="sm"
                  variant={result.confirmed ? 'secondary' : 'primary'}
                  leftIcon={CheckCircle2}
                  onClick={onConfirm}
                  disabled={result.confirmed}
                >
                  {result.confirmed ? 'Objective Confirmed' : 'Confirm Objective'}
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                leftIcon={Edit3}
                onClick={onEditQuery}
              >
                Edit Query
              </Button>
            </div>

            {result.alternativeIntents?.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-ink-muted">Alternatives:</span>
                {result.alternativeIntents.map((alt) => (
                  <button
                    key={alt.intent}
                    type="button"
                    onClick={() => onSelectSuggestion?.(`Show ${alt.label.toLowerCase()}`)}
                    className="text-[11px] px-2 py-0.5 rounded-full bg-surface-subtle text-ink-secondary hover:bg-brand-50 hover:text-brand-700 transition-colors cursor-pointer"
                  >
                    {alt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
