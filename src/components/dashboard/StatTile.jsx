import { Badge, Card } from '../common';

export function StatTile({ label, value, delta, deltaVariant = 'success', caption }) {
  return (
    <Card interactive padding="md">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-ink-muted">{label}</span>
        {delta && <Badge variant={deltaVariant}>{delta}</Badge>}
      </div>
      <div className="mt-2.5 text-2xl font-semibold text-ink-primary tracking-tight tabular-nums">
        {value}
      </div>
      {caption && <p className="mt-1 text-xs text-ink-subtle">{caption}</p>}
    </Card>
  );
}
