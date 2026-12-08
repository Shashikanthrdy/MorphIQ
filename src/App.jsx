import { lazy, Suspense } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import { useApp } from './hooks/useApp';
import { ErrorBoundary } from './components/common';
import { AppShell } from './components/layout/AppShell';

const OverviewPage = lazy(() => import('./pages/OverviewPage').then((m) => ({ default: m.OverviewPage })));
const RevenuePage = lazy(() => import('./pages/RevenuePage').then((m) => ({ default: m.RevenuePage })));
const TransactionsPage = lazy(() => import('./pages/TransactionsPage').then((m) => ({ default: m.TransactionsPage })));
const CustomersPage = lazy(() => import('./pages/CustomersPage').then((m) => ({ default: m.CustomersPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const PerformancePage = lazy(() => import('./pages/PerformancePage').then((m) => ({ default: m.PerformancePage })));
const PreferencesPage = lazy(() => import('./pages/PreferencesPage').then((m) => ({ default: m.PreferencesPage })));

function AppContent() {
  const { activeNav, preferences } = useApp();

  return (
    <AppShell>
      <Suspense fallback={<div className="p-6 text-sm text-ink-muted" role="status">Loading workspace…</div>}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeNav}
            initial={preferences.animationsEnabled ? { opacity: 0, y: 10, scale: 0.995 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={preferences.animationsEnabled ? { opacity: 0, y: -6 } : undefined}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeNav === 'overview' && <OverviewPage />}
            {activeNav === 'revenue' && <RevenuePage />}
            {activeNav === 'transactions' && <TransactionsPage />}
            {activeNav === 'customers' && <CustomersPage />}
            {activeNav === 'reports' && <ReportsPage />}
            {activeNav === 'performance' && <PerformancePage />}
            {activeNav === 'settings' && <PreferencesPage />}
          </motion.div>
        </AnimatePresence>
      </Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <AppContent />
        </AppProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
