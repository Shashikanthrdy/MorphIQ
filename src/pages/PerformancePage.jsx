import { ActiveObjectiveBanner } from '../components/intent/ActiveObjectiveBanner';
import { PerformanceOverviewWidget } from '../components/widgets/PerformanceOverviewWidget';
import { NotificationsWidget } from '../components/widgets/NotificationsWidget';
import { StatTile } from '../components/dashboard/StatTile';

export function PerformancePage() {
  return (
    <div className="space-y-6">
      <ActiveObjectiveBanner />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatTile
          label="API Gateway P95 Latency"
          value="142 ms"
          delta="-18 ms"
          deltaVariant="success"
          caption="Across Mumbai & Singapore POPs"
        />
        <StatTile
          label="Webhook Delivery Rate"
          value="99.94%"
          delta="Healthy"
          deltaVariant="success"
          caption="Zero dead-letter backlog"
        />
        <StatTile
          label="Checkout Conversion"
          value="78.6%"
          delta="+2.1%"
          deltaVariant="brand"
          caption="UPI & 1-click card flows"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <PerformanceOverviewWidget />
        <NotificationsWidget />
      </div>
    </div>
  );
}
