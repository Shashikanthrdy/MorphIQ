import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ThumbsDown, ThumbsUp, Sparkles } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Button } from '../common';

const FEEDBACK_OPTIONS = [
  { rating: 'very_helpful', label: 'Very Helpful', icon: Sparkles },
  { rating: 'helpful', label: 'Helpful', icon: ThumbsUp },
  { rating: 'not_helpful', label: 'Not Helpful', icon: ThumbsDown },
];

export function WorkspaceFeedback() {
  const { workspaceConfig, submitWorkspaceFeedback, setActiveNav } = useApp();
  const [submittedKey, setSubmittedKey] = useState(null);

  if (!workspaceConfig?.isAdapted) return null;

  const currentKey = `${workspaceConfig.intentId}-${workspaceConfig.transformedAt || ''}`;
  const hasSubmitted = submittedKey === currentKey;

  const handleRate = (rating) => {
    submitWorkspaceFeedback(rating);
    setSubmittedKey(currentKey);
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={hasSubmitted ? 'submitted' : 'prompt'}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.16 }}
        className="rounded-xl border border-border-subtle bg-surface-card px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
      >
        {hasSubmitted ? (
          <>
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <CheckCircle2 className="h-4 w-4 text-success-600 shrink-0" aria-hidden="true" />
              <span>
                Thanks! Your feedback was saved and will refine future{' '}
                <strong className="text-ink-primary">{workspaceConfig.intentLabel}</strong>{' '}
                layouts.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('settings')}
              className="text-xs font-medium text-brand-600 hover:text-brand-700 cursor-pointer self-start sm:self-center shrink-0"
            >
              Review Feedback History →
            </button>
          </>
        ) : (
          <>
            <span className="text-xs font-medium text-ink-secondary">
              Is this workspace useful for your current task?
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {FEEDBACK_OPTIONS.map((opt) => (
                <Button
                  key={opt.rating}
                  size="sm"
                  variant="secondary"
                  leftIcon={opt.icon}
                  onClick={() => handleRate(opt.rating)}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
