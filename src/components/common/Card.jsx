import { cn } from '../../utils/cn';

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export function Card({
  children,
  padding = 'md',
  interactive = false,
  className,
  ...props
}) {
  return (
    <div
      className={cn(
        'bg-surface-card border border-border-subtle rounded-2xl shadow-card transition-all duration-200 ease-out hover:border-brand-300 hover:shadow-card-hover',
        interactive && 'hover:-translate-y-1 hover:border-brand-400',
        PADDING_CLASSES[padding] ?? PADDING_CLASSES.md,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className, ...props }) {
  return (
    <div className={cn('flex items-start justify-between gap-4 mb-4', className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className, ...props }) {
  return (
    <h3
      className={cn('text-sm font-semibold text-ink-primary tracking-tight', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ children, className, ...props }) {
  return (
    <p className={cn('text-xs text-ink-muted mt-0.5 leading-relaxed', className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, className, ...props }) {
  return (
    <div className={cn(className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'mt-4 pt-3.5 border-t border-border-subtle flex items-center justify-between gap-3',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
