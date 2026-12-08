import { useApp } from '../../hooks/useApp';
import { Sidebar } from '../navigation/Sidebar';
import { Topbar } from './Topbar';
import { cn } from '../../utils/cn';

export function AppShell({ children }) {
  const { preferences } = useApp();
  const isFastrack = preferences.fastrackMode;

  return (
    <div
      className={cn(
        'min-h-screen flex overflow-x-clip',
        isFastrack ? 'bg-white text-ink-primary' : 'bg-surface-canvas text-ink-primary'
      )}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main
          className={cn(
            'flex-1 w-full mx-auto p-4 sm:p-6 lg:p-8',
            isFastrack ? 'max-w-4xl' : 'max-w-7xl'
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
