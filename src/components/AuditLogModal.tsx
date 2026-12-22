import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Download,
  Info,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ActivityEntry, ActivitySeverity, RoomId } from '../types/hestia';
import {
  AUDIT_CATEGORY_LABELS,
  type AuditEntryStatus,
  filterAuditEntries,
  formatAuditCsv,
  getAuditEntryStatus,
  ROOM_TABS,
  summarizeAuditEntries,
} from '../utils/hestiaEngine';

interface AuditLogModalProps {
  open: boolean;
  onClose: () => void;
  activity: ActivityEntry[];
  onDismissActivity: (id: string) => void;
  initialRoom?: RoomId;
  localOverride: boolean;
}

const SEVERITY_OPTIONS: Array<{ value: ActivitySeverity | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'critical', label: 'Critical' },
  { value: 'warning', label: 'Warning' },
  { value: 'success', label: 'Success' },
  { value: 'info', label: 'Info' },
];

function triggerLocalDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function SeverityIcon({ severity }: { severity: ActivitySeverity }) {
  if (severity === 'critical') return <ShieldAlert className="h-3.5 w-3.5 text-red-alert shrink-0" />;
  if (severity === 'warning') return <AlertTriangle className="h-3.5 w-3.5 text-amber-warn shrink-0" />;
  if (severity === 'success') return <CheckCircle2 className="h-3.5 w-3.5 text-pine shrink-0" />;
  return <Info className="h-3.5 w-3.5 text-cobalt shrink-0" />;
}

