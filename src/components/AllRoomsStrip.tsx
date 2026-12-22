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
      className="rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] px-3.5 py-2.5"
    >
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 shrink-0 pr-1">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-stone-soft border border-stone-border text-charcoal-ink">
            <Home className="h-3.5 w-3.5" />
          </div>
          <div className="leading-tight">
            <div className="text-[12px] font-bold text-charcoal-ink whitespace-nowrap">
              All Rooms
            </div>
            <div className="font-mono text-[10px] text-taupe tabular-nums whitespace-nowrap">
              {totalRoomCount} zones
            </div>
          </div>
        </div>

        {/* Scrollable/wrapping room chip bar — every single room accessible */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 flex-1 min-w-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="list"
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
                role="listitem"
                type="button"
                onClick={() => onSelectRoom(room)}
                aria-pressed={active}
                className={`group flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-all shrink-0 cursor-pointer ${
                  active
                    ? 'bg-cobalt border-cobalt text-white shadow-[0_2px_8px_rgba(43,89,195,0.3)]'
                    : 'bg-stone-soft/75 border-stone-border text-charcoal-ink hover:bg-[#E7E1D6]'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    active ? 'text-white' : 'text-taupe group-hover:text-charcoal-ink'
                  }`}
                />
                <div className="leading-tight">
                  <div className="flex items-center gap-1 text-[11.5px] font-bold whitespace-nowrap">
                    <span>{meta.shortLabel}</span>
                    {info.warn && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                          active ? 'bg-[#FFE3A6]' : 'bg-amber-warn'
                        }`}
                        aria-label="Needs attention"
                      />
                    )}
                  </div>
                  <div
                    className={`font-mono text-[9.5px] tabular-nums whitespace-nowrap ${
                      active ? 'text-white/85' : info.warn ? 'text-[#8A5D0A] font-semibold' : 'text-taupe'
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
                role="listitem"
                type="button"
                onClick={() => onSelectCustomRoom(room.id)}
                aria-pressed={active}
                className={`group flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-all shrink-0 cursor-pointer ${
                  active
                    ? 'bg-cobalt border-cobalt text-white shadow-[0_2px_8px_rgba(43,89,195,0.3)]'
                    : 'bg-stone-soft/75 border-stone-border text-charcoal-ink hover:bg-[#E7E1D6]'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    active ? 'text-white' : 'text-taupe group-hover:text-charcoal-ink'
                  }`}
                />
                <div className="leading-tight">
                  <div className="flex items-center gap-1 text-[11.5px] font-bold whitespace-nowrap">
                    <span>{room.name}</span>
                    {info.warn && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                          active ? 'bg-[#FFE3A6]' : 'bg-amber-warn'
                        }`}
                        aria-label="Needs attention"
                      />
                    )}
                  </div>
                  <div
                    className={`font-mono text-[9.5px] tabular-nums whitespace-nowrap ${
                      active ? 'text-white/85' : info.warn ? 'text-[#8A5D0A] font-semibold' : 'text-taupe'
                    }`}
                  >
                    {info.text}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenAddRoom}
          className="inline-flex items-center justify-center gap-1 rounded-full bg-charcoal px-3 py-1.5 text-[11.5px] font-bold text-white hover:bg-[#343936] active:scale-[0.98] transition-all shrink-0 cursor-pointer whitespace-nowrap self-start lg:self-center"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" />
          <span>Add Room</span>
        </button>
      </div>
    </section>
  );
}
