import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const SPINNER_SIZES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
};

export function LoadingIndicator({
  variant = 'spinner',
  size = 'md',
  label,
  className,
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-2.5 text-ink-muted', className)}
    >
      {variant === 'spinner' && (
        <Loader2
          className={cn('animate-spin text-brand-600 shrink-0', SPINNER_SIZES[size] || SPINNER_SIZES.md)}
          aria-hidden="true"
        />
      )}

      {(variant === 'dots' || variant === 'bar') && (
        <span
          className="relative h-1.5 w-20 overflow-hidden rounded-full bg-brand-100"
          aria-hidden="true"
        >
          <span className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-brand-600 animate-pulse" />
        </span>
      )}

      {label && <span className="text-xs font-medium text-ink-secondary">{label}</span>}
    </div>
  );
}
