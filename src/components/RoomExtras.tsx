import {
  AlarmClock,
  AlertTriangle,
  BellOff,
  BookOpen,
  CameraOff,
  CheckCircle2,
  Droplets,
  Fan,
  Gauge,
  LampDesk,
  Moon,
  Sparkles,
  Thermometer,
  ThermometerSnowflake,
  Utensils,
  Volume2,
  Wind,
} from 'lucide-react';
import type {
  HomeState,
  SpecificRoomId,
  StoveBurner,
  StoveBurnerLevel,
} from '../types/hestia';
import {
  evaluateAirQuality,
  evaluateBacteriaStatus,
  evaluateClosetMoisture,
} from '../utils/hestiaEngine';
import { StoveMonitor } from './StoveMonitor';
import { ToggleSwitch } from './ToggleSwitch';

interface RoomExtrasProps {
  room: Exclude<SpecificRoomId, 'Livingroom'>;
  extras: HomeState['roomExtras'];
  bathroomTempF: number;
  waterPressurePsi: number;
  stoveBurners: StoveBurner[];
  thermalCutoffHoursRemaining: number;
  onCycleBurner: (id: string, nextLevel: StoveBurnerLevel) => void;
  onStoveAllOff: () => void;
  onMarkBathroomCleaned: (id: string) => void;
  onRunToiletUvSanitize: () => void;
  onTestToiletBacteria: () => void;
  onUpdateBedroom: (patch: Partial<HomeState['roomExtras']['bedroom']>, logMsg: string) => void;
  onUpdateLibrary: (patch: Partial<HomeState['roomExtras']['library']>, logMsg: string) => void;
  onUpdateBathroom: (patch: Partial<HomeState['roomExtras']['bathroom']>, logMsg: string) => void;
  onUpdateKitchen: (patch: Partial<HomeState['roomExtras']['kitchen']>, logMsg: string) => void;
  fridge?: HomeState['fridge'];
  onToggleFridgeEco?: (enabled: boolean) => void;
  onToggleFridgeControl?: (enabled: boolean) => void;
  onToggleFridgeDoorAjar?: () => void;
  onResetThermalCutoff?: () => void;
}

