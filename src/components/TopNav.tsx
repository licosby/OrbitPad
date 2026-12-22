import { useState } from 'react';
import { Check, Lock, Mic, MicOff, Pencil, ShieldCheck, ShieldOff } from 'lucide-react';
import { PRIMARY_NAV_TABS } from '../utils/hestiaEngine';
import type { RoomId } from '../types/hestia';
import { OrbitLogo } from './OrbitLogo';

interface TopNavProps {
  selectedRoom: RoomId;
  customRoomActive?: boolean;
  onSelectRoom: (room: RoomId) => void;
  nodeName: string;
  onChangeNodeName: (name: string) => void;
  micMute: boolean;
  onToggleMicMute: () => void;
  localOverride: boolean;
  onToggleLocalOverride: () => void;
  ispOutage: boolean;
}

export function TopNav({
  selectedRoom,
  customRoomActive = false,
  onSelectRoom,
  nodeName,
  onChangeNodeName,
  micMute,
  onToggleMicMute,
  localOverride,
  onToggleLocalOverride,
  ispOutage,
}: TopNavProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(nodeName);

  const commitName = () => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onChangeNodeName(trimmed.slice(0, 24));
    } else {
      setDraftName(nodeName);
    }
    setEditing(false);
  };

  return (
    <header className="w-full rounded-2xl bg-charcoal text-ivory shadow-[var(--shadow-console)] border border-[#343936]">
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

        {/* Right: Air-Gap Status + Editable Node Name + Hardware Simulation Switches */}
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

          {/* Editable Gender-Neutral Node Name */}
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                commitName();
              }}
              className="flex items-center gap-1 rounded-full bg-[#323734] px-2.5 py-1 border border-[#4E5551]"
            >
              <label htmlFor="node-name-input" className="sr-only">
                Console node name
              </label>
              <input
                id="node-name-input"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitName}
                autoFocus
                maxLength={24}
                className="w-28 bg-transparent text-[12px] font-medium text-white outline-none"
              />
              <button
                type="submit"
                aria-label="Save node name"
                className="rounded-full p-0.5 text-sage hover:text-white cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftName(nodeName);
                setEditing(true);
              }}
              title="Rename this local console node"
              className="group flex items-center gap-1.5 rounded-full bg-[#2E322F] hover:bg-[#383D39] border border-[#3E4340] px-3 py-1.5 text-[12px] font-medium text-[#E5DFD6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{nodeName}</span>
              <Pencil className="h-3 w-3 text-[#9F988C] group-hover:text-white transition-colors" />
            </button>
          )}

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
