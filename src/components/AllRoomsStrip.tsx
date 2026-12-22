import {
  Bath,
  BedDouble,
  BookOpen,
  ChefHat,
  Home,
  Plus,
  Sofa,
  Wrench,
} from 'lucide-react';
import type { CustomRoom, HomeState, RoomId } from '../types/hestia';
import {
  evaluateClosetMoisture,
  ROOM_METADATA,
  ROOM_TABS,
} from '../utils/hestiaEngine';

interface AllRoomsStripProps {
  state: HomeState;
  onSelectRoom: (room: RoomId) => void;
  onSelectCustomRoom: (id: string) => void;
  onOpenAddRoom: () => void;
}

function getRoomIcon(room: Exclude<RoomId, 'All Home'>) {
  switch (room) {
    case 'Livingroom':
      return Sofa;
    case 'Bedroom':
    case 'Bedroom 2':
    case 'Bedroom 3':
      return BedDouble;
    case 'Library':
      return BookOpen;
    case 'Bathroom':
      return Bath;
    case 'Kitchen':
      return ChefHat;
  }
}

function getCustomIcon(type: CustomRoom['type']) {
  switch (type) {
    case 'bedroom':
      return BedDouble;
    case 'bathroom':
      return Bath;
    case 'kitchen':
      return ChefHat;
    case 'study':
      return BookOpen;
    case 'utility':
      return Wrench;
    default:
      return Sofa;
  }
}

