import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../../utils/cn';

export function Dropdown({
  options = [],
  value,
  onChange,
  placeholder = 'Select option',
  label,
  icon: Icon,
  align = 'left',
  surface = 'light',
  className,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const isDark = surface === 'dark';

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn('relative inline-block text-left', className)}>
      {label && (
        <span className="block text-xs font-medium text-ink-secondary mb-1.5">{label}</span>
      )}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'inline-flex items-center justify-between gap-2 h-9 px-3 rounded-lg text-sm font-medium border transition-colors duration-150 cursor-pointer w-full min-w-[150px]',
          isDark
            ? 'bg-navy-800 text-white border-navy-700 hover:bg-navy-700'
            : 'bg-surface-card text-ink-primary border-border-subtle shadow-xs hover:bg-surface-subtle hover:border-border-default'
        )}
      >
        <span className="flex items-center gap-2 truncate">
          {Icon && (
            <Icon
              className={cn('h-4 w-4 shrink-0', isDark ? 'text-slate-300' : 'text-ink-muted')}
              aria-hidden="true"
            />
          )}
          <span className={cn(!selectedOption && (isDark ? 'text-slate-400' : 'text-ink-subtle'))}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 transition-transform duration-150',
            isDark ? 'text-slate-300' : 'text-ink-muted',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className={cn(
              'absolute z-40 mt-1.5 min-w-full w-52 liquid-glass border border-border-subtle rounded-xl shadow-popover p-1',
              align === 'right' ? 'right-0' : 'left-0'
            )}
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange?.(option.value);
                      setOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm text-left transition-colors duration-150 cursor-pointer',
                      isSelected
                        ? 'bg-brand-50 text-brand-700 font-medium'
                        : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary'
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 text-brand-600 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
