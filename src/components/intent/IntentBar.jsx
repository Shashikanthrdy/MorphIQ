import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Play, RotateCcw, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Badge, Button, Card, LoadingIndicator, SearchInput } from '../common';
import { IntentResultPanel } from './IntentResultPanel';
import { cn } from '../../utils/cn';

const SUGGESTED_PROMPTS = [
  {
    query: "Investigate today's failed transactions.",
    tag: 'Investigate',
  },
  {
    query: 'Monitor critical payment failures.',
    tag: 'Monitor',
  },
  {
    query: "Compare this month's performance with last month.",
    tag: 'Compare',
  },
  {
    query: 'Find the biggest operational bottlenecks.',
    tag: 'Optimize',
  },
  {
    query: 'Prepare a performance report.',
    tag: 'Report',
  },
];

const JUDGE_WALKTHROUGH_SCENARIOS = [
  {
    id: 'overview-today',
    mode: 'Overview',
    query: "Show me an overview of today's transactions.",
    expected: 'Scopes ledger & distribution chart to Today while preserving KPIs.',
  },
  {
    id: 'investigate-failed',
    mode: 'Investigate',
    query: 'Investigate failed transactions from today.',
    expected: 'Elevates 4-stage Failure Investigation + filters ledger to Failed Today.',
  },
  {
    id: 'compare-mom',
    mode: 'Compare',
    query: "Compare this month's performance with last month.",
    expected: 'Switches to Side-by-Side Period Comparison + aligned calendar MoM chart.',
  },
  {
    id: 'monitor-critical',
    mode: 'Monitor',
    query: 'Monitor critical payment failures.',
    expected: 'Activates Live Gateway Telemetry stream, anomalies, & SLA alerts.',
  },
  {
    id: 'optimize-bottlenecks',
    mode: 'Optimize',
    query: 'Find the biggest operational bottlenecks.',
    expected: 'Ranks gateway/account bottlenecks by INR impact with simulated fixes.',
  },
  {
    id: 'prepare-report',
    mode: 'Report',
    query: 'Prepare a performance report.',
    expected: 'Launches Report Export Studio with Executive Brief & CSV downloads.',
  },
  {
    id: 'mobile-essential',
    mode: 'Mobile Priority',
    query: 'Show only the most important information on my mobile screen.',
    expected: 'Switches to compact mobile layout with collapsible secondary sections.',
  },
  {
    id: 'search-vertex',
    mode: 'Search',
    query: 'Search transactions for Vertex Logistics',
    expected: 'Opens Unified Record Search filtered across ledger, customers, & alerts.',
  },
];