export function AuditLogModal({
  open,
  onClose,
  activity,
  onDismissActivity,
  initialRoom = 'All Home',
  localOverride,
}: AuditLogModalProps) {
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState<ActivitySeverity | 'all'>('all');
  const [room, setRoom] = useState<RoomId | 'all'>(initialRoom === 'All Home' ? 'all' : initialRoom);
  const [category, setCategory] = useState<ActivityEntry['category'] | 'all'>('all');
  const [status, setStatus] = useState<AuditEntryStatus | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setRoom(initialRoom === 'All Home' ? 'all' : initialRoom);
    setExpandedId(null);
  }, [open, initialRoom]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const summary = useMemo(() => summarizeAuditEntries(activity), [activity]);

  const filtered = useMemo(
    () => filterAuditEntries(activity, { search, severity, room, category, status }),
    [activity, search, severity, room, category, status]
  );

  const availableCategories = useMemo(() => {
    const set = new Set<ActivityEntry['category']>();
    for (const entry of activity) set.add(entry.category);
    return Array.from(set).sort((a, b) =>
      (AUDIT_CATEGORY_LABELS[a] ?? a).localeCompare(AUDIT_CATEGORY_LABELS[b] ?? b)
    );
  }, [activity]);

  const hasActiveFilters =
    search.trim() !== '' ||
    severity !== 'all' ||
    room !== 'all' ||
    category !== 'all' ||
    status !== 'all';

  const resetFilters = () => {
    setSearch('');
    setSeverity('all');
    setRoom('all');
    setCategory('all');
    setStatus('all');
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 backdrop-blur-[2px] p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hearthnote-audit-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex w-full max-w-5xl max-h-[88vh] flex-col rounded-2xl bg-ivory text-charcoal-ink border border-stone-border shadow-[0_24px_64px_-16px_rgba(31,36,33,0.42)] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-charcoal text-white px-5 py-3.5 border-b border-[#343936]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cobalt text-white">
              <ClipboardList className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="hearthnote-audit-title"
                  className="text-[17px] font-bold tracking-tight leading-none"
                >
                  HearthNote Audit Log
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-pine px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                  <ShieldCheck className="h-3 w-3" />
                  0 KB Cloud
                </span>
                {localOverride && (
                  <span className="rounded-full bg-amber-warn px-2 py-0.5 text-[10px] font-bold text-charcoal-ink">
                    Override Active
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11.5px] text-[#C8C3B9]">
                Searchable local record of device actions, safety alerts, privacy checks, and resolutions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                triggerLocalDownload(
                  formatAuditCsv(filtered),
                  'hearthnote-audit-log.csv',
                  'text/csv;charset=utf-8;'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2E322F] hover:bg-[#3A403C] border border-[#434845] px-3 py-1.5 text-[11.5px] font-semibold text-[#E5DFD6] cursor-pointer transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={() =>
                triggerLocalDownload(
                  JSON.stringify(filtered, null, 2),
                  'hearthnote-audit-log.json',
                  'application/json'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2E322F] hover:bg-[#3A403C] border border-[#434845] px-3 py-1.5 text-[11.5px] font-semibold text-[#E5DFD6] cursor-pointer transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              JSON
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close HearthNote Audit Log"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2E322F] hover:bg-[#3A403C] border border-[#434845] text-white cursor-pointer transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 px-5 py-3 bg-stone-soft/55 border-b border-stone-border/70">
          <div className="rounded-xl bg-ivory border border-stone-border px-3 py-2">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-taupe">
              Total Logged
            </div>
            <div className="mt-0.5 text-[20px] font-bold text-charcoal-ink tabular-nums leading-tight">
              {summary.total}
            </div>
          </div>
          <div
            className={`rounded-xl border px-3 py-2 ${
              summary.activeAlerts > 0
                ? 'bg-amber-warn/12 border-amber-warn/50'
                : 'bg-ivory border-stone-border'
            }`}
          >
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-taupe">
              Active Alerts
            </div>
            <div
              className={`mt-0.5 text-[20px] font-bold tabular-nums leading-tight ${
                summary.activeAlerts > 0 ? 'text-[#9A6700]' : 'text-charcoal-ink'
              }`}
            >
              {summary.activeAlerts}
            </div>
          </div>
          <div className="rounded-xl bg-ivory border border-stone-border px-3 py-2">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-taupe">
              Resolved
            </div>
            <div className="mt-0.5 text-[20px] font-bold text-pine tabular-nums leading-tight">
              {summary.resolved}
            </div>
          </div>
          <div
            className={`rounded-xl border px-3 py-2 ${
              summary.critical > 0
                ? 'bg-red-alert/10 border-red-alert/40'
                : 'bg-ivory border-stone-border'
            }`}
          >
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-taupe">
              Critical Events
            </div>
            <div
              className={`mt-0.5 text-[20px] font-bold tabular-nums leading-tight ${
                summary.critical > 0 ? 'text-red-alert' : 'text-charcoal-ink'
              }`}
            >
              {summary.critical}
            </div>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col gap-2.5 px-5 py-3 border-b border-stone-border/70 bg-ivory">
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.4fr)_auto_auto_auto] gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-taupe" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search event, reason, room, or audit ID..."
                aria-label="Search audit log"
                className="w-full rounded-xl bg-putty/70 border border-stone-border pl-9 pr-3 py-1.5 text-[12.5px] text-charcoal-ink placeholder:text-taupe focus:outline-none focus:border-cobalt"
              />
            </div>

            <select
              value={room}
              onChange={(e) => setRoom(e.target.value as RoomId | 'all')}
              aria-label="Filter by room"
              className="rounded-xl bg-putty/70 border border-stone-border px-2.5 py-1.5 text-[12px] font-medium text-charcoal-ink focus:outline-none focus:border-cobalt cursor-pointer"
            >
              <option value="all">All Rooms</option>
              {ROOM_TABS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ActivityEntry['category'] | 'all')
              }
              aria-label="Filter by category"
              className="rounded-xl bg-putty/70 border border-stone-border px-2.5 py-1.5 text-[12px] font-medium text-charcoal-ink focus:outline-none focus:border-cobalt cursor-pointer"
            >
              <option value="all">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {AUDIT_CATEGORY_LABELS[cat] ?? cat}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as AuditEntryStatus | 'all')}
              aria-label="Filter by status"
              className="rounded-xl bg-putty/70 border border-stone-border px-2.5 py-1.5 text-[12px] font-medium text-charcoal-ink focus:outline-none focus:border-cobalt cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active-alert">Active Alert</option>
              <option value="resolved">Resolved</option>
              <option value="recorded">Recorded</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-stone-soft/75 p-0.5 border border-stone-border">
              {SEVERITY_OPTIONS.map((opt) => {
                const active = severity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSeverity(opt.value)}
                    aria-pressed={active}
                    className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-charcoal text-white'
                        : 'text-taupe hover:text-charcoal-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-full bg-stone-soft hover:bg-[#E4DFD6] border border-stone-border px-2.5 py-1 text-[11px] font-semibold text-charcoal-ink cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Ledger Table */}
        <div className="flex-1 overflow-y-auto console-scroll">
          {filtered.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="text-[14px] font-semibold text-charcoal-ink">
                No matching audit entries
              </div>
              <p className="mt-1 text-[12px] text-taupe">
                Try clearing filters or searching for another room, event, or category.
              </p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-stone-soft border-b border-stone-border">
                <tr className="font-mono text-[10px] font-semibold uppercase tracking-wider text-taupe">
                  <th className="w-8 px-3 py-2.5" aria-label="Expand" />
                  <th className="px-3 py-2.5 whitespace-nowrap">Time</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Severity</th>
                  <th className="px-3 py-2.5 whitespace-nowrap hidden sm:table-cell">Room</th>
                  <th className="px-3 py-2.5 whitespace-nowrap hidden md:table-cell">Category</th>
                  <th className="px-3 py-2.5">Event & Reason</th>
                  <th className="px-4 py-2.5 text-right whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => {
                  const entryStatus = getAuditEntryStatus(entry);
                  const expanded = expandedId === entry.id;
                  const canDismiss =
                    entry.severity === 'warning' && entry.dismissible && !entry.dismissed;
                  return (
                    <tr
                      key={entry.id}
                      onClick={() => setExpandedId(expanded ? null : entry.id)}
                      className={`border-b border-stone-border/60 align-top cursor-pointer transition-colors ${
                        expanded
                          ? 'bg-cobalt/5'
                          : canDismiss
                          ? 'bg-amber-warn/8 hover:bg-amber-warn/14'
                          : 'hover:bg-putty/50'
                      }`}
                    >
                      <td className="px-3 py-3 text-taupe">
                        {expanded ? (
                          <ChevronDown className="h-3.5 w-3.5 mt-0.5 text-cobalt" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 mt-0.5" />
                        )}
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] font-medium text-taupe whitespace-nowrap tabular-nums">
                        {entry.timestamp}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold capitalize text-charcoal-ink">
                          <SeverityIcon severity={entry.severity} />
                          {entry.severity}
                        </span>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap hidden sm:table-cell">
                        <span className="inline-flex rounded-full bg-stone-soft border border-stone-border px-2 py-0.5 text-[11px] font-medium text-charcoal-ink">
                          {entry.room}
                        </span>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap hidden md:table-cell text-[11.5px] text-taupe">
                        {AUDIT_CATEGORY_LABELS[entry.category] ?? entry.category}
                      </td>
                      <td className="px-3 py-3 min-w-[220px]">
                        <div className="text-[12.5px] font-semibold text-charcoal-ink leading-snug">
                          {entry.message}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-taupe leading-snug">
                          {entry.reason}
                        </div>
                        {expanded && (
                          <div
                            className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl bg-ivory border border-stone-border p-2.5 font-mono text-[10.5px] text-taupe"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div>
                              <span className="font-semibold text-charcoal-ink">Audit ID:</span>{' '}
                              {entry.id}
                            </div>
                            <div>
                              <span className="font-semibold text-charcoal-ink">Origin:</span>{' '}
                              Local Console · Signed
                            </div>
                            <div>
                              <span className="font-semibold text-charcoal-ink">Room:</span>{' '}
                              {entry.room}
                            </div>
                            <div>
                              <span className="font-semibold text-charcoal-ink">Subsystem:</span>{' '}
                              {AUDIT_CATEGORY_LABELS[entry.category] ?? entry.category}
                            </div>
                          </div>
                        )}
                      </td>
                      <td
                        className="px-4 py-3 text-right whitespace-nowrap"
                        onClick={(e) => {
                          if (canDismiss) e.stopPropagation();
                        }}
                      >
                        {canDismiss ? (
                          <button
                            type="button"
                            onClick={() => onDismissActivity(entry.id)}
                            className="rounded-full bg-amber-warn hover:bg-[#C3891E] px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer transition-colors"
                          >
                            Dismiss
                          </button>
                        ) : entryStatus === 'resolved' ? (
                          <span className="inline-flex rounded-full bg-pine/12 border border-pine/30 px-2 py-0.5 text-[10.5px] font-semibold text-pine">
                            Resolved
                          </span>
                        ) : entryStatus === 'active-alert' ? (
                          <span className="inline-flex rounded-full bg-red-alert/12 border border-red-alert/35 px-2 py-0.5 text-[10.5px] font-semibold text-red-alert">
                            Active Alert
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-stone-soft border border-stone-border px-2 py-0.5 text-[10.5px] font-medium text-taupe">
                            Recorded
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-soft/55 border-t border-stone-border px-5 py-2.5">
          <div className="text-[11.5px] text-taupe">
            Showing <span className="font-semibold text-charcoal-ink tabular-nums">{filtered.length}</span> of{' '}
            <span className="font-semibold text-charcoal-ink tabular-nums">{activity.length}</span> audit entries
            <span className="hidden sm:inline"> · Stored locally on-device · Click any row for metadata</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-charcoal hover:bg-[#313633] px-4 py-1.5 text-[12px] font-semibold text-white cursor-pointer transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
