import { CalendarDays, Download, Plus, RotateCcw, Undo2 } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { WORKSPACE_OPTIONS, getWorkspaceProfile } from '../../data/workspacePresets';
import { getWelcomeHeading } from '../../utils/dateUtils';
import { Badge, Button } from '../common';

const TODAY_LABEL = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(new Date());

export function HeroSection() {
  const {
    preferences,
    setActiveNav,
    workspaceConfig,
    previousWorkspaceConfig,
    restorePreviousWorkspace,
    restoreDefaultWorkspace,
  } = useApp();

  const isAdapted = workspaceConfig?.isAdapted;
  const activeWorkspace =
    WORKSPACE_OPTIONS.find((w) => w.value === preferences.workspaceId) || WORKSPACE_OPTIONS[0];
  const wsProfile = getWorkspaceProfile(preferences.workspaceId);

  return (
    <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-1">
      <div>
        <div className="flex flex-wrap items-center gap-2.5 mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <CalendarDays className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
            {TODAY_LABEL}
          </span>
          <span className="text-border-default">•</span>
          <Badge variant={isAdapted ? 'brand' : 'success'} dot>
            {isAdapted ? workspaceConfig.badgeLabel : `${activeWorkspace.label} • ${wsProfile.region}`}
          </Badge>
        </div>

        <h2 className="text-2xl sm:text-[26px] font-semibold text-ink-primary tracking-tight leading-tight">
          {workspaceConfig?.isAdapted
            ? workspaceConfig.pageTitle
            : getWelcomeHeading()}
        </h2>
        <p className="text-sm text-ink-muted mt-1">
          {workspaceConfig?.pageDescription ||
            'Your business intelligence workspace, intelligently organized.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {isAdapted ? (
          <>
            {previousWorkspaceConfig && (
              <Button
                variant="secondary"
                size="md"
                leftIcon={Undo2}
                onClick={restorePreviousWorkspace}
              >
                Previous Workspace
              </Button>
            )}
            <Button
              variant="primary"
              size="md"
              leftIcon={RotateCcw}
              onClick={restoreDefaultWorkspace}
            >
              Restore Default
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              size="md"
              leftIcon={Download}
              onClick={() => setActiveNav('reports')}
            >
              Export Report
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={Plus}
              onClick={() => setActiveNav('transactions')}
            >
              Inspect Transactions
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
