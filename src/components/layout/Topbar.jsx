import { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Calendar,
  ChevronRight,
  Menu,
  CheckCheck,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../hooks/useApp';
import { TIMEFRAME_OPTIONS, WORKSPACE_OPTIONS } from '../../data/workspacePresets';
import { Button, Dropdown, LoadingIndicator } from '../common';
import { cn } from '../../utils/cn';

const PAGE_LABELS = {
  overview: 'Overview',
  revenue: 'Revenue Analytics',
  transactions: 'Transactions',
  customers: 'Customers',
  reports: 'Reports',
  performance: 'Performance',
  settings: 'Settings',
};

export function Topbar() {
  const {
    preferences,
    updatePreference,
    toggleFastrackMode,
    effectiveDevice,
    isMorphing,
    activeNav,
    setActiveNav,
    setMobileSidebarOpen,
    workspaceConfig,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const isFastrack = preferences.fastrackMode;
  const isMobile = effectiveDevice === 'mobile';

  const currentWorkspace =
    WORKSPACE_OPTIONS.find((w) => w.value === preferences.workspaceId) ||
    WORKSPACE_OPTIONS[0];
  const currentPageLabel =
    activeNav === 'overview' && workspaceConfig?.isAdapted
      ? workspaceConfig.pageTitle
      : PAGE_LABELS[activeNav] || 'Overview';

  useEffect(() => {
    if (!notifOpen) return undefined;
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  return (
    <header
      className={cn(
        'h-14 px-4 sm:px-6 border-b border-border-subtle flex items-center justify-between gap-3 sticky top-0 z-30 transition-colors duration-200',
        isFastrack ? 'bg-white' : 'liquid-glass'
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Open navigation menu"
          className={cn(
            'p-1.5 rounded-lg text-ink-secondary hover:bg-surface-subtle cursor-pointer',
            !isMobile && !isFastrack && 'md:hidden'
          )}
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          {!isFastrack && !isMobile && (
            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex items-center gap-1 text-[11px] text-ink-muted leading-none mb-1"
            >
              <button
                type="button"
                onClick={() => setActiveNav('overview')}
                className="hover:text-brand-700 transition-colors cursor-pointer"
              >
                {currentWorkspace.label}
              </button>
              <ChevronRight className="h-3 w-3 text-ink-subtle" aria-hidden="true" />
              {workspaceConfig?.isAdapted && (
                <>
                  <span className="px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 font-semibold text-[10px]">
                    {workspaceConfig.badgeLabel}
                  </span>
                  <ChevronRight className="h-3 w-3 text-ink-subtle" aria-hidden="true" />
                </>
              )}
              <span className="text-ink-secondary font-medium">{currentPageLabel}</span>
            </nav>
          )}
          <div className="flex items-center gap-2.5">
            <h1 className="text-sm font-semibold text-navy-900 truncate leading-none">
              {currentPageLabel}
            </h1>
            {isMorphing && (
              <LoadingIndicator
                variant="dots"
                label="Reconfiguring..."
                className="hidden lg:inline-flex"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button
          size="sm"
          variant={isFastrack ? 'primary' : 'secondary'}
          leftIcon={Zap}
          onClick={toggleFastrackMode}
          className={cn(isFastrack && 'bg-ink-primary border-ink-primary hover:bg-slate-800')}
        >
          {isFastrack ? 'Exit Fastrack' : 'Fastrack'}
        </Button>

        {!isFastrack && !isMobile && (
          <Dropdown
            options={TIMEFRAME_OPTIONS}
            value={preferences.defaultTimeframe}
            onChange={(val) => updatePreference('defaultTimeframe', val)}
            icon={Calendar}
            align="right"
          />
        )}

        {!isFastrack && (
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Toggle notifications"
              className="relative h-9 w-9 rounded-lg border border-border-subtle bg-surface-card hover:border-brand-300 hover:bg-brand-50/60 hover:-translate-y-0.5 hover:shadow-xs flex items-center justify-center text-ink-secondary hover:text-brand-700 transition-all duration-150 cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-brand-600 text-white text-[10px] font-semibold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-card border border-border-subtle rounded-2xl shadow-popover overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink-primary">
                      Notifications ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-600 hover:text-brand-700 cursor-pointer"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <ul className="max-h-80 overflow-y-auto divide-y divide-border-subtle">
                    {notifications.map((item) => (
                      <li
                        key={item.id}
                        onClick={() => {
                          markNotificationRead(item.id);
                          if (item.targetNav) setActiveNav(item.targetNav);
                          setNotifOpen(false);
                        }}
                        className={cn(
                          'px-4 py-3 text-xs hover:bg-surface-canvas transition-colors cursor-pointer',
                          !item.read && 'bg-brand-50/30'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-ink-primary">{item.title}</span>
                          {!item.read && (
                            <span className="h-2 w-2 rounded-full bg-brand-600 shrink-0" />
                          )}
                        </div>
                        <p className="text-ink-muted mt-0.5 line-clamp-2">{item.description}</p>
                        <span className="block text-[10px] text-ink-subtle mt-1">
                          {item.timestamp}
                        </span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <button
          type="button"
          onClick={() => setActiveNav('settings')}
          title="Shashikanth — Account & Settings"
          aria-label="Account and Settings for Shashikanth"
          className="h-9 w-9 rounded-full bg-navy-900 text-white text-xs font-semibold flex items-center justify-center shrink-0 cursor-pointer hover:bg-brand-600 hover:ring-2 hover:ring-brand-200 hover:scale-105 transition-all duration-150"
        >
          S
        </button>
      </div>
    </header>
  );
}
