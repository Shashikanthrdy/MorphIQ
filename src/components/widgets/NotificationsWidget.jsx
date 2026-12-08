import { useState } from 'react';
import { Bell, CheckCheck, X, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Badge, Button, Card, CardHeader, CardTitle, CardDescription, EmptyState } from '../common';
import { cn } from '../../utils/cn';

export function NotificationsWidget() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    setActiveNav,
  } = useApp();

  const [filter, setFilter] = useState('all');

  const visibleNotifications =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="mb-3">
        <div>
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">Notifications</CardTitle>
            {unreadCount > 0 && <Badge variant="brand">{unreadCount} new</Badge>}
          </div>
          <CardDescription>Real-time system alerts & operational digests</CardDescription>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilter((prev) => (prev === 'all' ? 'unread' : 'all'))}
            className="text-xs font-medium px-2 py-1 rounded-md text-ink-secondary hover:bg-surface-subtle cursor-pointer"
          >
            {filter === 'all' ? 'Unread only' : 'Show all'}
          </button>
          {unreadCount > 0 && (
            <Button
              size="sm"
              variant="ghost"
              leftIcon={CheckCheck}
              onClick={markAllNotificationsRead}
            >
              Mark read
            </Button>
          )}
        </div>
      </CardHeader>

      {visibleNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="No unread notifications in your workspace feed."
        />
      ) : (
        <ul className="space-y-2.5 flex-1">
          {visibleNotifications.map((item) => (
            <li
              key={item.id}
              onClick={() => markNotificationRead(item.id)}
              className={cn(
                'group p-3 rounded-xl border transition-all duration-150 cursor-pointer',
                item.read
                  ? 'bg-surface-canvas/50 border-border-subtle hover:border-brand-300 hover:bg-surface-card'
                  : 'bg-brand-50/45 border-brand-200 hover:border-brand-400 hover:bg-brand-50/75'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={item.variant || 'neutral'} dot>
                      {item.read ? 'Read' : 'New'}
                    </Badge>
                    <span className="text-[11px] text-ink-subtle">{item.timestamp}</span>
                  </div>
                  <p className="text-xs font-semibold text-ink-primary mt-1.5">
                    {item.title}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {item.targetNav && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        markNotificationRead(item.id);
                        setActiveNav(item.targetNav);
                      }}
                      aria-label={`Open ${item.targetNav}`}
                      className="p-1 rounded-md text-ink-muted hover:text-brand-700 hover:bg-brand-50 transition-colors cursor-pointer"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      dismissNotification(item.id);
                    }}
                    aria-label="Dismiss notification"
                    className="p-1 rounded-md text-ink-subtle hover:text-ink-primary hover:bg-surface-subtle transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
