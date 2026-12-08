import {
  LayoutDashboard,
  TrendingUp,
  ArrowLeftRight,
  Users,
  FileBarChart2,
  Gauge,
  Settings,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../hooks/useApp';
import { WORKSPACE_OPTIONS } from '../../data/workspacePresets';
import { cn } from '../../utils/cn';
import { Badge, Dropdown, Tooltip } from '../common';

const PRIMARY_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'revenue', label: 'Revenue Analytics', icon: TrendingUp },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'performance', label: 'Performance', icon: Gauge },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function NavButton({ item, isActive, isRecommended, isDeemphasized = false, collapsed, onClick }) {
  const Icon = item.icon;
  const keepFullContrast = isActive || isRecommended || item.id === 'settings' || !isDeemphasized;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer',
        isActive
          ? 'text-white'
          : isRecommended
            ? 'bg-navy-800/75 border border-brand-500/30 text-slate-100 hover:bg-navy-800 hover:text-white hover:translate-x-0.5'
            : keepFullContrast
              ? 'text-slate-300 hover:bg-navy-800 hover:text-white hover:translate-x-0.5'
              : 'text-slate-400 opacity-60 hover:opacity-100 hover:bg-navy-800/70 hover:text-white',
        collapsed && 'justify-center px-0 hover:translate-x-0'
      )}
      title={collapsed ? item.label : undefined}
    >
      {isActive && (
        <motion.span
          layoutId={collapsed ? undefined : 'sidebar-active-pill'}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="absolute inset-0 rounded-lg bg-navy-800 -z-0"
          aria-hidden="true"
        />
      )}
      {isActive && (
        <span
          className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-brand-500 z-10"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 flex items-center gap-2.5 min-w-0">
        <Icon
          className={cn(
            'h-4 w-4 shrink-0 transition-all duration-150 group-hover:text-brand-300 group-hover:scale-110',
            isActive || isRecommended ? 'text-brand-300' : 'text-slate-400'
          )}
          aria-hidden="true"
        />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </span>
      {!collapsed && isRecommended && !isActive && (
        <span className="h-1.5 w-1.5 rounded-full bg-brand-400 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}

function SidebarContent({ collapsed, onSelectNav, isMobile = false }) {
  const {
    activeNav,
    setActiveNav,
    preferences,
    updatePreference,
    setMobileSidebarOpen,
    workspaceConfig,
    restoreDefaultWorkspace,
  } = useApp();

  const isAdapted = workspaceConfig?.isAdapted;
  const recommendedIds = workspaceConfig?.recommendedNavigation || [];
  const recommendedItems = isAdapted
    ? PRIMARY_NAV_ITEMS.filter((item) => recommendedIds.includes(item.id))
    : [];
  const remainingItems = isAdapted
    ? PRIMARY_NAV_ITEMS.filter((item) => !recommendedIds.includes(item.id))
    : PRIMARY_NAV_ITEMS;

  const handleNavigate = (id) => {
    setActiveNav(id);
    if (isMobile) {
      setMobileSidebarOpen(false);
    }
    onSelectNav?.(id);
  };

  return (
    <div className="flex flex-col h-full bg-navy-900 text-white">
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-navy-800 shrink-0">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center text-white shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="block text-sm font-semibold text-white tracking-tight leading-none">
                MorphIQ
              </span>
              <span className="block text-[11px] text-slate-300 mt-1 leading-none">
                WebMorph Financial Ops
              </span>
            </div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <Tooltip content={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} placement="right">
            <button
              type="button"
              onClick={() => updatePreference('sidebarCollapsed', !collapsed)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 transition-colors cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </Tooltip>
        )}
      </div>

      {/* Workspace Selector */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-2.5 border-b border-navy-800">
          <Dropdown
            options={WORKSPACE_OPTIONS}
            value={preferences.workspaceId || 'prod-in'}
            onChange={(val) => updatePreference('workspaceId', val)}
            surface="dark"
            className="w-full"
          />
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary navigation">
        {isAdapted && recommendedItems.length > 0 && (
          <div className="mb-3 pb-3 border-b border-navy-800 space-y-1">
            {!collapsed && (
              <div className="px-2 pb-1 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-brand-300 uppercase tracking-wider">
                  Task Focus
                </span>
                <Badge variant="brand">Prioritized</Badge>
              </div>
            )}
            {recommendedItems.map((item) => (
              <NavButton
                key={item.id}
                item={item}
                isActive={activeNav === item.id}
                isRecommended
                collapsed={collapsed}
                onClick={() => handleNavigate(item.id)}
              />
            ))}
          </div>
        )}

        {isAdapted && !collapsed && (
          <div className="px-2 pb-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Secondary &amp; Account
          </div>
        )}

        {remainingItems.map((item) => (
          <NavButton
            key={item.id}
            item={item}
            isActive={activeNav === item.id}
            isRecommended={false}
            isDeemphasized={isAdapted}
            collapsed={collapsed}
            onClick={() => handleNavigate(item.id)}
          />
        ))}

        {isAdapted && !collapsed && (
          <button
            type="button"
            onClick={restoreDefaultWorkspace}
            className="mt-2 w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-brand-300 hover:bg-navy-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Default Navigation</span>
          </button>
        )}
      </nav>

      {/* User Profile Section */}
      <div className="p-3 border-t border-navy-800 shrink-0">
        <div
          className={cn(
            'flex items-center gap-2.5 p-2 rounded-xl bg-navy-800 border border-navy-700',
            collapsed && 'justify-center p-1.5'
          )}
        >
          <div className="h-8 w-8 rounded-full bg-brand-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
            S
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate">Shashikanth</div>
              <div className="text-[11px] text-slate-300 truncate">Financial Ops • Admin</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { preferences, effectiveDevice, mobileSidebarOpen, setMobileSidebarOpen } = useApp();
  const collapsed = preferences.sidebarCollapsed;
  const hideDesktopSidebar = preferences.fastrackMode || effectiveDevice === 'mobile';

  return (
    <>
      {!hideDesktopSidebar && (
        <aside
          className={cn(
            'hidden md:flex flex-col border-r border-navy-800 bg-navy-900 transition-all duration-200 shrink-0 sticky top-0 h-screen self-start z-30',
            collapsed ? 'w-[68px]' : 'w-64'
          )}
        >
          <SidebarContent collapsed={collapsed} />
        </aside>
      )}

      <AnimatePresence>
        {mobileSidebarOpen && (
          <div
            className={cn(
              'fixed inset-0 z-50 flex',
              effectiveDevice !== 'mobile' && !preferences.fastrackMode && 'md:hidden'
            )}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-navy-900/50"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-10 w-72 max-w-[85vw] h-full border-r border-navy-800 shadow-modal"
            >
              <SidebarContent collapsed={false} isMobile />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