export function IntentBar() {
  const {
    activeIntent,
    applyIntent,
    confirmIntent,
    clearActiveIntent,
    restoreDefaultWorkspace,
    workspaceConfig,
    isMorphing,
  } = useApp();

  const [query, setQuery] = useState(activeIntent?.originalQuery || '');
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const inputWrapperRef = useRef(null);

  const handleSubmit = (rawValue) => {
    const targetQuery = rawValue ?? query;
    applyIntent(targetQuery);
  };

  const handleClear = () => {
    setQuery('');
    clearActiveIntent();
  };

  const handleSelectSuggestion = (suggestedText, idx = null) => {
    setQuery(suggestedText);
    if (idx !== null) setScenarioIdx(idx);
    applyIntent(suggestedText);
  };

  const handleRunNextScenario = () => {
    const nextIdx = (scenarioIdx + 1) % JUDGE_WALKTHROUGH_SCENARIOS.length;
    const scenario = JUDGE_WALKTHROUGH_SCENARIOS[nextIdx];
    handleSelectSuggestion(scenario.query, nextIdx);
  };

  const handleEditQuery = () => {
    const inputEl = inputWrapperRef.current?.querySelector('input');
    inputEl?.focus();
    inputEl?.select();
  };

  return (
    <Card padding="md" className="border-border-subtle bg-surface-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-semibold text-navy-900 tracking-tight">
            What would you like to accomplish today?
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isMorphing && <LoadingIndicator variant="bar" label="Reconfiguring" />}
          <button
            type="button"
            onClick={() => setWalkthroughOpen((prev) => !prev)}
            aria-expanded={walkthroughOpen}
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-all duration-150 cursor-pointer',
              walkthroughOpen
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100 hover:border-brand-300'
            )}
          >
            <Play className="h-3 w-3" aria-hidden="true" />
            <span>Interactive Demo (8 Scenarios)</span>
            {walkthroughOpen ? (
              <ChevronUp className="h-3 w-3" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
          <Badge variant="brand" dot>
            Local Semantic NLU
          </Badge>
        </div>
      </div>

      <form
        ref={inputWrapperRef}
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit(query);
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <SearchInput
          value={query}
          onChange={setQuery}
          onClear={handleClear}
          onSubmit={handleSubmit}
          placeholder="Try: 'Monitor critical payment failures' or follow up with 'What about yesterday?'..."
          shortcutHint="Enter"
          size="lg"
          className="flex-1"
          aria-label="What would you like to accomplish today?"
        />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={isMorphing}
          rightIcon={ArrowRight}
        >
          Analyze Intent
        </Button>
      </form>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium text-ink-muted">Quick objectives:</span>
        {SUGGESTED_PROMPTS.map((item) => (
          <motion.button
            key={item.query}
            type="button"
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={() => handleSelectSuggestion(item.query)}
            className="group inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-surface-card border border-border-subtle text-ink-secondary hover:border-brand-400 hover:bg-brand-50 hover:text-brand-800 hover:shadow-card transition-all duration-150 cursor-pointer text-left shadow-xs"
          >
            <span>{item.query}</span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-brand-50 text-brand-700 group-hover:bg-brand-600 group-hover:text-white transition-colors duration-150">
              {item.tag}
            </span>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {walkthroughOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-4 pt-4 border-t border-border-subtle"
          >
            <div className="rounded-xl border border-brand-200 bg-surface-canvas/80 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-navy-900">
                    Guided Intent-Reconfiguration Demo (Live Engine Execution)
                  </div>
                  <p className="text-[11px] text-ink-muted mt-0.5">
                    Click any prompt to run it through the real NLU parser, UI transformer, and adaptive sidebar. Try follow-ups like “What about yesterday?” or “Filter by UPI” afterwards.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {workspaceConfig?.isAdapted && (
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={RotateCcw}
                      onClick={() => {
                        setQuery('');
                        restoreDefaultWorkspace();
                      }}
                    >
                      Restore Default
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="primary"
                    rightIcon={ArrowRight}
                    onClick={handleRunNextScenario}
                  >
                    Run Next Scenario
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5">
                {JUDGE_WALKTHROUGH_SCENARIOS.map((sc, idx) => {
                  const isCurrent = query.trim().toLowerCase() === sc.query.toLowerCase();
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => handleSelectSuggestion(sc.query, idx)}
                      className={cn(
                        'p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between gap-1.5',
                        isCurrent
                          ? 'bg-brand-50 border-brand-400 shadow-xs'
                          : 'bg-surface-card border-border-subtle hover:border-brand-300 hover:shadow-xs'
                      )}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <Badge variant={isCurrent ? 'brand' : 'neutral'} size="sm">
                          {idx + 1}. {sc.mode}
                        </Badge>
                        <ArrowRight className="h-3 w-3 text-ink-subtle" aria-hidden="true" />
                      </div>
                      <div className="text-xs font-semibold text-ink-primary leading-snug">
                        “{sc.query}”
                      </div>
                      <p className="text-[11px] text-ink-muted leading-snug">{sc.expected}</p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-ink-muted">
                <span className="font-medium text-ink-secondary">Try a follow-up query after any command:</span>
                {['What about yesterday?', 'Filter by UPI only', 'Export that as CSV'].map((fu) => (
                  <button
                    key={fu}
                    type="button"
                    onClick={() => handleSelectSuggestion(fu)}
                    className="px-2.5 py-1 rounded-full bg-surface-card border border-border-subtle text-ink-secondary hover:border-brand-300 hover:text-brand-700 transition-colors cursor-pointer"
                  >
                    “{fu}”
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <IntentResultPanel
        result={activeIntent}
        onConfirm={confirmIntent}
        onEditQuery={handleEditQuery}
        onSelectSuggestion={handleSelectSuggestion}
        onDismiss={clearActiveIntent}
      />
    </Card>
  );
}
