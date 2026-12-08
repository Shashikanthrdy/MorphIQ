import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  RotateCcw,
  Undo2,
  ArrowRight,
  CheckCircle2,
  Bookmark,
} from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Badge, Button } from '../common';

export function AdaptationExplanation() {
  const {
    workspaceConfig,
    previousWorkspaceConfig,
    restorePreviousWorkspace,
    restoreDefaultWorkspace,
    executeContextualAction,
    saveCurrentWorkspace,
    effectiveDensity,
    effectiveDevice,
    preferences,
  } = useApp();

  const [justSavedKey, setJustSavedKey] = useState(null);

  if (!workspaceConfig?.isAdapted) return null;

  const currentKey = `${workspaceConfig.intentId}-${workspaceConfig.transformedAt || ''}`;
  const isSaved = justSavedKey === currentKey;
  const confidencePct = Math.round((workspaceConfig.confidence || 0) * 100);
  const visibleCount = workspaceConfig.visibleWidgetIds?.length || 0;
  const suppressedCount = workspaceConfig.suppressedWidgetIds?.length || 0;

  return (
    <AnimatePresence>
      <motion.section
        key={currentKey}
        initial={preferences.animationsEnabled ? { opacity: 0, y: -6 } : false}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        aria-label="Workspace adaptation summary"
        className="rounded-2xl border border-brand-200 border-l-4 border-l-brand-600 bg-brand-50/60 p-4 sm:p-5 shadow-xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-700 uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Workspace Adapted
              </span>
              <Badge variant="brand" dot>
                {workspaceConfig.badgeLabel}
              </Badge>
              <Badge variant="success">Confidence: {confidencePct}%</Badge>
              <Badge variant="neutral">
                Layout: {visibleCount} visible / {suppressedCount} hidden
              </Badge>
              <Badge variant="neutral">
                Density: {effectiveDensity === 'compact' ? 'Compact' : 'Comfortable'} •{' '}
                {effectiveDevice.charAt(0).toUpperCase() + effectiveDevice.slice(1)}
              </Badge>
              {workspaceConfig.urgency === 'urgent' && (
                <Badge variant="danger" dot>Urgent priority</Badge>
              )}
            </div>

            <div className="text-sm font-semibold text-ink-primary">
              Objective: {workspaceConfig.intentLabel}
              {workspaceConfig.originalQuery && (
                <span className="font-normal text-ink-muted ml-2 text-xs">
                  (“{workspaceConfig.originalQuery}”)
                </span>
              )}
            </div>

            {workspaceConfig.adaptationChanges?.length > 0 && (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 text-xs text-ink-secondary pt-0.5">
                {workspaceConfig.adaptationChanges.map((change) => (
                  <li key={change} className="flex items-start gap-1.5">
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-brand-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{change}</span>
                  </li>
                ))}
              </ul>
            )}

            {workspaceConfig.personalizationReasons?.length > 0 && (
              <div className="pt-2 mt-1 border-t border-brand-100/80">
                <div className="text-[11px] font-semibold text-brand-700 uppercase tracking-wider mb-1">
                  Personalized for your workflow
                </div>
                <ul className="space-y-1 text-xs text-ink-secondary">
                  {workspaceConfig.personalizationReasons.map((reason) => (
                    <li key={reason} className="flex items-start gap-1.5">
                      <Sparkles
                        className="h-3.5 w-3.5 text-accent-500 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {workspaceConfig.contextualActions?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1.5">
                <span className="text-[11px] font-medium text-ink-muted mr-0.5">
                  Quick actions:
                </span>
                {workspaceConfig.contextualActions.map((action) => (
                  <Button
                    key={action.id}
                    size="sm"
                    variant="secondary"
                    rightIcon={ArrowRight}
                    onClick={() => executeContextualAction(action)}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
            <Button
              size="sm"
              variant={isSaved ? 'secondary' : 'primary'}
              leftIcon={isSaved ? CheckCircle2 : Bookmark}
              onClick={() => {
                saveCurrentWorkspace(workspaceConfig.intentLabel);
                setJustSavedKey(currentKey);
              }}
            >
              {isSaved ? 'Saved to Profiles' : 'Save Workspace'}
            </Button>
            {previousWorkspaceConfig && (
              <Button
                size="sm"
                variant="secondary"
                leftIcon={Undo2}
                onClick={restorePreviousWorkspace}
              >
                Back to Previous Workspace
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              leftIcon={RotateCcw}
              onClick={restoreDefaultWorkspace}
            >
              Restore Default Workspace
            </Button>
          </div>
        </div>
      </motion.section>
    </AnimatePresence>
  );
}
