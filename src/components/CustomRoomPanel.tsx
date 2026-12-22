import {
  ArrowLeft,
  Bath,
  BedDouble,
  BookOpen,
  CameraOff,
  ChefHat,
  DoorClosed,
  Droplets,
  Fan,
  Lightbulb,
  PlugZap,
  Sofa,
  Trash2,
  Wrench,
} from 'lucide-react';
import type {
  BathroomUnitState,
  BedroomUnitState,
  CustomRoom,
  DoorbellStorageMode,
  LightingScene,
} from '../types/hestia';
import { getSceneBrightness, isCameraAllowedForRoom } from '../utils/hestiaEngine';
import { RoomCameraCard } from './RoomCameraCard';
import { RoomExtras } from './RoomExtras';
import { ToggleSwitch } from './ToggleSwitch';

interface CustomRoomPanelProps {
  room: CustomRoom;
  roomTempF: number;
  waterPressurePsi: number;
  storageMode: DoorbellStorageMode;
  onToggleCamera: (roomId: string, enabled: boolean) => void;
  onBackHome: () => void;
  onDeleteRoom: (id: string) => void;
  onUpdateRoom: (id: string, patch: Partial<CustomRoom>, logMsg?: string) => void;
  onUpdateCustomBedroom: (
    id: string,
    patch: Partial<BedroomUnitState>,
    logMsg: string
  ) => void;
  onUpdateCustomBathroom: (
    id: string,
    patch: Partial<BathroomUnitState>,
    logMsg: string
  ) => void;
  onMarkCustomBathroomCleaned: (roomId: string, itemId: string) => void;
  onRunCustomToiletUv: (roomId: string) => void;
  onTestCustomToiletBacteria: (roomId: string) => void;
}

const TYPE_ICON: Record<CustomRoom['type'], typeof Sofa> = {
  bedroom: BedDouble,
  bathroom: Bath,
  living: Sofa,
  kitchen: ChefHat,
  study: BookOpen,
  utility: Wrench,
};

const TYPE_LABEL: Record<CustomRoom['type'], string> = {
  bedroom: 'Bedroom · Air quality & closet moisture',
  bathroom: 'Bathroom · Zero cameras · Hygiene & moisture',
  living: 'Living / Dining · Dimmer lighting & climate',
  kitchen: 'Kitchen / Pantry · Lighting & outlet guard',
  study: 'Office / Study · Lighting & quiet outlet',
  utility: 'Utility / Garage · Moisture, fan & door latch',
};

