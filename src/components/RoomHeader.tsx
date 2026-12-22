import {
  ArrowLeft,
  Bath,
  BedDouble,
  BookOpen,
  CameraOff,
  ChefHat,
  Sofa,
  Sparkles,
} from 'lucide-react';
import type { SpecificRoomId } from '../types/hestia';
import { ROOM_DEVICES, ROOM_METADATA } from '../utils/hestiaEngine';

interface RoomHeaderProps {
  room: SpecificRoomId;
  roomTempF: number;
  lightsOn: boolean;
  brightness: number;
  onBackHome: () => void;
  onQuickScene: (room: SpecificRoomId) => void;
}

const ROOM_ICON: Record<SpecificRoomId, typeof Sofa> = {
  Livingroom: Sofa,
  Bedroom: BedDouble,
  'Bedroom 2': BedDouble,
  'Bedroom 3': BedDouble,
  Library: BookOpen,
  Bathroom: Bath,
  Kitchen: ChefHat,
};

export function RoomHeader({
  room,
  roomTempF,
  lightsOn,
  brightness,
  onBackHome,
  onQuickScene,
}: RoomHeaderProps) {
  const meta = ROOM_METADATA[room];
  const Icon = ROOM_ICON[room];
  const deviceCount = ROOM_DEVICES[room].length;

  return (
    <section
      aria-label={`${meta.title} overview`}
      className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] px-4 py-2.5"
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBackHome}
          aria-label="Back to All Home overview"
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-stone-soft border border-stone-border text-charcoal-ink hover:bg-[#DFD9CE] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cobalt/12 border border-cobalt/25 text-cobalt">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <h2 className="text-[20px] font-bold tracking-tight text-charcoal-ink leading-tight">
              {meta.title}
            </h2>
            {room === 'Bathroom' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-pine/12 border border-pine/30 px-2 py-0.5 font-mono text-xs font-bold text-pine">
                <CameraOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>No Cameras</span>
              </span>
            )}
            <span className="font-mono text-xs font-medium text-pine tabular-nums">
              {roomTempF}°F · {lightsOn ? `Lights ${brightness}%` : 'Lights Off'} · {deviceCount} zones
            </span>
          </div>
          <p className="text-xs text-taupe mt-0.5 truncate">
            {meta.subtitle} — {meta.sensorNote}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onQuickScene(room)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-cobalt px-4 py-2 text-[13px] font-bold text-white shadow-[0_2px_8px_rgba(43,89,195,0.3)] hover:bg-cobalt-dark active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>{meta.quickActionLabel}</span>
        </button>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center rounded-xl bg-stone-soft border border-stone-border px-3.5 py-2 text-xs font-semibold text-charcoal-ink hover:bg-[#DFD9CE] transition-colors cursor-pointer whitespace-nowrap"
        >
          All Home
        </button>
      </div>
    </section>
  );
}
