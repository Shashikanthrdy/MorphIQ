import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  Eye,
  FolderOpen,
  PinOff,
  RotateCcw,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { TIMEFRAME_OPTIONS, WORKSPACE_OPTIONS } from '../data/workspacePresets';
import { getWidgetById } from '../data/widgetRegistry';
import { clearAllMorphIQStorage } from '../utils/storage';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dropdown,
  EmptyState,
} from '../components/common';

const DENSITY_OPTIONS = [
  { value: 'auto', label: 'Automatic' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'compact', label: 'Compact' },
];

const RATING_BADGE = {
  very_helpful: { label: 'Very Helpful', variant: 'success' },
  helpful: { label: 'Helpful', variant: 'brand' },
  not_helpful: { label: 'Not Helpful', variant: 'danger' },
};

export function PreferencesPage() {
  const {
    preferences,
    updatePreference,
    toggleFastrackMode,
    resetPreferences,
    intentHistory,
    clearIntentHistory,
    personalization,
    workspaceConfig,
    togglePin,
    restoreWidgetById,
    moveWidget,
    resetWidgetCustomization,
    toggleAdaptivePrioritization,
    resetAllPersonalization,
    clearPersonalizationHistory,
    savedWorkspaces,
    saveCurrentWorkspace,
    loadSavedWorkspace,
    deleteSavedWorkspace,
  } = useApp();

  const handleFullReset = () => {
    clearAllMorphIQStorage();
    resetPreferences();
    clearIntentHistory();
    resetAllPersonalization();
  };

  const pinnedIds = personalization.pinnedWidgets || [];
  const hiddenIds = personalization.hiddenWidgets || [];
  const visibleOrder = workspaceConfig?.visibleWidgetIds || [];

  const frequentIntents = Object.entries(personalization.intentCounts || {}).sort(
    (a, b) => b[1] - a[1]
  );

  const recentWidgets = Object.entries(personalization.widgetStats || {}).sort(
    (a, b) => (b[1].interactions || 0) - (a[1].interactions || 0)
  );

  const feedbackHistory = personalization.feedbackHistory || [];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink-primary tracking-tight">
            Settings & Personalization
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Configure workspace behavior, widget preferences, and adaptive learning controls.
          </p>
        </div>
        <Button variant="secondary" leftIcon={RotateCcw} onClick={handleFullReset}>
          Reset All Storage
        </Button>
      </div>

      {/* A. Workspace Preferences */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>A. Workspace Preferences</CardTitle>
            <CardDescription>
              Persisted automatically in LocalStorage across sessions.
            </CardDescription>
          </div>
          <Badge variant="success" dot>
            Auto-saved
          </Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div>
              <div className="text-sm font-medium text-ink-primary">Default Workspace</div>
              <div className="text-xs text-ink-muted">
                Active environment loaded on startup.
              </div>
            </div>
            <Dropdown
              options={WORKSPACE_OPTIONS}
              value={preferences.workspaceId || 'prod-in'}
              onChange={(val) => updatePreference('workspaceId', val)}
              align="right"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div>
              <div className="text-sm font-medium text-ink-primary">Preferred Density</div>
              <div className="text-xs text-ink-muted">
                Automatic density responds to screen size and urgent investigations; manual choices stay fixed.
              </div>
            </div>
            <Dropdown
              options={DENSITY_OPTIONS}
              value={preferences.density}
              onChange={(val) => updatePreference('density', val)}
              align="right"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div>
              <div className="text-sm font-medium text-ink-primary">Default Timeframe</div>
              <div className="text-xs text-ink-muted">
                Default lookback window applied when MorphIQ initializes.
              </div>
            </div>
            <Dropdown
              options={TIMEFRAME_OPTIONS}
              value={preferences.defaultTimeframe}
              onChange={(val) => updatePreference('defaultTimeframe', val)}
              align="right"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div>
              <div className="text-sm font-medium text-ink-primary">Fastrack Mode</div>
              <div className="text-xs text-ink-muted">
                Plain background, minimal controls, and large primary buttons.
              </div>
            </div>
            <Button
              size="sm"
              variant={preferences.fastrackMode ? 'primary' : 'secondary'}
              leftIcon={Zap}
              onClick={toggleFastrackMode}
            >
              {preferences.fastrackMode ? 'Enabled' : 'Disabled'}
            </Button>
          </div>

          <div className="flex items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div>
              <div className="text-sm font-medium text-ink-primary">High-Contrast Mode</div>
              <div className="text-xs text-ink-muted">
                Enforces pure black ink, stronger borders, and high-visibility focus rings.
              </div>
            </div>
            <Button
              size="sm"
              variant={preferences.highContrast ? 'primary' : 'secondary'}
              onClick={() => updatePreference('highContrast', !preferences.highContrast)}
            >
              {preferences.highContrast ? 'Enabled' : 'Disabled'}
            </Button>
          </div>

          <div className="flex items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div>
              <div className="text-sm font-medium text-ink-primary">Large Accessible Text</div>
              <div className="text-xs text-ink-muted">
                Increases base typography scale for readability.
              </div>
            </div>
            <Button
              size="sm"
              variant={preferences.largeText ? 'primary' : 'secondary'}
              onClick={() => updatePreference('largeText', !preferences.largeText)}
            >
              {preferences.largeText ? 'Enabled' : 'Regular'}
            </Button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium text-ink-primary">Smooth Morph Animations</div>
              <div className="text-xs text-ink-muted">
                Enable Framer Motion transitions when reconfiguring views.
              </div>
            </div>
            <Button
              size="sm"
              variant={preferences.animationsEnabled ? 'primary' : 'secondary'}
              onClick={() =>
                updatePreference('animationsEnabled', !preferences.animationsEnabled)
              }
            >
              {preferences.animationsEnabled ? 'Enabled' : 'Disabled'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* B. Widget Preferences */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>B. Widget Preferences</CardTitle>
            <CardDescription>
              Manage pinned widgets, restore hidden widgets, and customize display order.
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="ghost"
            leftIcon={RotateCcw}
            onClick={resetWidgetCustomization}
          >
            Restore Default Arrangement
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Pinned Widgets */}
          <div>
            <div className="text-xs font-semibold text-ink-primary mb-2">
              Pinned Widgets ({pinnedIds.length})
            </div>
            {pinnedIds.length === 0 ? (
              <p className="text-xs text-ink-muted">
                No widgets pinned yet. Pin any widget from the dashboard to keep it visible across intents.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {pinnedIds.map((id) => {
                  const w = getWidgetById(id);
                  return (
                    <Button
                      key={id}
                      size="sm"
                      variant="secondary"
                      leftIcon={PinOff}
                      onClick={() => togglePin(id)}
                    >
                      Unpin {w?.title || id}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hidden Widgets */}
          <div className="pt-4 border-t border-border-subtle">
            <div className="text-xs font-semibold text-ink-primary mb-2">
              Hidden Widgets ({hiddenIds.length})
            </div>
            {hiddenIds.length === 0 ? (
              <p className="text-xs text-ink-muted">No widgets are currently hidden.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {hiddenIds.map((id) => {
                  const w = getWidgetById(id);
                  return (
                    <Button
                      key={id}
                      size="sm"
                      variant="secondary"
                      leftIcon={Eye}
                      onClick={() => restoreWidgetById(id)}
                    >
                      Restore {w?.title || id}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Preferred Widget Order */}
          <div className="pt-4 border-t border-border-subtle">
            <div className="text-xs font-semibold text-ink-primary mb-2">
              Preferred Widget Order
            </div>
            <ul className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface-canvas/50">
              {visibleOrder.map((id, idx) => {
                const w = getWidgetById(id);
                return (
                  <li
                    key={id}
                    className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-ink-primary">
                      {idx + 1}. {w?.title || id}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={idx === 0}
                        leftIcon={ArrowUp}
                        onClick={() => moveWidget(id, 'up')}
                      >
                        Up
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={idx === visibleOrder.length - 1}
                        leftIcon={ArrowDown}
                        onClick={() => moveWidget(id, 'down')}
                      >
                        Down
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* C. Interaction History */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>C. Interaction History</CardTitle>
            <CardDescription>
              Frequently selected intents, recently used widgets, and workspace feedback.
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="ghost"
            leftIcon={Trash2}
            onClick={() => {
              clearPersonalizationHistory();
              clearIntentHistory();
            }}
          >
            Clear History
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-surface-canvas border border-border-subtle">
              <div className="text-xs font-semibold text-ink-primary mb-2">
                Frequently Selected Intents
              </div>
              {frequentIntents.length === 0 ? (
                <p className="text-xs text-ink-muted">No intent activations recorded yet.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {frequentIntents.map(([intentId, count]) => (
                    <li key={intentId} className="flex items-center justify-between">
                      <span className="text-ink-secondary font-mono">{intentId}</span>
                      <Badge variant="brand">{count}x</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-surface-canvas border border-border-subtle">
              <div className="text-xs font-semibold text-ink-primary mb-2">
                Recently Used Widgets
              </div>
              {recentWidgets.length === 0 ? (
                <p className="text-xs text-ink-muted">No widget interactions recorded yet.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {recentWidgets.slice(0, 6).map(([widgetId, stats]) => {
                    const w = getWidgetById(widgetId);
                    return (
                      <li key={widgetId} className="flex items-center justify-between">
                        <span className="text-ink-secondary">{w?.title || widgetId}</span>
                        <Badge variant="neutral">{stats.interactions} interactions</Badge>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-ink-primary mb-2">
              Workspace Feedback History
            </div>
            {feedbackHistory.length === 0 ? (
              <EmptyState
                title="No workspace feedback yet"
                description="Transform the workspace using the Intent Command Bar and rate its usefulness."
              />
            ) : (
              <ul className="divide-y divide-border-subtle">
                {feedbackHistory.slice(0, 8).map((fb) => {
                  const badge = RATING_BADGE[fb.rating] || RATING_BADGE.helpful;
                  return (
                    <li
                      key={fb.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-medium text-ink-primary">{fb.intentLabel}</span>
                        <span className="block text-[11px] text-ink-subtle">
                          {new Date(fb.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {intentHistory.length > 0 && (
            <div className="pt-4 border-t border-border-subtle">
              <div className="text-xs font-semibold text-ink-primary mb-2">
                Recent Natural-Language Queries
              </div>
              <ul className="divide-y divide-border-subtle">
                {intentHistory.slice(0, 6).map((item, index) => (
                  <li
                    key={`${item.originalQuery || item.query}-${index}`}
                    className="py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-ink-primary truncate">
                      {item.originalQuery || item.query}
                    </span>
                    <Badge variant="brand">{item.intentLabel || item.intent}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* D. Personalization Controls */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>D. Personalization Controls</CardTitle>
            <CardDescription>
              Control adaptive prioritization and reset learned workspace behavior.
            </CardDescription>
          </div>
          <Badge variant={personalization.adaptiveEnabled ? 'success' : 'neutral'} dot>
            {personalization.adaptiveEnabled ? 'Learning Active' : 'Paused'}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <div>
              <div className="text-sm font-medium text-ink-primary">
                Adaptive Widget Prioritization
              </div>
              <div className="text-xs text-ink-muted">
                Automatically rank widgets using usage frequency, pinning, and feedback.
              </div>
            </div>
            <Button
              size="sm"
              variant={personalization.adaptiveEnabled ? 'primary' : 'secondary'}
              leftIcon={Sparkles}
              onClick={toggleAdaptivePrioritization}
            >
              {personalization.adaptiveEnabled ? 'Enabled' : 'Disabled'}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={RotateCcw}
              onClick={resetWidgetCustomization}
            >
              Restore Default Widget Arrangement
            </Button>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={Trash2}
              onClick={clearPersonalizationHistory}
            >
              Clear Interaction History
            </Button>
            <Button
              size="sm"
              variant="danger"
              leftIcon={RotateCcw}
              onClick={resetAllPersonalization}
            >
              Reset Personalization
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* E. Saved Workspace Configurations */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>E. Saved Workspace Configurations</CardTitle>
            <CardDescription>
              Save named workspace snapshots (active objective, density, pinned/hidden widgets, and custom order) and reload anytime.
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="primary"
            leftIcon={Bookmark}
            onClick={() => saveCurrentWorkspace(workspaceConfig?.intentLabel)}
          >
            Save Current Layout
          </Button>
        </CardHeader>
        <CardContent>
          {(!savedWorkspaces || savedWorkspaces.length === 0) ? (
            <EmptyState
              icon={Bookmark}
              title="No saved workspace profiles yet"
              description="Adapt your workspace or customize widget order, then click Save Current Layout."
            />
          ) : (
            <ul className="divide-y divide-border-subtle">
              {savedWorkspaces.map((ws) => (
                <li key={ws.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink-primary">{ws.name}</span>
                      <Badge variant="brand" size="sm">{ws.badgeLabel || 'Custom'}</Badge>
                      <Badge variant="neutral" size="sm">{ws.widgetCount} widgets</Badge>
                    </div>
                    <span className="block text-[11px] text-ink-subtle mt-0.5">
                      Saved {new Date(ws.savedAt).toLocaleString()} • Density: {ws.density || 'auto'} • Window: {ws.defaultTimeframe || '30d'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={FolderOpen}
                      onClick={() => loadSavedWorkspace(ws.id)}
                    >
                      Load Workspace
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={Trash2}
                      onClick={() => deleteSavedWorkspace(ws.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