export function AllRoomsStrip({
  state,
  onSelectRoom,
  onSelectCustomRoom,
  onOpenAddRoom,
}: AllRoomsStripProps) {
  const builtInRooms = ROOM_TABS.filter(
    (r): r is Exclude<RoomId, 'All Home'> => r !== 'All Home'
  );
  const totalRoomCount = builtInRooms.length + state.customRooms.length;

  const getBuiltInSub = (room: Exclude<RoomId, 'All Home'>): {
    text: string;
    warn?: boolean;
  } => {
    const temp = state.climate.currentTemp + ROOM_METADATA[room].tempOffsetF;
    if (room === 'Bedroom') {
      const closet = evaluateClosetMoisture(state.roomExtras.bedroom.closet.moisturePct);
      return {
        text: `${temp}°F · ${state.roomExtras.bedroom.humidityPct}%`,
        warn: closet.label === 'Musty Risk',
      };
    }
    if (room === 'Bedroom 2' || room === 'Bedroom 3') {
      const unit = state.roomExtras.extraBedrooms[room];
      const closet = evaluateClosetMoisture(unit.closet.moisturePct);
      return {
        text: `${temp}°F · ${unit.humidityPct}%`,
        warn: closet.label === 'Musty Risk',
      };
    }
    if (room === 'Bathroom') {
      return {
        text: `${temp}°F · No Cam`,
        warn: state.roomExtras.bathroom.toiletSensor.bacteriaCfu > 75,
      };
    }
    if (room === 'Kitchen') {
      const activeBurners = state.stoveBurners.filter((b) => b.level !== 'Off').length;
      if (state.fridge.doorAjar) {
        return { text: `${temp}°F · Ajar`, warn: true };
      }
      return {
        text: activeBurners > 0 ? `${temp}°F · Stove ${activeBurners}` : `${temp}°F · Clear`,
      };
    }
    const light = state.roomLighting[room];
    return { text: `${temp}°F · ${light.enabled ? `${light.brightness}%` : 'Off'}` };
  };

  const getCustomSub = (room: CustomRoom): { text: string; warn?: boolean } => {
    const temp = state.climate.currentTemp + room.tempOffsetF;
    if (room.type === 'bathroom' && room.bathroom) {
      return {
        text: `${temp}°F · No Cam`,
        warn: room.bathroom.toiletSensor.bacteriaCfu > 75,
      };
    }
    if (room.type === 'bedroom' && room.bedroom) {
      const closet = evaluateClosetMoisture(room.bedroom.closet.moisturePct);
      return {
        text: `${temp}°F · ${room.bedroom.humidityPct}%`,
        warn: closet.label === 'Musty Risk',
      };
    }
    return {
      text: `${temp}°F · ${room.lighting.enabled ? `${room.lighting.brightness}%` : 'Off'}`,
    };
  };

  return (
    <section
      aria-label="All house rooms"
      className="w-full max-w-full overflow-hidden rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] px-3.5 py-2.5"
    >
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between min-w-0">
        <div className="flex items-center gap-2 shrink-0 pr-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-soft border border-stone-border text-charcoal-ink">
            <Home className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <div className="text-xs font-bold text-charcoal-ink whitespace-nowrap">
              All Rooms
            </div>
            <div className="font-mono text-xs text-taupe tabular-nums whitespace-nowrap">
              {totalRoomCount} zones
            </div>
          </div>
        </div>

        {/* Scrollable quiet room navigation tabs */}
        <nav
          className="relative flex w-full max-w-full items-center gap-2 overflow-x-auto pb-1 lg:pb-0 flex-1 min-w-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Room list"
        >
          {builtInRooms.map((room) => {
            const meta = ROOM_METADATA[room];
            const Icon = getRoomIcon(room);
            const active =
              !state.activeCustomRoomId && state.selectedRoom === room;
            const info = getBuiltInSub(room);

            return (
              <button
                key={room}
                type="button"
                onClick={() => onSelectRoom(room)}
                aria-current={active ? 'page' : undefined}
                className={`relative group flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-1.5 text-left transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                  active
                    ? 'bg-ivory border-cobalt text-cobalt shadow-[inset_0_-2px_0_0_#2B59C3]'
                    : 'bg-putty/70 border-stone-border text-charcoal-ink hover:bg-stone-soft'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-cobalt' : 'text-taupe group-hover:text-charcoal-ink'
                  }`}
                />
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
                    <span>{meta.shortLabel}</span>
                    {info.warn && (
                      <>
                        <span
                          className="h-2 w-2 rounded-full shrink-0 bg-amber-warn"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Needs attention</span>
                      </>
                    )}
                  </div>
                  <div
                    className={`font-mono text-xs tabular-nums whitespace-nowrap ${
                      active
                        ? 'text-cobalt font-medium'
                        : info.warn
                        ? 'text-amber-ink font-semibold'
                        : 'text-taupe'
                    }`}
                  >
                    {info.text}
                  </div>
                </div>
              </button>
            );
          })}

          {state.customRooms.map((room) => {
            const Icon = getCustomIcon(room.type);
            const active = state.activeCustomRoomId === room.id;
            const info = getCustomSub(room);

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => onSelectCustomRoom(room.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative group flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-1.5 text-left transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                  active
                    ? 'bg-ivory border-cobalt text-cobalt shadow-[inset_0_-2px_0_0_#2B59C3]'
                    : 'bg-putty/70 border-stone-border text-charcoal-ink hover:bg-stone-soft'
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-cobalt' : 'text-taupe group-hover:text-charcoal-ink'
                  }`}
                />
                <div className="leading-tight">
                  <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
                    <span>{room.name}</span>
                    {info.warn && (
                      <>
                        <span
                          className="h-2 w-2 rounded-full shrink-0 bg-amber-warn"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Needs attention</span>
                      </>
                    )}
                  </div>
                  <div
                    className={`font-mono text-xs tabular-nums whitespace-nowrap ${
                      active
                        ? 'text-cobalt font-medium'
                        : info.warn
                        ? 'text-amber-ink font-semibold'
                        : 'text-taupe'
                    }`}
                  >
                    {info.text}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenAddRoom}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-stone-soft border border-stone-border px-3.5 py-2 text-xs font-bold text-charcoal-ink hover:bg-[#DFD9CE] active:scale-[0.98] transition-all shrink-0 cursor-pointer whitespace-nowrap self-start lg:self-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Room</span>
        </button>
      </div>
    </section>
  );
}
