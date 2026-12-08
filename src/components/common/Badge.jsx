import { cn } from '../../utils/cn';

const VARIANT_CLASSES = {
  neutral: 'bg-surface-subtle text-ink-secondary border-border-subtle',
  brand: 'bg-brand-50 text-brand-700 border-brand-200',
  success: 'bg-success-50 text-success-700 border-[#b8dfc8]',
  warning: 'bg-warning-50 text-warning-700 border-[#f1d58c]',
  danger: 'bg-danger-50 text-danger-700 border-[#f2c1be]',
};

const DOT_CLASSES = {
  neutral: 'bg-ink-muted',
  brand: 'bg-brand-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger: 'bg-danger-500',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px] gap-1.5',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function Badge({
  children,
  variant = 'neutral',
  size = 'sm',
  dot = false,
  className,
  ...props
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border leading-none whitespace-nowrap',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral,
        SIZE_CLASSES[size] || SIZE_CLASSES.sm,
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full shrink-0',
            DOT_CLASSES[variant] || DOT_CLASSES.neutral
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