export function CustomRoomPanel({
  room,
  roomTempF,
  waterPressurePsi,
  storageMode,
  onToggleCamera,
  onBackHome,
  onDeleteRoom,
  onUpdateRoom,
  onUpdateCustomBedroom,
  onUpdateCustomBathroom,
  onMarkCustomBathroomCleaned,
  onRunCustomToiletUv,
  onTestCustomToiletBacteria,
}: CustomRoomPanelProps) {
  const Icon = TYPE_ICON[room.type];
  const sceneLabel = (scene: LightingScene) =>
    scene === 'Cooking' ? (room.type === 'kitchen' ? 'Cooking' : 'Bright') : scene;
  const lightPct = room.lighting.enabled ? room.lighting.brightness : 0;
  const lightStyle = {
    background: `linear-gradient(to right, #2B59C3 0%, #2B59C3 ${lightPct}%, #DDD7CD ${lightPct}%, #DDD7CD 100%)`,
  };

  return (
    <div className="flex flex-col gap-2.5">
      {/* Header Banner */}
      <section
        aria-label={`${room.name} overview`}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] px-4 py-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Back to All Home overview"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-stone-soft border border-stone-border text-charcoal-ink hover:bg-stone-border transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cobalt/12 border border-cobalt/25 text-cobalt">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <h2 className="text-[20px] font-bold tracking-tight text-charcoal-ink leading-tight">
                {room.name}
              </h2>
              {room.type === 'bathroom' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-pine/12 border border-pine/30 px-2 py-0.5 font-mono text-xs font-bold text-pine">
                  <CameraOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>No Cameras</span>
                </span>
              )}
              <span className="font-mono text-xs font-medium text-pine tabular-nums">
                {roomTempF}°F · {room.humidityPct}% RH ·{' '}
                {room.lighting.enabled ? `Lights ${room.lighting.brightness}%` : 'Lights Off'}
              </span>
            </div>
            <p className="text-xs text-taupe mt-0.5 truncate">
              {TYPE_LABEL[room.type]} · Saved on-device
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onDeleteRoom(room.id)}
            aria-label={`Remove ${room.name}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-stone-soft border border-stone-border px-3 py-2 text-xs font-semibold text-taupe hover:text-red-alert hover:border-red-alert/40 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Remove</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-stone-soft border border-stone-border px-4 py-2 text-xs font-semibold text-charcoal-ink hover:bg-stone-border transition-colors cursor-pointer"
          >
            All Home
          </button>
        </div>
      </section>

      {/* Top Row: Camera (non-bathroom) at the top + Controls */}
      <div
        className={`grid grid-cols-1 gap-2.5 ${
          isCameraAllowedForRoom(room) ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : 'lg:grid-cols-2'
        } items-stretch`}
      >
        {isCameraAllowedForRoom(room) && (
          <RoomCameraCard
            label={room.name}
            scene={
              room.type === 'bedroom'
                ? 'bedroom'
                : room.type === 'kitchen'
                ? 'kitchen'
                : room.type === 'study'
                ? 'study'
                : room.type === 'utility'
                ? 'utility'
                : 'living'
            }
            enabled={room.cameraEnabled ?? room.type !== 'bedroom'}
            motionLabel={
              (room.cameraEnabled ?? room.type !== 'bedroom') ? 'Clear' : 'Privacy Off'
            }
            storageMode={storageMode}
            onToggle={(enabled) => onToggleCamera(room.id, enabled)}
          />
        )}

        {/* Specialized Bedroom or Bathroom console if matching type */}
        {room.type === 'bedroom' && room.bedroom ? (
          <RoomExtras
            room="Bedroom"
            extras={{
              bedroom: room.bedroom,
              extraBedrooms: {
                'Bedroom 2': room.bedroom,
                'Bedroom 3': room.bedroom,
              },
              library: {
                deskLampEnabled: false,
                deskLampLevel: 80,
                focusMode: false,
                doNotDisturb: false,
                humidityPct: 44,
              },
              bathroom: {
                mirrorDefogger: false,
                towelWarmer: false,
                exhaustFan: false,
                humidityPct: 49,
                pressureHpa: 1013,
                dewPointF: 52,
                toiletSensor: {
                  bacteriaCfu: 14,
                  uvSanitizing: false,
                  lastSanitizedLabel: '10h ago',
                  lidClosed: true,
                },
                cleaningLog: [],
              },
              kitchen: {
                rangeHoodLevel: 'Off',
                dishwasherRunning: false,
                underCabinetLight: false,
                smallAppliances: [],
              },
            }}
            bathroomTempF={roomTempF}
            waterPressurePsi={waterPressurePsi}
            stoveBurners={[]}
            thermalCutoffHoursRemaining={3}
            onCycleBurner={() => {}}
            onStoveAllOff={() => {}}
            onMarkBathroomCleaned={() => {}}
            onRunToiletUvSanitize={() => {}}
            onTestToiletBacteria={() => {}}
            onUpdateBedroom={(patch, logMsg) =>
              onUpdateCustomBedroom(room.id, patch, logMsg)
            }
            onUpdateLibrary={() => {}}
            onUpdateBathroom={() => {}}
            onUpdateKitchen={() => {}}
          />
        ) : room.type === 'bathroom' && room.bathroom ? (
          <RoomExtras
            room="Bathroom"
            extras={{
              bedroom: {
                wakeAlarmEnabled: false,
                wakeAlarmTime: '7:00',
                blackoutMode: false,
                whiteNoise: false,
                ceilingFan: false,
                humidityPct: 46,
                pm25: 5,
                co2Ppm: 540,
                vocIndex: 62,
                airPurifierOn: true,
                closet: { moisturePct: 45, dehumidifierOn: false, doorClosed: true },
              },
              extraBedrooms: {
                'Bedroom 2': {
                  wakeAlarmEnabled: false,
                  wakeAlarmTime: '7:00',
                  blackoutMode: false,
                  whiteNoise: false,
                  ceilingFan: false,
                  humidityPct: 46,
                  pm25: 5,
                  co2Ppm: 540,
                  vocIndex: 62,
                  airPurifierOn: true,
                  closet: { moisturePct: 45, dehumidifierOn: false, doorClosed: true },
                },
                'Bedroom 3': {
                  wakeAlarmEnabled: false,
                  wakeAlarmTime: '7:00',
                  blackoutMode: false,
                  whiteNoise: false,
                  ceilingFan: false,
                  humidityPct: 46,
                  pm25: 5,
                  co2Ppm: 540,
                  vocIndex: 62,
                  airPurifierOn: true,
                  closet: { moisturePct: 45, dehumidifierOn: false, doorClosed: true },
                },
              },
              library: {
                deskLampEnabled: false,
                deskLampLevel: 80,
                focusMode: false,
                doNotDisturb: false,
                humidityPct: 44,
              },
              bathroom: room.bathroom,
              kitchen: {
                rangeHoodLevel: 'Off',
                dishwasherRunning: false,
                underCabinetLight: false,
                smallAppliances: [],
              },
            }}
            bathroomTempF={roomTempF}
            waterPressurePsi={waterPressurePsi}
            stoveBurners={[]}
            thermalCutoffHoursRemaining={3}
            onCycleBurner={() => {}}
            onStoveAllOff={() => {}}
            onMarkBathroomCleaned={(itemId) =>
              onMarkCustomBathroomCleaned(room.id, itemId)
            }
            onRunToiletUvSanitize={() => onRunCustomToiletUv(room.id)}
            onTestToiletBacteria={() => onTestCustomToiletBacteria(room.id)}
            onUpdateBedroom={() => {}}
            onUpdateLibrary={() => {}}
            onUpdateBathroom={(patch, logMsg) =>
              onUpdateCustomBathroom(room.id, patch, logMsg)
            }
            onUpdateKitchen={() => {}}
          />
        ) : (
          <section
            aria-label={`${room.name} Environment Controls`}
            className="flex flex-col justify-between gap-3 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-4"
          >
            <div>
              <h2 className="text-[17px] font-bold tracking-tight text-charcoal-ink">
                Room Sensors & Switches
              </h2>
              <p className="text-xs text-taupe">
                Climate balance, outlet load, ventilation & door contact
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-3 py-2.5">
                <div className="flex items-center gap-1 text-xs font-semibold text-taupe">
                  <Droplets className="h-3.5 w-3.5 text-cobalt" />
                  <span>Moisture</span>
                </div>
                <div className="mt-1 font-mono text-[18px] font-bold text-charcoal-ink tabular-nums">
                  {room.humidityPct}% RH
                </div>
              </div>
              <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-3 py-2.5">
                <div className="flex items-center gap-1 text-xs font-semibold text-taupe">
                  <DoorClosed className="h-3.5 w-3.5 text-pine" />
                  <span>Door Contact</span>
                </div>
                <div className="mt-1 font-mono text-[18px] font-bold text-charcoal-ink">
                  {room.doorClosed ? 'Closed' : 'Open'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex items-center justify-between rounded-xl bg-stone-soft/75 border border-stone-border px-3 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <PlugZap className="h-4 w-4 text-cobalt shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-charcoal-ink truncate">
                      Wall Outlet
                    </div>
                    <div className="font-mono text-xs text-taupe tabular-nums">
                      {room.outletOn ? `${room.outletWatts}W live` : 'Off'}
                    </div>
                  </div>
                </div>
                <ToggleSwitch
                  size="sm"
                  checked={room.outletOn}
                  onChange={(checked) =>
                    onUpdateRoom(
                      room.id,
                      { outletOn: checked },
                      `${room.name} wall outlet ${checked ? 'turned on' : 'turned off'}`
                    )
                  }
                  label={`${room.name} wall outlet`}
                  activeColor="cobalt"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-stone-soft/75 border border-stone-border px-3 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Fan className="h-4 w-4 text-pine shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-charcoal-ink truncate">
                      Air Fan
                    </div>
                    <div className="font-mono text-xs text-taupe">
                      {room.fanOn ? 'Low' : 'Off'}
                    </div>
                  </div>
                </div>
                <ToggleSwitch
                  size="sm"
                  checked={room.fanOn}
                  onChange={(checked) =>
                    onUpdateRoom(
                      room.id,
                      { fanOn: checked },
                      `${room.name} fan ${checked ? 'turned on' : 'turned off'}`
                    )
                  }
                  label={`${room.name} fan`}
                  activeColor="pine"
                />
              </div>
            </div>
          </section>
        )}

        {/* Lighting card in top row only for camera-free rooms (bathrooms) */}
        {!isCameraAllowedForRoom(room) && (
          <section
            aria-label={`${room.name} Lighting`}
            className="flex flex-col justify-between gap-3 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    room.lighting.enabled
                      ? 'bg-amber-warn/20 border-amber-warn/50 text-amber-ink'
                      : 'bg-stone-soft border-stone-border text-taupe'
                  }`}
                >
                  <Lightbulb className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-[16px] font-bold text-charcoal-ink leading-tight">
                    {room.name} Lighting
                  </h2>
                  <div className="font-mono text-xs text-taupe tabular-nums">
                    {room.lighting.enabled
                      ? `${room.lighting.brightness}% · ${room.lighting.scene}`
                      : 'Off'}
                  </div>
                </div>
              </div>

              <ToggleSwitch
                size="sm"
                checked={room.lighting.enabled}
                onChange={(checked) =>
                  onUpdateRoom(
                    room.id,
                    { lighting: { ...room.lighting, enabled: checked } },
                    `${room.name} lighting ${checked ? 'turned on' : 'turned off'}`
                  )
                }
                label={`${room.name} lighting`}
                activeColor="charcoal"
              />
            </div>

            <div>
              <label htmlFor={`custom-light-${room.id}`} className="sr-only">
                {room.name} brightness percentage
              </label>
              <input
                id={`custom-light-${room.id}`}
                type="range"
                min={0}
                max={100}
                disabled={!room.lighting.enabled}
                value={room.lighting.brightness}
                onChange={(e) =>
                  onUpdateRoom(room.id, {
                    lighting: {
                      ...room.lighting,
                      enabled: true,
                      brightness: Number(e.target.value),
                      scene: 'Custom',
                    },
                  })
                }
                className="orbit-slider"
                style={lightStyle}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['Cooking', 'Evening', 'Night'] as LightingScene[]).map((scene) => {
                const active = room.lighting.enabled && room.lighting.scene === scene;
                return (
                  <button
                    key={scene}
                    type="button"
                    onClick={() =>
                      onUpdateRoom(
                        room.id,
                        {
                          lighting: {
                            enabled: true,
                            scene,
                            brightness: getSceneBrightness(scene),
                          },
                        },
                        `${room.name} lighting scene: ${scene}`
                      )
                    }
                    aria-pressed={active}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-cobalt text-white'
                        : 'bg-stone-soft text-charcoal-ink hover:bg-stone-border'
                    }`}
                  >
                    {sceneLabel(scene)}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Compact Lighting bar for non-bathroom rooms (bathroom shows Lighting in top row beside Environment) */}
      {isCameraAllowedForRoom(room) && (
        <section
          aria-label={`${room.name} Lighting`}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] px-4 py-3"
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                room.lighting.enabled
                  ? 'bg-amber-warn/20 border-amber-warn/50 text-amber-ink'
                  : 'bg-stone-soft border-stone-border text-taupe'
              }`}
            >
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-[14.5px] font-bold text-charcoal-ink leading-tight">
                {room.name} Lighting
              </h2>
              <div className="font-mono text-xs text-taupe tabular-nums">
                {room.lighting.enabled
                  ? `${room.lighting.brightness}% · ${room.lighting.scene}`
                  : 'Off'}
              </div>
            </div>
          </div>

          <div className="flex-1 min-w-[140px]">
            <label htmlFor={`custom-light-bar-${room.id}`} className="sr-only">
              {room.name} brightness percentage
            </label>
            <input
              id={`custom-light-bar-${room.id}`}
              type="range"
              min={0}
              max={100}
              disabled={!room.lighting.enabled}
              value={room.lighting.brightness}
              onChange={(e) =>
                onUpdateRoom(room.id, {
                  lighting: {
                    ...room.lighting,
                    enabled: true,
                    brightness: Number(e.target.value),
                    scene: 'Custom',
                  },
                })
              }
              className="orbit-slider"
              style={lightStyle}
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {(['Cooking', 'Evening', 'Night'] as LightingScene[]).map((scene) => {
              const active = room.lighting.enabled && room.lighting.scene === scene;
              return (
                <button
                  key={scene}
                  type="button"
                  onClick={() =>
                    onUpdateRoom(
                      room.id,
                      {
                        lighting: {
                          enabled: true,
                          scene,
                          brightness: getSceneBrightness(scene),
                        },
                      },
                      `${room.name} lighting scene: ${scene}`
                    )
                  }
                  aria-pressed={active}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-cobalt text-white'
                      : 'bg-stone-soft text-charcoal-ink hover:bg-stone-border'
                  }`}
                >
                  {sceneLabel(scene)}
                </button>
              );
            })}
            <ToggleSwitch
              size="sm"
              checked={room.lighting.enabled}
              onChange={(checked) =>
                onUpdateRoom(
                  room.id,
                  { lighting: { ...room.lighting, enabled: checked } },
                  `${room.name} lighting ${checked ? 'turned on' : 'turned off'}`
                )
              }
              label={`${room.name} lighting`}
              activeColor="charcoal"
            />
          </div>
        </section>
      )}
    </div>
  );
}
