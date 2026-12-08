import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { HeroSection } from '../components/dashboard/HeroSection';
import { IntentBar } from '../components/intent/IntentBar';
import { AdaptationExplanation } from '../components/intent/AdaptationExplanation';
import { WorkspaceFeedback } from '../components/intent/WorkspaceFeedback';
import { DashboardGrid } from '../components/dashboard/DashboardGrid';
import { Button, Card } from '../components/common';

const FASTRACK_SHORTCUTS = [
  { label: 'Investigate Failed Transactions', query: "Investigate today's failed transactions." },
  { label: 'Monitor Critical Failures', query: 'Monitor critical payment failures.' },
  { label: 'Compare Monthly Performance', query: "Compare this month's performance with last month." },
  { label: 'Find Operational Bottlenecks', query: 'Find the biggest operational bottlenecks.' },
  { label: 'Prepare Performance Report', query: 'Prepare a performance report.' },
];

export function OverviewPage() {
  const {
    preferences,
    effectiveDevice,
    effectiveDensity,
    workspaceConfig,
    transactionFilterOverride,
    applyIntent,
    restoreDefaultWorkspace,
  } = useApp();

  const [mobileExpanded, setMobileExpanded] = useState(false);

  const isFastrack = preferences.fastrackMode;
  const isMobile = effectiveDevice === 'mobile';
  const isEssentialFocus = isMobile || workspaceConfig?.deviceFocus === 'mobile';

  // In Fastrack or compact/mobile viewports, prioritize primary rows above the fold and collapse secondary sections
  const primaryLayout = isFastrack
    ? workspaceConfig.layout.slice(0, 1)
    : isEssentialFocus
      ? workspaceConfig.layout.slice(0, 2)
      : workspaceConfig.layout;

  const secondaryMobileRows = isEssentialFocus && !isFastrack ? workspaceConfig.layout.slice(2) : [];

  if (isFastrack) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border-subtle">
          <div>
            <h2 className="text-xl font-bold text-ink-primary">
              {workspaceConfig.isAdapted ? workspaceConfig.pageTitle : 'WebMorph Fastrack'}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              {workspaceConfig.isAdapted
                ? workspaceConfig.pageDescription
                : 'Plain background • Essential controls only'}
            </p>
          </div>
          {workspaceConfig.isAdapted && (
            <Button
              size="sm"
              variant="secondary"
              leftIcon={RotateCcw}
              onClick={restoreDefaultWorkspace}
            >
              Restore Default
            </Button>
          )}
        </div>

        <IntentBar />

        {!workspaceConfig.isAdapted ? (
          <Card padding="md" className="border-2 border-ink-primary">
            <div className="text-xs font-semibold text-ink-primary mb-3">
              Quick 1-Tap Objectives
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FASTRACK_SHORTCUTS.map((item) => (
                <Button
                  key={item.label}
                  size="lg"
                  variant="primary"
                  rightIcon={ArrowRight}
                  onClick={() => applyIntent(item.query)}
                  className="justify-between h-12"
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </Card>
        ) : (
          <DashboardGrid
            layout={primaryLayout}
            density="compact"
            animationsEnabled={false}
            intentKey={`fastrack-${workspaceConfig.intentId}`}
            transactionFilterOverride={transactionFilterOverride}
          />
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={preferences.animationsEnabled ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      <HeroSection />
      <IntentBar />
      <AdaptationExplanation />
      <WorkspaceFeedback />

      <DashboardGrid
        layout={primaryLayout}
        density={effectiveDensity}
        animationsEnabled={preferences.animationsEnabled}
        intentKey={`${workspaceConfig.intentId}-${workspaceConfig.transformedAt || 'default'}`}
        transactionFilterOverride={transactionFilterOverride}
      />

      {secondaryMobileRows.length > 0 && (
        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            aria-expanded={mobileExpanded}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-border-subtle bg-surface-card text-xs font-semibold text-ink-secondary hover:border-brand-300 hover:text-brand-700 transition-colors cursor-pointer"
          >
            <span>
              {mobileExpanded
                ? 'Hide Secondary Sections'
                : `Show Secondary Insights (${secondaryMobileRows.length} collapsed sections)`}
            </span>
            {mobileExpanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {mobileExpanded && (
            <DashboardGrid
              layout={secondaryMobileRows}
              density="compact"
              animationsEnabled={preferences.animationsEnabled}
              intentKey={`mobile-sec-${workspaceConfig.intentId}`}
              transactionFilterOverride={transactionFilterOverride}
            />
          )}
        </div>
      )}
    </motion.div>
  );
}
