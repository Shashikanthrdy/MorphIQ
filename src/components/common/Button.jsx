import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const VARIANT_CLASSES = {
  primary:
    'bg-brand-600 text-white border border-brand-600 shadow-xs hover:bg-brand-700 hover:border-brand-700 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-4px_rgba(15,139,141,0.42)] active:translate-y-0 active:scale-[0.97]',
  secondary:
    'bg-surface-card text-ink-primary border border-border-subtle shadow-xs hover:bg-brand-50/70 hover:text-brand-800 hover:border-brand-300 hover:-translate-y-0.5 hover:shadow-card active:translate-y-0 active:scale-[0.97]',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-surface-subtle hover:text-navy-900 active:scale-[0.97]',
  danger:
    'bg-danger-600 text-white border border-danger-600 shadow-xs hover:bg-danger-700 hover:border-danger-700 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-4px_rgba(194,65,59,0.35)] active:translate-y-0 active:scale-[0.97]',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-lg',
  lg: 'h-10 px-4 text-sm gap-2 rounded-xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className,
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        'group inline-flex items-center justify-center font-medium transition-all duration-200 ease-out select-none cursor-pointer',
        'disabled:opacity-50 disabled:pointer-events-none',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
      ) : LeftIcon ? (
        <LeftIcon className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105" aria-hidden="true" />
      ) : null}
      {children && <span>{children}</span>}
      {!loading && RightIcon ? (
        <RightIcon className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
      ) : null}
    </button>
  );
}
