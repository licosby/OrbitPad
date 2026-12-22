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
  Unlock,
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
  frontDoorLocked: boolean;
  fireRuleTriggered?: boolean;
  onToggleFrontDoorLock: (locked: boolean) => void;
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
  frontDoorLocked,
  fireRuleTriggered = false,
  onToggleFrontDoorLock,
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

  const doorBtnClasses = fireRuleTriggered
    ? 'bg-red-alert hover:brightness-110 border-[#FFABA3] text-white'
    : frontDoorLocked
    ? 'bg-pine hover:brightness-110 border-[#4A9171] text-white'
    : 'bg-amber-warn hover:brightness-95 border-[#F1C566] text-charcoal-ink';

  const doorStatusLabel = fireRuleTriggered
    ? 'Door Open'
    : frontDoorLocked
    ? 'Door Locked'
    : 'Unlocked';

  const renderFrontDoorButton = (className = '') => (
    <button
      type="button"
      onClick={() => onToggleFrontDoorLock(!frontDoorLocked)}
      aria-pressed={frontDoorLocked}
      aria-label={
        fireRuleTriggered
          ? 'Front Door unlocked by fire rule. Click to lock.'
          : frontDoorLocked
          ? 'Front Door locked. Click to unlock.'
          : 'Front Door unlocked. Click to lock.'
      }
      title={
        fireRuleTriggered
          ? 'Fire egress rule unlocked Front Door'
          : frontDoorLocked
          ? 'Front Door deadbolt locked — click to unlock'
          : 'Front Door deadbolt unlocked — click to lock'
      }
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BA3F5] ${doorBtnClasses} ${className}`}
    >
      {frontDoorLocked ? (
        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Unlock className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{doorStatusLabel}</span>
    </button>
  );

  return (
    <header className="relative md:sticky md:top-2 z-40 w-full max-w-full min-w-0 rounded-2xl bg-charcoal text-white shadow-[var(--shadow-console)] border border-[#343936]">
      <div className="flex flex-col gap-3 px-4 py-3 xl:flex-row xl:items-center xl:justify-between xl:gap-3 xl:px-4 min-w-0">
        {/* Left: OP Sphere Brand Lockup linked to homepage */}
        <div className="flex items-center justify-between gap-2 xl:justify-start shrink-0">
          <a
            href="/"
            aria-label="OrbitPad Home"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onSelectRoom('All Home');
              }
            }}
            className="flex min-h-[44px] items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BA3F5]"
          >
            <OrbitLogo size={40} />
            <div className="leading-none">
              <h1 className="text-[19px] font-bold tracking-tight text-white whitespace-nowrap m-0">
                OrbitPad
              </h1>
              <div className="mt-1 font-mono text-xs font-medium tracking-[0.12em] text-stone-border uppercase whitespace-nowrap">
                Hestia OS
              </div>
            </div>
          </a>

          {/* Mobile / Tablet persistent Front Door Lock right at the top */}
          <div className="flex items-center gap-2 xl:hidden">
            {renderFrontDoorButton()}
          </div>
        </div>

        {/* Center: Quieter Room Filter Navigation Tabs */}
        <nav
          aria-label="Room filter"
          className="flex w-full max-w-full min-w-0 items-center gap-2 overflow-x-auto pb-1 xl:w-auto xl:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-[13.5px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BA3F5] ${
                  active
                    ? 'bg-cobalt text-white'
                    : 'text-stone-border hover:bg-cobalt hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Right: Air-Gap Status + Front Door Lock + Hearth Note + Hardware Switches */}
        <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap shrink-0">
          {/* Desktop persistent Front Door Lock */}
          <div className="hidden xl:flex">{renderFrontDoorButton()}</div>

          {/* Air-gapped badge */}
          <div
            className={`hidden 2xl:flex items-center gap-2 rounded-full px-3 py-2 font-mono text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              ispOutage
                ? 'bg-amber-warn text-charcoal-ink'
                : 'bg-pine text-white'
            }`}
          >
            {ispOutage ? (
              <ShieldOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {ispOutage ? 'OFFLINE • LOCAL' : '0 KB CLOUD'}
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
              className={`group inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BA3F5] ${
                notesOpen
                  ? 'bg-cobalt border-cobalt text-white'
                  : activeWarningsAll.length > 0
                  ? 'bg-charcoal hover:brightness-110 border-amber-warn text-white'
                  : 'bg-charcoal hover:brightness-110 border-[#4A504C] text-white'
              }`}
            >
              <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>HearthNote</span>
              <span
                className={`inline-flex items-center justify-center rounded-full px-2 py-1 font-mono text-xs font-bold leading-none tabular-nums ${
                  notesOpen
                    ? 'bg-white/20 text-white'
                    : activeWarningsAll.length > 0
                    ? 'bg-amber-warn text-charcoal-ink'
                    : 'bg-stone-soft text-charcoal-ink'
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
                className="fixed right-4 top-20 sm:right-5 xl:absolute xl:right-0 xl:top-full xl:mt-2 z-50 w-[min(420px,calc(100vw-32px))] rounded-2xl bg-ivory text-charcoal-ink border border-stone-border shadow-[var(--shadow-modal)] overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2 border-b border-stone-border/80 bg-stone-soft/50 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[16px] font-bold tracking-tight text-charcoal-ink leading-tight">
                        HearthNote
                      </h2>
                      <span className="rounded-full bg-ivory border border-stone-border px-2 py-1 font-mono text-xs font-semibold text-taupe tabular-nums">
                        {visibleEntries.length} events
                      </span>
                      {localOverride && (
                        <span className="rounded-full bg-amber-warn px-2 py-1 text-xs font-semibold text-charcoal-ink">
                          Frozen
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-taupe mt-1">
                      {auditSummary.total} logged · {auditSummary.activeAlerts} alert{auditSummary.activeAlerts === 1 ? '' : 's'} · {auditSummary.resolved} resolved
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setNotesOpen(false);
                        onOpenAuditLog();
                      }}
                      title="Open full audit log"
                      aria-label="Expand full audit log"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-stone-soft hover:bg-cobalt hover:text-white border border-stone-border text-charcoal-ink cursor-pointer transition-colors"
                    >
                      <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotesOpen(false)}
                      aria-label="Close HearthNote"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-stone-soft hover:bg-stone-border border border-stone-border text-charcoal-ink cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Scope Toggle */}
                {selectedRoom !== 'All Home' && (
                  <div className="flex items-center justify-between gap-2 border-b border-stone-border/60 px-4 py-2 bg-ivory">
                    <div className="inline-flex items-center gap-2 rounded-xl bg-stone-soft p-1 border border-stone-border">
                      <button
                        type="button"
                        onClick={() => setNotesScope('all')}
                        aria-pressed={notesScope === 'all'}
                        className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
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
                        className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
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

                {/* Active Attention Warnings (WCAG AA dark text on amber) */}
                {visibleWarnings.length > 0 && (
                  <div className="flex flex-col gap-2 px-4 pt-3">
                    {visibleWarnings.map((alert) => (
                      <div
                        key={alert.id}
                        role="alert"
                        className="flex items-center justify-between gap-2 rounded-xl bg-amber-warn px-3 py-2 text-charcoal-ink shadow-[var(--shadow-card)]"
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <AlertTriangle className="h-4 w-4 shrink-0 mt-1 text-charcoal-ink" aria-hidden="true" />
                          <div className="min-w-0">
                            <div className="text-[13px] font-bold leading-tight">
                              {alert.message}
                            </div>
                            <div className="text-xs text-charcoal-ink leading-snug mt-1">
                              {alert.reason}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDismissActivity(alert.id)}
                          className="shrink-0 min-h-[44px] rounded-xl bg-charcoal hover:bg-cobalt px-3 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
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
                    <div className="rounded-xl border border-dashed border-stone-border bg-putty/40 px-3 py-6 text-center text-[13px] text-taupe">
                      No local activity recorded yet.
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {feedEntries.slice(0, 6).map((entry) => (
                        <li
                          key={entry.id}
                          className="flex items-start gap-3 border-b border-stone-border/60 pb-3 last:border-b-0 last:pb-0"
                        >
                          <div className="mt-1 shrink-0">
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
                            <div className="flex flex-wrap items-baseline gap-x-2 text-[13px] leading-snug">
                              <span className="font-mono text-xs font-medium text-taupe tabular-nums whitespace-nowrap">
                                {entry.timestamp}
                              </span>
                              <span className="font-semibold text-charcoal-ink">
                                {entry.message}
                              </span>
                              {entry.dismissed && (
                                <span className="text-xs font-semibold text-pine">
                                  · Resolved
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-taupe mt-1 leading-snug">
                              {entry.reason}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Footer CTA to full audit log */}
                <div className="border-t border-stone-border bg-stone-soft px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      setNotesOpen(false);
                      onOpenAuditLog();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-charcoal hover:bg-cobalt px-3 py-2 text-[13px] font-semibold text-white cursor-pointer transition-colors"
                  >
                    <ClipboardList className="h-4 w-4" aria-hidden="true" />
                    <span>View Full Audit Log ({auditSummary.total})</span>
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Physical Hardware Simulation Switches */}
          <div className="flex items-center gap-2 pl-2 border-l border-[#424844]">
            <button
              type="button"
              onClick={onToggleMicMute}
              aria-pressed={micMute}
              title="Simulate physical hardware Mic Mute slider"
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BA3F5] ${
                micMute
                  ? 'bg-red-alert border-[#EF6F65] text-white'
                  : 'bg-charcoal border-[#4A504C] text-white hover:border-[#7BA3F5]'
              }`}
            >
              {micMute ? (
                <MicOff className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4 shrink-0 text-[#9AC092]" aria-hidden="true" />
              )}
              <span>{micMute ? 'Mic Muted' : 'Mic Mute'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleLocalOverride}
              aria-pressed={localOverride}
              title="Simulate physical Local Override switch (freezes all automations)"
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BA3F5] ${
                localOverride
                  ? 'bg-amber-warn border-amber-warn text-charcoal-ink'
                  : 'bg-charcoal border-[#4A504C] text-white hover:border-[#7BA3F5]'
              }`}
            >
              <Lock
                className={`h-4 w-4 shrink-0 ${
                  localOverride ? 'text-charcoal-ink' : 'text-stone-border'
                }`}
                aria-hidden="true"
              />
              <span>{localOverride ? 'Override ON' : 'Override'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
