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
  const feedEntries = entries.filter(
    (entry) => !(entry.severity === 'warning' && entry.dismissible && !entry.dismissed)
  );

  return (
    <section
      aria-label="Activity Explainable Log"
      className="flex flex-col rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-4 h-full"
    >
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="min-w-0">
          <h2 className="text-[17px] font-bold tracking-tight text-charcoal-ink leading-snug">
            {scopeLabel ? `${scopeLabel} Activity` : 'Activity — Explainable Log'}
          </h2>
          <p className="text-[11.5px] text-taupe mt-0.5">
            {scopeLabel
              ? `Filtered to ${scopeLabel} & whole-home events · ${entries.length} events`
              : `Transparent record of why your home acted · ${entries.length} local events`}
          </p>
        </div>
        {localOverride && (
          <span className="shrink-0 rounded-full bg-amber-warn/20 px-2.5 py-1 text-[11px] font-semibold text-[#8A5D0A] border border-amber-warn/40 whitespace-nowrap">
            Automations Frozen
          </span>
        )}
      </div>

      {/* Attention-Only Warning Banners */}
      {activeWarnings.length > 0 && (
        <div className="flex flex-col gap-2 mb-2.5">
          {activeWarnings.map((alert) => (
            <div
              key={alert.id}
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl bg-amber-warn px-3.5 py-2 text-white shadow-[0_2px_8px_rgba(217,155,38,0.28)]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertTriangle className="h-4 w-4 shrink-0 text-white" />
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold leading-tight truncate">
                    {alert.message}
                  </div>
                  <div className="text-[11px] text-white/90 truncate">
                    {alert.reason}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDismissEntry(alert.id)}
                className="shrink-0 rounded-full bg-charcoal/25 hover:bg-charcoal/40 px-3 py-1 text-[11.5px] font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Dismiss
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Chronological XAI Feed */}
      {feedEntries.length === 0 && activeWarnings.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-stone-border/80 bg-putty/40 px-4 py-6 text-center">
          <p className="text-[12.5px] text-taupe">
            {scopeLabel
              ? `No recent local events recorded for ${scopeLabel} yet.`
              : 'No local activity recorded yet.'}
          </p>
        </div>
      ) : (
        <ul className="flex-1 space-y-2 overflow-y-auto console-scroll pr-1 max-h-[128px]">
          {feedEntries.slice(0, 8).map((entry) => (
            <li
              key={entry.id}
              className="flex items-start gap-2.5 border-b border-stone-border/60 pb-2.5 last:border-b-0 last:pb-0"
            >
              <div className="mt-0.5 shrink-0">
                {entry.severity === 'critical' ? (
                  <ShieldAlert className="h-4 w-4 text-red-alert" />
                ) : entry.severity === 'warning' ? (
                  <AlertTriangle className="h-4 w-4 text-amber-warn" />
                ) : entry.severity === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 text-pine" />
                ) : (
                  <Info className="h-4 w-4 text-cobalt" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[13px] leading-snug">
                  <span className="font-mono text-[11px] font-medium text-taupe tabular-nums whitespace-nowrap">
                    {entry.timestamp}
                  </span>
                  <span className="text-taupe" aria-hidden="true">
                    —
                  </span>
                  <span className="font-semibold text-charcoal-ink">
                    {entry.message}
                  </span>
                  {entry.dismissed && (
                    <span className="text-[11px] font-medium text-pine">
                      · Resolved
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-taupe mt-0.5 leading-snug">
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
