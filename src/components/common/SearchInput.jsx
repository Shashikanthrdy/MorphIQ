import { Search, X } from 'lucide-react';
import { cn } from '../../utils/cn';

export function SearchInput({
  value,
  onChange,
  onClear,
  onSubmit,
  placeholder = 'Search...',
  shortcutHint,
  size = 'md',
  className,
  inputClassName,
  ...props
}) {
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && onSubmit) {
      event.preventDefault();
      onSubmit(value);
    }
    props.onKeyDown?.(event);
  };

  const handleClear = () => {
    onChange?.('');
    onClear?.();
  };

  const heightClass = size === 'sm' ? 'h-8 text-xs' : size === 'lg' ? 'h-11 text-sm' : 'h-9 text-sm';

  return (
    <div
      className={cn(
        'relative flex items-center bg-surface-card border border-border-subtle rounded-xl shadow-xs hover:border-brand-300 hover:shadow-card',
        'focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15 transition-all duration-150',
        heightClass,
        className
      )}
    >
      <Search
        className="h-4 w-4 text-ink-subtle ml-3 shrink-0 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(
          'w-full bg-transparent px-2.5 text-ink-primary placeholder:text-ink-subtle focus:outline-none',
          inputClassName
        )}
        {...props}
      />
      {value ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="mr-2 p-1 rounded-md text-ink-subtle hover:text-ink-primary hover:bg-surface-subtle transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : shortcutHint ? (
        <kbd className="mr-2.5 px-1.5 py-0.5 text-[10px] font-mono font-medium text-ink-muted bg-surface-subtle border border-border-subtle rounded-md select-none">
          {shortcutHint}
        </kbd>
      ) : null}
    </div>
  );
}
