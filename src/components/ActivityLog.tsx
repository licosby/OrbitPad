import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import type { ActivityEntry } from '../types/hestia';

interface ActivityLogProps {
  entries: ActivityEntry[];
  onDismissEntry: (id: string) => void;
  localOverride: boolean;
  scopeLabel?: string;
}

export function ActivityLog({
  entries,
  onDismissEntry,
  localOverride,
  scopeLabel,
}: ActivityLogProps) {
  const activeWarnings = entries.filter(
    (entry) => entry.severity === 'warning' && entry.dismissible && !entry.dismissed
  );
  const feedEntries = entries
    .filter(
      (entry) => !(entry.severity === 'warning' && entry.dismissible && !entry.dismissed)
    )
    .slice(0, 3);

  const feedGridCols =
    feedEntries.length >= 3
      ? 'md:grid-cols-3'
      : feedEntries.length === 2
      ? 'md:grid-cols-2'
      : 'md:grid-cols-1';

  return (
    <section
      aria-label="Activity Explainable Log"
      className="flex flex-col gap-2 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] px-4 py-2.5"
    >
      {/* Compact Header Row + Inline Warning Alert */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h2 className="text-[14.5px] font-bold tracking-tight text-charcoal-ink leading-tight whitespace-nowrap">
            {scopeLabel ? `${scopeLabel} Activity` : 'Activity Log'}
          </h2>
          <span className="rounded-full bg-stone-soft border border-stone-border px-2 py-0.5 font-mono text-xs font-semibold text-taupe tabular-nums whitespace-nowrap">
            {entries.length} {entries.length === 1 ? 'event' : 'events'}
          </span>
          {localOverride && (
            <span className="rounded-full bg-amber-warn/20 px-2 py-0.5 text-xs font-semibold text-[#7A4F04] border border-amber-warn/40 whitespace-nowrap">
              Automations Frozen
            </span>
          )}
        </div>

        {/* Inline Attention-Only Warning Pill(s) */}
        {activeWarnings.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeWarnings.map((alert) => (
              <div
                key={alert.id}
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-amber-warn pl-3 pr-1.5 py-1 text-charcoal-ink shadow-[0_2px_6px_rgba(217,155,38,0.28)]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-charcoal-ink" aria-hidden="true" />
                <span className="text-xs font-bold leading-none whitespace-nowrap">
                  {alert.message}
                </span>
                <button
                  type="button"
                  onClick={() => onDismissEntry(alert.id)}
                  className="shrink-0 min-h-[44px] rounded-lg bg-charcoal hover:bg-[#343936] px-3 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Dismiss
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Compact Event-Count-Matched Horizontal Feed (zero empty columns or dead height) */}
      {feedEntries.length === 0 ? (
        activeWarnings.length === 0 && (
          <div className="rounded-xl border border-dashed border-stone-border/80 bg-putty/40 px-3 py-2 text-center text-xs text-taupe">
            {scopeLabel
              ? `No recent local events recorded for ${scopeLabel} yet.`
              : 'No local activity recorded yet.'}
          </div>
        )
      ) : (
        <ul className={`grid grid-cols-1 gap-2 ${feedGridCols}`}>
          {feedEntries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start gap-2 rounded-xl bg-stone-soft/65 border border-stone-border/80 px-2.5 py-2 min-w-0"
            >
              <div className="mt-0.5 shrink-0">
                {entry.severity === 'critical' ? (
                  <ShieldAlert className="h-4 w-4 text-red-alert" aria-hidden="true" />
                ) : entry.severity === 'warning' ? (
                  <AlertTriangle className="h-4 w-4 text-amber-ink" aria-hidden="true" />
                ) : entry.severity === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 text-pine" aria-hidden="true" />
                ) : (
                  <Info className="h-4 w-4 text-cobalt" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-1.5 text-xs leading-snug min-w-0">
                  <span className="font-mono text-xs font-medium text-taupe tabular-nums shrink-0">
                    {entry.timestamp}
                  </span>
                  <span className="font-semibold text-charcoal-ink truncate">
                    {entry.message}
                    {entry.dismissed ? ' · Resolved' : ''}
                  </span>
                </div>
                <p className="text-xs text-taupe leading-snug truncate">
                  {entry.reason}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
