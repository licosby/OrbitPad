import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Info,
  Lock,
  Maximize2,
  Mic,
  MicOff,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  X,
} from 'lucide-react';
import {
  filterActivityForRoom,
  PRIMARY_NAV_TABS,
  summarizeAuditEntries,
} from '../utils/hestiaEngine';
import type { ActivityEntry, RoomId } from '../types/hestia';
import { OrbitLogo } from './OrbitLogo';

interface TopNavProps {
  selectedRoom: RoomId;
  customRoomActive?: boolean;
  onSelectRoom: (room: RoomId) => void;
  micMute: boolean;
  onToggleMicMute: () => void;
  localOverride: boolean;
  onToggleLocalOverride: () => void;
  ispOutage: boolean;
  activity: ActivityEntry[];
  onDismissActivity: (id: string) => void;
  onOpenAuditLog: () => void;
}

export function TopNav({
  selectedRoom,
  customRoomActive = false,
  onSelectRoom,
  micMute,
  onToggleMicMute,
  localOverride,
  onToggleLocalOverride,
  ispOutage,
  activity,
  onDismissActivity,
  onOpenAuditLog,
}: TopNavProps) {
  const [notesOpen, setNotesOpen] = useState(false);
  const [notesScope, setNotesScope] = useState<'all' | 'room'>('all');
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!notesOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotesOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setNotesOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [notesOpen]);

  const activeWarningsAll = activity.filter(
    (entry) => entry.severity === 'warning' && entry.dismissible && !entry.dismissed
  );
  const visibleEntries =
    notesScope === 'room' && selectedRoom !== 'All Home'
      ? filterActivityForRoom(activity, selectedRoom)
      : activity;
  const auditSummary = summarizeAuditEntries(activity);
  const visibleWarnings = visibleEntries.filter(
    (entry) => entry.severity === 'warning' && entry.dismissible && !entry.dismissed
  );
  const feedEntries = visibleEntries.filter(
    (entry) => !(entry.severity === 'warning' && entry.dismissible && !entry.dismissed)
  );

  return (
    <header className="relative z-40 w-full rounded-2xl bg-charcoal text-ivory shadow-[var(--shadow-console)] border border-[#343936]">
      <div className="flex flex-col gap-3 px-4 py-3 xl:flex-row xl:items-center xl:justify-between xl:gap-5 xl:px-5">
        {/* Left: OP Sphere Brand Lockup */}
        <div className="flex items-center justify-between gap-4 xl:justify-start shrink-0">
          <div className="flex items-center gap-3">
            <OrbitLogo size={42} />
            <div className="leading-none">
              <div className="text-[20px] font-bold tracking-tight text-white whitespace-nowrap">
                OrbitPad
              </div>
              <div className="mt-1 font-mono text-[10px] font-medium tracking-[0.18em] text-[#C8C3B9] uppercase whitespace-nowrap">
                Hestia OS
              </div>
            </div>
          </div>

          {/* Mobile compact Air-Gap pill */}
          <div className="flex items-center gap-1.5 rounded-full bg-pine px-3 py-1 font-mono text-[11px] font-medium text-white xl:hidden whitespace-nowrap">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>0 KB CLOUD</span>
          </div>
        </div>

        {/* Center: Room Filter Tabs */}
        <nav
          aria-label="Room filter"
          className="flex items-center gap-1 overflow-x-auto pb-0.5 xl:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {PRIMARY_NAV_TABS.map((room) => {
            const isBedGroup =
              room === 'Bedroom' &&
              (selectedRoom === 'Bedroom' ||
                selectedRoom === 'Bedroom 2' ||
                selectedRoom === 'Bedroom 3');
            const active = !customRoomActive && (selectedRoom === room || isBedGroup);
            const label = room === 'Bedroom' ? 'Bedrooms' : room;
            return (
              <button
                key={room}
                type="button"
                onClick={() => onSelectRoom(room)}
                aria-pressed={active}
                className={`rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                  active
                    ? 'bg-cobalt text-white shadow-[0_2px_8px_rgba(43,89,195,0.45)]'
                    : 'text-[#DDD7CD] hover:bg-[#313633] hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Right: Air-Gap Status + Hearth Note (Activity Log Drawer) + Hardware Simulation Switches */}
        <div className="flex flex-wrap items-center gap-2.5 xl:flex-nowrap shrink-0">
          {/* Air-gapped badge */}
          <div
            className={`hidden xl:flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
              ispOutage
                ? 'bg-amber-warn text-charcoal-ink'
                : 'bg-pine text-white'
            }`}
          >
            {ispOutage ? (
              <ShieldOff className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>
              {ispOutage ? 'OFFLINE • LOCAL ONLY' : 'AIR-GAPPED • 0 KB CLOUD'}
            </span>
          </div>

          {/* Hearth Note — dedicated Activity Log drawer button */}
          <div className="relative" ref={panelRef}>
            <button
              type="button"
              onClick={() => {
                setNotesScope(selectedRoom === 'All Home' ? 'all' : 'room');
                setNotesOpen((prev) => !prev);
              }}
              aria-expanded={notesOpen}
              aria-controls="hearth-note-panel"
              className={`group flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                notesOpen
                  ? 'bg-cobalt border-cobalt text-white shadow-[0_2px_8px_rgba(43,89,195,0.45)]'
                  : activeWarningsAll.length > 0
                  ? 'bg-amber-warn/20 hover:bg-amber-warn/30 border-amber-warn/70 text-[#FFE8B3]'
                  : 'bg-[#2E322F] hover:bg-[#383D39] border-[#3E4340] text-[#E5DFD6]'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5 shrink-0" />
              <span>HearthNote</span>
              <span
                className={`inline-flex items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-bold leading-none tabular-nums ${
                  notesOpen
                    ? 'bg-white/20 text-white'
                    : activeWarningsAll.length > 0
                    ? 'bg-amber-warn text-charcoal-ink'
                    : 'bg-[#3B403D] text-[#DDD7CD]'
                }`}
              >
                {activeWarningsAll.length > 0
                  ? `!${activeWarningsAll.length}`
                  : activity.length}
              </span>
            </button>

            {/* Dropdown Activity Log Panel under Hearth Note */}
            {notesOpen && (
              <section
                id="hearth-note-panel"
                aria-label="Hearth Note Activity Log"
                className="fixed right-3.5 top-20 sm:right-5 xl:absolute xl:right-0 xl:top-full xl:mt-2.5 z-50 w-[min(420px,calc(100vw-28px))] rounded-2xl bg-ivory text-charcoal-ink border border-stone-border shadow-[0_18px_48px_-12px_rgba(31,36,33,0.32)] overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2 border-b border-stone-border/80 bg-stone-soft/50 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-[15.5px] font-bold tracking-tight text-charcoal-ink leading-tight">
                        HearthNote
                      </h2>
                      <span className="rounded-full bg-ivory border border-stone-border px-2 py-0.5 font-mono text-[9.5px] font-semibold text-taupe tabular-nums">
                        {visibleEntries.length} events
                      </span>
                      {localOverride && (
                        <span className="rounded-full bg-amber-warn/20 border border-amber-warn/40 px-2 py-0.5 text-[9.5px] font-semibold text-[#8A5D0A]">
                          Frozen
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-taupe mt-0.5">
                      {auditSummary.total} logged · {auditSummary.activeAlerts} alert{auditSummary.activeAlerts === 1 ? '' : 's'} · {auditSummary.resolved} resolved
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setNotesOpen(false);
                        onOpenAuditLog();
                      }}
                      title="Open full audit log"
                      aria-label="Expand full audit log"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-ivory hover:bg-cobalt hover:text-white hover:border-cobalt border border-stone-border text-charcoal-ink cursor-pointer transition-colors"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotesOpen(false)}
                      aria-label="Close HearthNote"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-ivory hover:bg-[#E4DFD6] border border-stone-border text-charcoal-ink cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Scope Toggle */}
                {selectedRoom !== 'All Home' && (
                  <div className="flex items-center justify-between gap-2 border-b border-stone-border/60 px-4 py-2 bg-ivory">
                    <div className="inline-flex items-center rounded-full bg-stone-soft p-0.5 border border-stone-border">
                      <button
                        type="button"
                        onClick={() => setNotesScope('all')}
                        aria-pressed={notesScope === 'all'}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                          notesScope === 'all'
                            ? 'bg-charcoal text-white'
                            : 'text-taupe hover:text-charcoal-ink'
                        }`}
                      >
                        All Home
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotesScope('room')}
                        aria-pressed={notesScope === 'room'}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                          notesScope === 'room'
                            ? 'bg-charcoal text-white'
                            : 'text-taupe hover:text-charcoal-ink'
                        }`}
                      >
                        {selectedRoom}
                      </button>
                    </div>
                  </div>
                )}

                {/* Active Attention Warnings */}
                {visibleWarnings.length > 0 && (
                  <div className="flex flex-col gap-1.5 px-4 pt-3">
                    {visibleWarnings.map((alert) => (
                      <div
                        key={alert.id}
                        role="alert"
                        className="flex items-center justify-between gap-2.5 rounded-xl bg-amber-warn px-3 py-2 text-white shadow-[0_2px_6px_rgba(217,155,38,0.28)]"
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-white" />
                          <div className="min-w-0">
                            <div className="text-[12px] font-bold leading-tight">
                              {alert.message}
                            </div>
                            <div className="text-[10.5px] text-white/90 leading-snug">
                              {alert.reason}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDismissActivity(alert.id)}
                          className="shrink-0 rounded-full bg-charcoal/25 hover:bg-charcoal/40 px-2.5 py-1 text-[10.5px] font-semibold text-white cursor-pointer whitespace-nowrap"
                        >
                          Dismiss
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Scrollable Chronological Feed Preview */}
                <div className="max-h-[260px] overflow-y-auto console-scroll px-4 py-3">
                  {feedEntries.length === 0 && visibleWarnings.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-stone-border bg-putty/40 px-3 py-6 text-center text-[12px] text-taupe">
                      No local activity recorded yet.
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {feedEntries.slice(0, 6).map((entry) => (
                        <li
                          key={entry.id}
                          className="flex items-start gap-2.5 border-b border-stone-border/60 pb-2 last:border-b-0 last:pb-0"
                        >
                          <div className="mt-0.5 shrink-0">
                            {entry.severity === 'critical' ? (
                              <ShieldAlert className="h-3.5 w-3.5 text-red-alert" />
                            ) : entry.severity === 'warning' ? (
                              <AlertTriangle className="h-3.5 w-3.5 text-amber-warn" />
                            ) : entry.severity === 'success' ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-pine" />
                            ) : (
                              <Info className="h-3.5 w-3.5 text-cobalt" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-1.5 text-[12px] leading-snug">
                              <span className="font-mono text-[10px] font-medium text-taupe tabular-nums whitespace-nowrap">
                                {entry.timestamp}
                              </span>
                              <span className="font-semibold text-charcoal-ink">
                                {entry.message}
                              </span>
                              {entry.dismissed && (
                                <span className="text-[10px] font-semibold text-pine">
                                  · Resolved
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-taupe mt-0.5 leading-snug">
                              {entry.reason}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Footer CTA to full audit log */}
                <div className="border-t border-stone-border/80 bg-stone-soft/55 px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNotesOpen(false);
                      onOpenAuditLog();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal hover:bg-cobalt px-3 py-2 text-[12px] font-semibold text-white cursor-pointer transition-colors"
                  >
                    <ClipboardList className="h-3.5 w-3.5" />
                    <span>View Full Audit Log ({auditSummary.total})</span>
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Physical Hardware Simulation Switches */}
          <div className="flex items-center gap-1.5 pl-1 border-l border-[#3B403D]">
            <button
              type="button"
              onClick={onToggleMicMute}
              aria-pressed={micMute}
              title="Simulate physical hardware Mic Mute slider"
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                micMute
                  ? 'bg-red-alert/20 border-red-alert text-[#FFB6B0]'
                  : 'bg-[#2E322F] border-[#434845] text-[#D7D1C7] hover:bg-[#393E3B]'
              }`}
            >
              {micMute ? (
                <MicOff className="h-3.5 w-3.5 shrink-0 text-red-alert" />
              ) : (
                <Mic className="h-3.5 w-3.5 shrink-0 text-sage" />
              )}
              <span>{micMute ? 'Mic Muted' : 'Mic Mute'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleLocalOverride}
              aria-pressed={localOverride}
              title="Simulate physical Local Override switch (freezes all automations)"
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                localOverride
                  ? 'bg-amber-warn/25 border-amber-warn text-[#FFE3A6]'
                  : 'bg-[#2E322F] border-[#434845] text-[#D7D1C7] hover:bg-[#393E3B]'
              }`}
            >
              <Lock
                className={`h-3.5 w-3.5 shrink-0 ${
                  localOverride ? 'text-amber-warn' : 'text-[#A9A296]'
                }`}
              />
              <span>{localOverride ? 'Override ON' : 'Local Override'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