export function RoomExtras({
  room,
  extras,
  bathroomTempF,
  waterPressurePsi,
  stoveBurners,
  thermalCutoffHoursRemaining,
  onCycleBurner,
  onStoveAllOff,
  onMarkBathroomCleaned,
  onRunToiletUvSanitize,
  onTestToiletBacteria,
  onUpdateBedroom,
  onUpdateLibrary,
  onUpdateBathroom,
  onUpdateKitchen,
  fridge,
  onToggleFridgeEco,
  onToggleFridgeControl,
  onToggleFridgeDoorAjar,
  onResetThermalCutoff,
}: RoomExtrasProps) {
  if (room === 'Bedroom' || room === 'Bedroom 2' || room === 'Bedroom 3') {
    const b =
      room === 'Bedroom' ? extras.bedroom : extras.extraBedrooms[room];
    const aq = evaluateAirQuality(b.pm25, b.co2Ppm);
    const closet = evaluateClosetMoisture(b.closet.moisturePct);
    const aqBadge =
      aq.label === 'Good'
        ? 'bg-sage/20 text-pine border-sage/35'
        : aq.label === 'Moderate'
        ? 'bg-amber-warn/20 text-[#8A5D0A] border-amber-warn/40'
        : 'bg-red-alert/15 text-red-alert border-red-alert/35';
    const closetBadge =
      closet.label === 'Fresh'
        ? 'bg-sage/20 text-pine border-sage/35'
        : closet.label === 'Watch'
        ? 'bg-amber-warn/20 text-[#8A5D0A] border-amber-warn/40'
        : 'bg-red-alert/15 text-red-alert border-red-alert/35';
    const closetBar =
      closet.label === 'Musty Risk'
        ? 'bg-red-alert'
        : closet.label === 'Watch'
        ? 'bg-amber-warn'
        : 'bg-pine';

    return (
      <section
        aria-label="Bedroom Air Quality, Closet Moisture and Sleep Controls"
        className="flex flex-col justify-between gap-2.5 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-4 h-full"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-bold tracking-tight text-charcoal-ink leading-snug">
              Air Quality, Closet & Sleep
            </h2>
            <p className="text-[11px] text-taupe">
              Room air quality, humidity, anti-musty closet guard & sleep gear
            </p>
          </div>
          <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-bold ${aqBadge}`}>
            AQI: {aq.label} ({aq.score})
          </span>
        </div>

        {/* Air Quality & Moisture Telemetry Row */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
            <div className="flex items-center gap-1 text-[10px] font-semibold text-taupe">
              <Wind className="h-3 w-3 text-pine" />
              <span>Air Quality</span>
            </div>
            <div className="mt-0.5 font-mono text-[14.5px] font-bold text-charcoal-ink tabular-nums leading-tight">
              {b.pm25} µg/m³
            </div>
            <div className="font-mono text-[9.5px] text-taupe tabular-nums">
              PM2.5 · {b.co2Ppm} ppm CO₂
            </div>
          </div>

          <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
            <div className="flex items-center gap-1 text-[10px] font-semibold text-taupe">
              <Droplets className="h-3 w-3 text-cobalt" />
              <span>Room Moisture</span>
            </div>
            <div className="mt-0.5 font-mono text-[14.5px] font-bold text-charcoal-ink tabular-nums leading-tight">
              {b.humidityPct}% RH
            </div>
            <div className="font-mono text-[9.5px] text-taupe tabular-nums">
              VOC Index {b.vocIndex}
            </div>
          </div>

          <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-semibold text-taupe">Closet</span>
              <span className={`rounded-full border px-1.5 py-0.2 font-mono text-[8.5px] font-bold ${closetBadge}`}>
                {closet.label}
              </span>
            </div>
            <div className="mt-0.5 font-mono text-[14.5px] font-bold text-charcoal-ink tabular-nums leading-tight">
              {b.closet.moisturePct}% RH
            </div>
            <div className="font-mono text-[9.5px] text-taupe">
              Door {b.closet.doorClosed ? 'Closed' : 'Open'}
            </div>
          </div>
        </div>

        {/* Closet Moisture & Anti-Musty Dehumidifier Card */}
        <div className="rounded-xl bg-stone-soft/75 border border-stone-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[12.5px] font-bold text-charcoal-ink leading-tight">
                Closet Moisture Guard
              </div>
              <div className="text-[10.5px] text-taupe">
                {closet.note}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const nextMoisture = b.closet.moisturePct >= 62 ? 44 : 68;
                  onUpdateBedroom(
                    {
                      closet: { ...b.closet, moisturePct: nextMoisture },
                    },
                    nextMoisture >= 62
                      ? 'Closet moisture alert: 68% RH (Musty Risk)'
                      : 'Closet moisture returned to 44% RH (Fresh)'
                  );
                }}
                className="rounded-full bg-ivory border border-stone-border px-2.5 py-1 text-[10.5px] font-semibold text-charcoal-ink hover:bg-white cursor-pointer whitespace-nowrap"
              >
                {b.closet.moisturePct >= 62 ? 'Clear Test' : 'Test Damp'}
              </button>
              <div className="flex items-center gap-1.5">
                <span className="text-[10.5px] font-semibold text-charcoal-ink">
                  Dehumidifier
                </span>
                <ToggleSwitch
                  size="sm"
                  checked={b.closet.dehumidifierOn}
                  onChange={(checked) =>
                    onUpdateBedroom(
                      {
                        closet: {
                          ...b.closet,
                          dehumidifierOn: checked,
                          moisturePct: checked ? Math.min(44, b.closet.moisturePct) : b.closet.moisturePct,
                        },
                      },
                      `Closet dehumidifier ${checked ? 'started (preventing musty odor)' : 'paused'}`
                    )
                  }
                  label="Closet dehumidifier"
                  activeColor="pine"
                />
              </div>
            </div>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-border">
            <div
              className={`h-full rounded-full transition-all duration-300 ${closetBar}`}
              style={{ width: `${Math.min(100, b.closet.moisturePct)}%` }}
            />
          </div>
        </div>

        {/* Sleep & Air Purifier Switches */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="flex items-center justify-between rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-charcoal-ink truncate">
                Purifier
              </div>
              <div className="font-mono text-[9.5px] text-taupe">
                {b.airPurifierOn ? 'HEPA On' : 'Idle'}
              </div>
            </div>
            <ToggleSwitch
              size="sm"
              checked={b.airPurifierOn}
              onChange={(checked) =>
                onUpdateBedroom(
                  { airPurifierOn: checked, pm25: checked ? 4 : 14 },
                  `Bedroom air purifier ${checked ? 'running' : 'paused'}`
                )
              }
              label="Bedroom air purifier"
              activeColor="pine"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-charcoal-ink truncate">
                Alarm
              </div>
              <div className="font-mono text-[9.5px] text-taupe tabular-nums">
                {b.wakeAlarmTime} AM
              </div>
            </div>
            <ToggleSwitch
              size="sm"
              checked={b.wakeAlarmEnabled}
              onChange={(checked) =>
                onUpdateBedroom(
                  { wakeAlarmEnabled: checked },
                  `Bedroom wake alarm ${checked ? `enabled (${b.wakeAlarmTime} AM)` : 'turned off'}`
                )
              }
              label="Bedroom wake alarm"
              activeColor="pine"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-charcoal-ink truncate">
                Noise
              </div>
              <div className="font-mono text-[9.5px] text-taupe">
                Rain loop
              </div>
            </div>
            <ToggleSwitch
              size="sm"
              checked={b.whiteNoise}
              onChange={(checked) =>
                onUpdateBedroom(
                  { whiteNoise: checked },
                  `Bedroom white noise ${checked ? 'started' : 'stopped'}`
                )
              }
              label="Bedroom white noise"
              activeColor="cobalt"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-charcoal-ink truncate">
                Fan
              </div>
              <div className="font-mono text-[9.5px] text-taupe">
                {b.ceilingFan ? 'Low' : 'Off'}
              </div>
            </div>
            <ToggleSwitch
              size="sm"
              checked={b.ceilingFan}
              onChange={(checked) =>
                onUpdateBedroom(
                  { ceilingFan: checked },
                  `Bedroom ceiling fan ${checked ? 'turned on (low)' : 'turned off'}`
                )
              }
              label="Bedroom ceiling fan"
              activeColor="charcoal"
            />
          </div>
        </div>
      </section>
    );
  }

  if (room === 'Library') {
    const l = extras.library;
    const lampStyle = {
      background: `linear-gradient(to right, #2B59C3 0%, #2B59C3 ${l.deskLampEnabled ? l.deskLampLevel : 0}%, #DDD7CD ${l.deskLampEnabled ? l.deskLampLevel : 0}%, #DDD7CD 100%)`,
    };
    return (
      <section
        aria-label="Library Reading and Study Controls"
        className="flex flex-col justify-between gap-2.5 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-4 h-full"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[16.5px] font-bold tracking-tight text-charcoal-ink leading-tight">
              Reading & Study Controls
            </h2>
            <p className="text-[11px] text-taupe">
              Desk task lighting, acoustic focus & room comfort balance
            </p>
          </div>
          <BookOpen className="h-4.5 w-4.5 text-cobalt shrink-0" />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
            <div className="text-[10px] font-semibold text-taupe">Humidity</div>
            <div className="mt-0.5 font-mono text-[15px] font-bold text-charcoal-ink tabular-nums leading-tight">
              {l.humidityPct}% RH
            </div>
            <div className="font-mono text-[9.5px] text-pine">Paper safe</div>
          </div>
          <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
            <div className="text-[10px] font-semibold text-taupe">Desk Lamp</div>
            <div className="mt-0.5 font-mono text-[15px] font-bold text-charcoal-ink tabular-nums leading-tight">
              {l.deskLampEnabled ? `${l.deskLampLevel}%` : 'Off'}
            </div>
            <div className="font-mono text-[9.5px] text-taupe">Task beam</div>
          </div>
          <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
            <div className="text-[10px] font-semibold text-taupe">Acoustics</div>
            <div className="mt-0.5 font-mono text-[15px] font-bold text-charcoal-ink leading-tight">
              {l.doNotDisturb ? 'Quiet' : 'Open'}
            </div>
            <div className="font-mono text-[9.5px] text-taupe">
              {l.focusMode ? 'Focus on' : 'Normal'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-2">
          <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-3 py-2">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <LampDesk className="h-3.5 w-3.5 text-charcoal-ink shrink-0" />
                <span className="text-[12.5px] font-bold text-charcoal-ink truncate">
                  Desk Lamp
                </span>
                <span className="font-mono text-[10.5px] text-taupe tabular-nums">
                  {l.deskLampEnabled ? `${l.deskLampLevel}%` : 'Off'}
                </span>
              </div>
              <ToggleSwitch
                size="sm"
                checked={l.deskLampEnabled}
                onChange={(checked) =>
                  onUpdateLibrary(
                    { deskLampEnabled: checked },
                    `Library desk lamp ${checked ? 'turned on' : 'turned off'}`
                  )
                }
                label="Library desk lamp"
                activeColor="cobalt"
              />
            </div>
            <label htmlFor="library-desk-lamp" className="sr-only">
              Library desk lamp brightness
            </label>
            <input
              id="library-desk-lamp"
              type="range"
              min={10}
              max={100}
              disabled={!l.deskLampEnabled}
              value={l.deskLampLevel}
              onChange={(e) =>
                onUpdateLibrary(
                  { deskLampLevel: Number(e.target.value) },
                  `Library desk lamp set to ${e.target.value}%`
                )
              }
              className="orbit-slider"
              style={lampStyle}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-1 gap-1.5">
            <div className="flex items-center justify-between rounded-xl bg-stone-soft/75 border border-stone-border px-3 py-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles className="h-3.5 w-3.5 text-pine shrink-0" />
                <span className="text-[12px] font-bold text-charcoal-ink truncate">
                  Focus Mode
                </span>
              </div>
              <ToggleSwitch
                size="sm"
                checked={l.focusMode}
                onChange={(checked) =>
                  onUpdateLibrary(
                    { focusMode: checked },
                    `Library focus mode ${checked ? 'enabled' : 'disabled'}`
                  )
                }
                label="Library focus mode"
                activeColor="pine"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-stone-soft/75 border border-stone-border px-3 py-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <BellOff className="h-3.5 w-3.5 text-charcoal-ink shrink-0" />
                <span className="text-[12px] font-bold text-charcoal-ink truncate">
                  Quiet / DND
                </span>
              </div>
              <ToggleSwitch
                size="sm"
                checked={l.doNotDisturb}
                onChange={(checked) =>
                  onUpdateLibrary(
                    { doNotDisturb: checked },
                    `Library Do Not Disturb ${checked ? 'enabled' : 'disabled'}`
                  )
                }
                label="Library Do Not Disturb"
                activeColor="charcoal"
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (room === 'Bathroom') {
    const ba = extras.bathroom;
    const bacteria = evaluateBacteriaStatus(ba.toiletSensor.bacteriaCfu);
    const barColor =
      bacteria.level === 'High'
        ? 'bg-red-alert'
        : bacteria.level === 'Elevated'
        ? 'bg-amber-warn'
        : 'bg-pine';
    const badgeColor =
      bacteria.level === 'High'
        ? 'bg-red-alert/15 text-red-alert border-red-alert/30'
        : bacteria.level === 'Elevated'
        ? 'bg-amber-warn/20 text-[#8A5D0A] border-amber-warn/40'
        : 'bg-sage/20 text-pine border-sage/35';

    return (
      <section
        aria-label="Bathroom Environment, Privacy and Hygiene Monitor"
        className="flex flex-col gap-2.5 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-3.5"
      >
        {/* Header + Zero Cameras Guarantee */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16.5px] font-bold tracking-tight text-charcoal-ink leading-tight">
              Environment & Hygiene
            </h2>
            <p className="text-[11px] text-taupe">
              Moisture, temp, pressure, cleaning log & smart toilet sensor
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-pine/12 border border-pine/30 px-2.5 py-1 font-mono text-[10px] font-bold text-pine whitespace-nowrap">
            <CameraOff className="h-3 w-3 shrink-0" />
            <span>NO CAMERAS · PRIVACY ZONE</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 items-stretch">
          {/* Left Column: Telemetry + Smart Toilet Bacteria Sensor */}
          <div className="flex flex-col justify-between gap-2">
            {/* Moisture / Temp / Pressure Telemetry Row */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
                <div className="flex items-center gap-1 text-[10px] font-semibold text-taupe">
                  <Droplets className="h-3 w-3 text-cobalt" />
                  <span>Moisture</span>
                </div>
                <div className="mt-0.5 font-mono text-[15px] font-bold text-charcoal-ink tabular-nums leading-tight">
                  {ba.humidityPct}% RH
                </div>
                <div className="font-mono text-[9.5px] text-taupe tabular-nums">
                  Dew {ba.dewPointF}°F
                </div>
              </div>

              <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
                <div className="flex items-center gap-1 text-[10px] font-semibold text-taupe">
                  <Thermometer className="h-3 w-3 text-amber-warn" />
                  <span>Temp</span>
                </div>
                <div className="mt-0.5 font-mono text-[15px] font-bold text-charcoal-ink tabular-nums leading-tight">
                  {bathroomTempF}°F
                </div>
                <div className="font-mono text-[9.5px] text-taupe">
                  Floor radiant
                </div>
              </div>

              <div className="rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
                <div className="flex items-center gap-1 text-[10px] font-semibold text-taupe">
                  <Gauge className="h-3 w-3 text-pine" />
                  <span>Pressure</span>
                </div>
                <div className="mt-0.5 font-mono text-[15px] font-bold text-charcoal-ink tabular-nums leading-tight">
                  {waterPressurePsi} PSI
                </div>
                <div className="font-mono text-[9.5px] text-taupe tabular-nums">
                  {ba.pressureHpa} hPa
                </div>
              </div>
            </div>

            {/* Smart Toilet Optical ATP Bacteria Sensor */}
            <div className="rounded-xl bg-stone-soft/75 border border-stone-border p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12.5px] font-bold text-charcoal-ink">
                      Smart Toilet Bacteria Sensor
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-bold ${badgeColor}`}
                    >
                      {bacteria.level}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-taupe tabular-nums">
                    ATP: {ba.toiletSensor.bacteriaCfu} CFU/cm² · Lid {ba.toiletSensor.lidClosed ? 'Closed' : 'Open'} · {ba.toiletSensor.lastSanitizedLabel}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onTestToiletBacteria}
                    className="rounded-full bg-ivory border border-stone-border px-2.5 py-1 text-[10.5px] font-semibold text-charcoal-ink hover:bg-white cursor-pointer whitespace-nowrap"
                  >
                    {bacteria.level === 'High' || bacteria.level === 'Elevated' ? 'Re-scan' : 'Test Alert'}
                  </button>
                  <button
                    type="button"
                    onClick={onRunToiletUvSanitize}
                    className="inline-flex items-center gap-1 rounded-full bg-cobalt px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-cobalt-dark cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>UV-C Sanitize</span>
                  </button>
                </div>
              </div>

              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-border">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${Math.max(4, bacteria.pct)}%` }}
                />
              </div>
              <p className="mt-1 text-[10px] text-taupe">{bacteria.recommendation}</p>
            </div>
          </div>

          {/* Right Column: Fixture Last-Cleaned Tracker + Defogger/Towel/Exhaust */}
          <div className="flex flex-col justify-between gap-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {ba.cleaningLog.map((item) => {
                const fresh = item.daysAgo === 0;
                const overdue = item.daysAgo >= 4;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[11.5px] font-bold text-charcoal-ink truncate">
                        {fresh && <CheckCircle2 className="h-3 w-3 text-pine shrink-0" />}
                        <span className="truncate">{item.label}</span>
                      </div>
                      <div
                        className={`font-mono text-[9.5px] ${
                          fresh
                            ? 'text-pine font-semibold'
                            : overdue
                            ? 'text-[#9A6808] font-semibold'
                            : 'text-taupe'
                        }`}
                      >
                        Cleaned: {item.lastCleanedLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onMarkBathroomCleaned(item.id)}
                      className="shrink-0 rounded-full bg-ivory hover:bg-white border border-stone-border px-2 py-0.5 text-[10px] font-semibold text-charcoal-ink cursor-pointer whitespace-nowrap"
                    >
                      {fresh ? 'Logged' : 'Clean Now'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="flex items-center justify-between gap-1.5 rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2">
                <span className="text-[11px] font-semibold text-charcoal-ink truncate">Defogger</span>
                <ToggleSwitch
                  size="sm"
                  checked={ba.mirrorDefogger}
                  onChange={(checked) =>
                    onUpdateBathroom(
                      { mirrorDefogger: checked },
                      `Bathroom mirror defogger ${checked ? 'enabled' : 'turned off'}`
                    )
                  }
                  label="Bathroom mirror defogger"
                  activeColor="cobalt"
                />
              </div>
              <div className="flex items-center justify-between gap-1.5 rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2">
                <span className="text-[11px] font-semibold text-charcoal-ink truncate">Towel Rack</span>
                <ToggleSwitch
                  size="sm"
                  checked={ba.towelWarmer}
                  onChange={(checked) =>
                    onUpdateBathroom(
                      { towelWarmer: checked },
                      `Heated towel rack ${checked ? 'turned on' : 'turned off'}`
                    )
                  }
                  label="Heated towel rack"
                  activeColor="pine"
                />
              </div>
              <div className="flex items-center justify-between gap-1.5 rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-charcoal-ink truncate">
                  <Wind className="h-3 w-3 text-taupe shrink-0" />
                  Exhaust
                </span>
                <ToggleSwitch
                  size="sm"
                  checked={ba.exhaustFan}
                  onChange={(checked) =>
                    onUpdateBathroom(
                      { exhaustFan: checked, humidityPct: checked ? 44 : 52, dewPointF: checked ? 49 : 54 },
                      `Bathroom exhaust fan ${checked ? 'started (moisture dropping)' : 'returned to auto'}`
                    )
                  }
                  label="Bathroom exhaust fan"
                  activeColor="charcoal"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Kitchen
  const k = extras.kitchen;
  return (
    <section
      aria-label="Kitchen Appliances and Ventilation"
      className="flex flex-col justify-between gap-2 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-3.5 h-full"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[16.5px] font-bold tracking-tight text-charcoal-ink leading-tight">
            Appliances & Ventilation
          </h2>
          <p className="text-[11px] text-taupe">
            Stove monitor, range hood, fridge, under-cabinet light & dishwasher
          </p>
        </div>
        <Utensils className="h-4.5 w-4.5 text-pine shrink-0" />
      </div>

      <StoveMonitor
        burners={stoveBurners}
        thermalCutoffHoursRemaining={thermalCutoffHoursRemaining}
        onCycleBurner={onCycleBurner}
        onAllOff={onStoveAllOff}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
        <div className="flex items-center justify-between gap-1.5 rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
          <div className="min-w-0">
            <div className="text-[11.5px] font-bold text-charcoal-ink truncate">
              Hood Vent
            </div>
            <div className="flex items-center gap-1 mt-1">
              {(['Off', 'Low', 'High'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() =>
                    onUpdateKitchen(
                      { rangeHoodLevel: lvl },
                      `Kitchen range hood set to ${lvl}`
                    )
                  }
                  aria-pressed={k.rangeHoodLevel === lvl}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                    k.rangeHoodLevel === lvl
                      ? 'bg-charcoal text-white'
                      : 'bg-ivory border border-stone-border text-charcoal-ink hover:bg-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
          <div className="min-w-0">
            <div className="text-[11.5px] font-bold text-charcoal-ink truncate">
              Under-Cabinet
            </div>
            <div className="text-[10px] text-taupe">
              3000K task
            </div>
          </div>
          <ToggleSwitch
            size="sm"
            checked={k.underCabinetLight}
            onChange={(checked) =>
              onUpdateKitchen(
                { underCabinetLight: checked },
                `Under-cabinet light ${checked ? 'turned on' : 'turned off'}`
              )
            }
            label="Under-cabinet task light"
            activeColor="cobalt"
          />
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-soft/75 border border-stone-border px-2.5 py-2">
          <div className="min-w-0">
            <div className="text-[11.5px] font-bold text-charcoal-ink truncate">
              Dishwasher
            </div>
            <div className="font-mono text-[10px] text-taupe truncate">
              {k.dishwasherRunning ? 'Eco · 48m' : 'Standby'}
            </div>
          </div>
          <ToggleSwitch
            size="sm"
            checked={k.dishwasherRunning}
            onChange={(checked) =>
              onUpdateKitchen(
                { dishwasherRunning: checked },
                `Dishwasher ${checked ? 'eco cycle started' : 'paused'}`
              )
            }
            label="Kitchen dishwasher cycle"
            activeColor="pine"
          />
        </div>
      </div>

      {/* Integrated Fridge & Kitchen Circuit Control */}
      {fridge && onToggleFridgeEco && onToggleFridgeControl && onToggleFridgeDoorAjar && onResetThermalCutoff && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-stone-soft/75 border border-stone-border px-3 py-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <ThermometerSnowflake className="h-4 w-4 text-sage shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-bold text-charcoal-ink">Fridge</span>
                <span className="font-mono text-[11px] font-semibold text-charcoal-ink tabular-nums">
                  {fridge.tempF}°F
                </span>
                <span className={`font-mono text-[10px] font-semibold ${fridge.ecoMode ? 'text-pine' : 'text-taupe'}`}>
                  {fridge.ecoMode ? 'Eco' : 'Standard'}
                </span>
              </div>
              <div className="font-mono text-[9.5px] text-taupe tabular-nums">
                3h thermal guard · {fridge.thermalCutoffHoursRemaining.toFixed(1)}h left
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleFridgeDoorAjar}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                fridge.doorAjar
                  ? 'bg-amber-warn text-white hover:brightness-95'
                  : 'bg-sage/20 text-pine border border-sage/40 hover:bg-sage/30'
              }`}
            >
              <AlertTriangle className="h-3 w-3 shrink-0" />
              <span>{fridge.doorAjar ? 'Door Ajar · Clear' : 'Door Closed · Test'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onResetThermalCutoff}
              className="rounded-full bg-ivory border border-stone-border px-2 py-0.5 text-[10px] font-semibold text-charcoal-ink hover:bg-white cursor-pointer whitespace-nowrap"
            >
              Reset Guard
            </button>
            <div className="flex items-center gap-1">
              <span className="text-[10.5px] font-semibold text-charcoal-ink">Eco</span>
              <ToggleSwitch
                size="sm"
                checked={fridge.ecoMode}
                onChange={onToggleFridgeEco}
                label="Fridge Eco Mode"
                activeColor="pine"
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10.5px] font-semibold text-charcoal-ink">Circuit</span>
              <ToggleSwitch
                size="sm"
                checked={fridge.controlEnabled}
                onChange={onToggleFridgeControl}
                label="Kitchen circuit control"
                activeColor="pine"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
