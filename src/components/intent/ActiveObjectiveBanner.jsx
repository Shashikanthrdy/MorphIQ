import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { PERIOD_LABELS } from '../../utils/dateUtils';
import { Badge, Button } from '../common';

export function ActiveObjectiveBanner() {
  const {
    workspaceConfig,
    activeIntent,
    setActiveNav,
    restoreDefaultWorkspace,
  } = useApp();

  if (!workspaceConfig?.isAdapted) return null;

  const entities = activeIntent?.entities || {};
  const isUrgent = workspaceConfig.urgency === 'urgent';

  return (
    <div
      role="region"
      aria-label="Active objective context"
      className="rounded-xl border border-brand-200 bg-brand-50/50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <Sparkles className="h-4 w-4 text-brand-600 shrink-0" aria-hidden="true" />
        <span className="text-xs font-semibold text-ink-primary">
          Active Objective: {workspaceConfig.intentLabel}
        </span>
        {isUrgent && <Badge variant="danger">Urgent</Badge>}
        {entities.status && (
          <Badge variant="neutral">Status: {entities.status}</Badge>
        )}
        {entities.period && (
          <Badge variant="neutral">
            Period: {PERIOD_LABELS[entities.period] || entities.period}
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Button
          size="sm"
          variant="secondary"
          leftIcon={ArrowLeft}
          onClick={() => setActiveNav('overview')}
        >
          Back to Task Workspace
        </Button>
        <Button
          size="sm"
          variant="ghost"
          leftIcon={RotateCcw}
          onClick={restoreDefaultWorkspace}
        >
          Restore Default
        </Button>
      </div>
    </div>
  );
}
