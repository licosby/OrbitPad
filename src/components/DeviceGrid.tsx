import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChefHat,
  Droplets,
  Flame,
  Lightbulb,
  Minus,
  Plus,
  ThermometerSnowflake,
} from 'lucide-react';
import type {
  HomeState,
  IntercomRoom,
  LightingScene,
  RoomId,
} from '../types/hestia';
import {
  CLIMATE_MAX,
  CLIMATE_MIN,
  computePipeHealthSummary,
  getShutterDetentHit,
  getShutterPresetLabel,
  isDeviceInRoom,
} from '../utils/hestiaEngine';
import { RoomIntercom } from './RoomIntercom';
import { SmallAppliancesCard } from './SmallAppliancesCard';
import { ToggleSwitch } from './ToggleSwitch';

interface DeviceGridProps {
  state: HomeState;
  selectedRoom: RoomId;
  onSetShutters: (position: number, sourceLabel?: string, commitLog?: boolean) => void;
  onToggleShuttersEnabled: (enabled: boolean) => void;
  onStepClimate: (nextTemp: number) => void;
  onToggleClimateAuto: (enabled: boolean) => void;
  onToggleFridgeEco: (enabled: boolean) => void;
  onToggleFridgeControl: (enabled: boolean) => void;
  onToggleFridgeDoorAjar: () => void;
  onResetThermalCutoff: () => void;
  onStoveAllOff: () => void;
  intercomTargets?: IntercomRoom[];
  onSelectIntercomTarget: (room: IntercomRoom) => void;
  onCompleteIntercomPage: (room: IntercomRoom, durationSec: number) => void;
  onToggleLighting: (enabled: boolean) => void;
  onSetLightingBrightness: (brightness: number) => void;
  onSelectLightingScene: (scene: LightingScene) => void;
  onToggleWaterMain: (open: boolean) => void;
  onTriggerFireRule: () => void;
  onResetFireRule: () => void;
  onToggleSmallAppliance: (id: string, nextOn: boolean) => void;
  onSmallAppliancesAllOff: () => void;
}

export function DeviceGrid({
  state,
  selectedRoom,
  onSetShutters,
  onToggleShuttersEnabled,
  onStepClimate,
  onToggleClimateAuto,
  onToggleFridgeEco,
  onToggleFridgeControl,
  onToggleFridgeDoorAjar,
  onResetThermalCutoff,
  onStoveAllOff,
  intercomTargets,
  onSelectIntercomTarget,
  onCompleteIntercomPage,
  onToggleLighting,
  onSetLightingBrightness,
  onSelectLightingScene,
  onToggleWaterMain,
  onTriggerFireRule,
  onResetFireRule,
  onToggleSmallAppliance,
  onSmallAppliancesAllOff,
}: DeviceGridProps) {
  const isAll = selectedRoom === 'All Home';
  const match = (_id: Parameters<typeof isDeviceInRoom>[0]) => ({
    highlighted: false,
    dimmed: false,
  });

  const shutterPct = state.shutters.position;
  const shutterStyle = {
    background: `linear-gradient(to right, #2B59C3 0%, #2B59C3 ${shutterPct}%, #DDD7CD ${shutterPct}%, #DDD7CD 100%)`,
  };
  const [isDraggingShutter, setIsDraggingShutter] = useState(false);
  const [detentPulse, setDetentPulse] = useState<'none' | 'minor' | 'major'>('none');
  const [rippleKey, setRippleKey] = useState(0);
  const [readoutPopKey, setReadoutPopKey] = useState(0);
  const dragStartPosRef = useRef<number | null>(null);
  const lastPosRef = useRef<number>(state.shutters.position);
  const detentTimerRef = useRef<number | null>(null);

  useEffect(() => {
    lastPosRef.current = state.shutters.position;
  }, [state.shutters.position]);

  useEffect(() => {
    return () => {
      if (detentTimerRef.current !== null) {
        window.clearTimeout(detentTimerRef.current);
      }
    };
  }, []);

  const triggerShutterHaptic = (level: 'minor' | 'major') => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(level === 'major' ? 14 : 5);
      }
    } catch {
      // Ignore haptic API restrictions on unsupported devices
    }

    setDetentPulse(level);
    if (level === 'major') {
      setRippleKey((k) => k + 1);
      setReadoutPopKey((k) => k + 1);
    }
    if (detentTimerRef.current !== null) {
      window.clearTimeout(detentTimerRef.current);
    }
    detentTimerRef.current = window.setTimeout(() => {
      setDetentPulse('none');
    }, level === 'major' ? 260 : 140);
  };

  const handleShutterDragChange = (nextVal: number) => {
    const hit = getShutterDetentHit(lastPosRef.current, nextVal);
    if (hit) {
      triggerShutterHaptic(hit.level);
    }
    lastPosRef.current = nextVal;
    if (dragStartPosRef.current === null) {
      dragStartPosRef.current = state.shutters.position;
    }
    onSetShutters(nextVal, 'manual slider', false);
  };

  const handleShutterDragEnd = () => {
    if (isDraggingShutter) {
      setIsDraggingShutter(false);
    }
    if (dragStartPosRef.current !== null) {
      const moved = dragStartPosRef.current !== lastPosRef.current;
      dragStartPosRef.current = null;
      if (moved) {
        triggerShutterHaptic('minor');
        onSetShutters(lastPosRef.current, 'manual slider', true);
      }
    }
  };

  const activeLighting =
    selectedRoom === 'All Home'
      ? state.lighting
      : state.roomLighting[selectedRoom];
  const lightPct = activeLighting.enabled ? activeLighting.brightness : 0;
  const lightStyle = {
    background: `linear-gradient(to right, #2B59C3 0%, #2B59C3 ${lightPct}%, #DDD7CD ${lightPct}%, #DDD7CD 100%)`,
  };
  const thumbPercentStyle = {
    left: `calc(${shutterPct}% + ${(12 - shutterPct * 0.24).toFixed(2)}px)`,
  };

  const show = (id: Parameters<typeof isDeviceInRoom>[0]) =>
    isAll || isDeviceInRoom(id, selectedRoom);

  const primaryIds: Array<Parameters<typeof isDeviceInRoom>[0]> = [
    'shutters',
    'climate',
    'fridge',
    'intercom',
  ];
  const hasShutters = show('shutters');
  const visiblePrimaryCount = primaryIds.filter(show).length;
  const primaryGridCols =
    visiblePrimaryCount >= 4
      ? hasShutters
        ? 'xl:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)_minmax(0,1.06fr)_minmax(0,1.12fr)]'
        : 'xl:grid-cols-4'
      : visiblePrimaryCount === 3
      ? hasShutters
        ? 'xl:grid-cols-[minmax(240px,0.72fr)_minmax(0,1fr)_minmax(0,1.28fr)]'
        : 'xl:grid-cols-3'
      : visiblePrimaryCount === 2
      ? hasShutters
        ? 'xl:grid-cols-[minmax(250px,0.72fr)_minmax(0,1.28fr)]'
        : 'xl:grid-cols-2'
      : 'xl:grid-cols-1';

  const isBedroomView =
    selectedRoom === 'Bedroom' ||
    selectedRoom === 'Bedroom 2' ||
    selectedRoom === 'Bedroom 3';
  const isKitchenView = selectedRoom === 'Kitchen';
  const showLighting = show('lighting');
  const showSafety = show('safety');
  const secondaryCount = [showLighting, showSafety].filter(Boolean).length;
  const activeBurners = state.stoveBurners.filter((b) => b.level !== 'Off');
  const kitchenSmartAppliances = state.appliances.filter(
    (a) => a.room === 'Kitchen'
  );
  const pipeHealth = computePipeHealthSummary(state.water.branches);

  const kitchenAllStatuses: Array<{
    id: string;
    name: string;
    status: string;
    stateTone: 'alert' | 'active' | 'idle';
  }> = [
    {
      id: 'k-fridge',
      name: 'Fridge',
      status: state.fridge.doorAjar
        ? `${state.fridge.tempF}°F · Door Ajar`
        : `${state.fridge.tempF}°F · ${state.fridge.ecoMode ? 'Eco' : 'Closed'}`,
      stateTone: state.fridge.doorAjar ? 'alert' : 'active',
    },
    {
      id: 'k-freezer',
      name: 'Freezer',
      status: `${state.fridge.ecoMode ? '0°F' : '2°F'} · Sealed`,
      stateTone: 'active',
    },
    {
      id: 'k-stove',
      name: 'Stove',
      status:
        activeBurners.length > 0
          ? `${activeBurners.length} On · ${state.fridge.thermalCutoffHoursRemaining.toFixed(1)}h`
          : 'All Off',
      stateTone: activeBurners.length > 0 ? 'alert' : 'idle',
    },
    ...kitchenSmartAppliances.map((app) => ({
      id: app.id,
      name: app.name.replace('Smart ', ''),
      status: app.on
        ? `On · ${app.powerWatts > 0 ? `${app.powerWatts}W` : 'Active'}`
        : app.id === 'app-oven'
        ? 'Off · 78°F'
        : app.id === 'app-dishwasher' && state.roomExtras.kitchen.dishwasherRunning
        ? 'Running'
        : 'Off',
      stateTone:
        app.on ||
        (app.id === 'app-dishwasher' && state.roomExtras.kitchen.dishwasherRunning)
          ? ('active' as const)
          : ('idle' as const),
    })),
    ...state.roomExtras.kitchen.smallAppliances.map((item) => ({
      id: item.id,
      name: item.name,
      status: item.on ? `On · ${item.watts}W` : 'Off',
      stateTone: item.on ? ('active' as const) : ('idle' as const),
    })),
  ];

  const sceneLabel = (scene: LightingScene): string =>
    scene === 'Cooking'
      ? selectedRoom === 'Kitchen' || selectedRoom === 'All Home'
        ? 'Cooking'
        : 'Bright'
      : scene;

  const isBathroomSingleRow = selectedRoom === 'Bathroom';
  const showPrimaryRow = visiblePrimaryCount > 0 && !isBathroomSingleRow;
  const showBathroomCombinedRow = isBathroomSingleRow;

  const isLivingroomView = selectedRoom === 'Livingroom';
  const isLibraryView = selectedRoom === 'Library';
  const isTopLightingRowView =
    isAll || isLivingroomView || isBedroomView || isLibraryView || isKitchenView;
  const singleLineRoomCols =
    'md:grid-cols-[minmax(210px,0.8fr)_minmax(210px,0.95fr)_minmax(0,1.25fr)]';

  const lightingCard = (
    <article
      aria-label="Lighting and Scenes"
      className="flex flex-col justify-between gap-2.5 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-3.5 transition-all duration-200 sm:flex-row sm:items-center"
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              activeLighting.enabled
                ? 'bg-[#FFF3D1] border-[#E7C97B] text-[#9A6808]'
                : 'bg-stone-soft border-stone-border text-taupe'
            }`}
          >
            <Lightbulb className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-[15px] font-bold text-charcoal-ink leading-tight whitespace-nowrap">
                {selectedRoom === 'All Home' ? 'Lighting' : `${selectedRoom} Lighting`}
              </h3>
              {(state.lightingBridges.hueEnabled || state.lightingBridges.goveeEnabled) && (
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-stone-soft border border-stone-border px-1.5 py-0.5 font-mono text-xs font-semibold text-charcoal-ink whitespace-nowrap"
                  title="Synced via local Philips Hue Bridge & Govee LAN UDP"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: state.lightingBridges.accentHex }}
                    aria-hidden="true"
                  />
                  {[
                    state.lightingBridges.hueEnabled ? 'Hue' : null,
                    state.lightingBridges.goveeEnabled ? 'Govee' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              )}
            </div>
            <div className="font-mono text-xs text-taupe tabular-nums">
              {activeLighting.enabled
                ? `${activeLighting.brightness}% · ${sceneLabel(activeLighting.scene)}`
                : 'Off'}
            </div>
          </div>
        </div>

        {secondaryCount === 3 && (
          <ToggleSwitch
            size="sm"
            checked={activeLighting.enabled}
            onChange={onToggleLighting}
            label="Toggle room lighting"
            activeColor="charcoal"
          />
        )}
      </div>

      <div className={secondaryCount === 3 ? 'w-full' : 'flex-1 min-w-[120px]'}>
        <label htmlFor="lighting-slider" className="sr-only">
          Lighting brightness percentage
        </label>
        <input
          id="lighting-slider"
          type="range"
          min={0}
          max={100}
          value={activeLighting.brightness}
          disabled={!activeLighting.enabled}
          onChange={(e) => onSetLightingBrightness(Number(e.target.value))}
          className="orbit-slider"
          style={lightStyle}
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
        {(['Cooking', 'Evening', 'Night'] as LightingScene[]).map((scene) => {
          const active = activeLighting.enabled && activeLighting.scene === scene;
          return (
            <button
              key={scene}
              type="button"
              onClick={() => onSelectLightingScene(scene)}
              aria-pressed={active}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-cobalt text-white'
                  : 'bg-stone-soft text-charcoal-ink hover:bg-[#DFD9CE]'
              }`}
            >
              {sceneLabel(scene)}
            </button>
          );
        })}
        {secondaryCount !== 3 && (
          <div className="ml-1 pl-2 border-l border-stone-border">
            <ToggleSwitch
              size="sm"
              checked={activeLighting.enabled}
              onChange={onToggleLighting}
              label="Toggle room lighting"
              activeColor="charcoal"
            />
          </div>
        )}
      </div>
    </article>
  );

  return (
    <div className="flex flex-col gap-2.5">
      {/* All Home / Livingroom / Bedrooms / Library / Kitchen: full-width Lighting line ABOVE primary device row */}
      {isTopLightingRowView && showLighting && lightingCard}

      {/* Kitchen: Small Appliances (replacing Fridge slot) + Room Intercom */}
      {isKitchenView ? (
        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-stretch">
          <SmallAppliancesCard
            items={state.roomExtras.kitchen.smallAppliances}
            onToggleItem={onToggleSmallAppliance}
            onAllOff={onSmallAppliancesAllOff}
          />
          <RoomIntercom
            target={state.intercom.target}
            targets={intercomTargets}
            onSelectTarget={onSelectIntercomTarget}
            micMute={state.micMute}
            lastPageAt={state.intercom.lastPageAt}
            onCompletePage={onCompleteIntercomPage}
            highlighted={match('intercom').highlighted}
            dimmed={match('intercom').dimmed}
          />
        </div>
      ) : showPrimaryRow && (
      <div
        className={`grid grid-cols-1 gap-2.5 ${
          isAll || isLivingroomView || isBedroomView || isLibraryView
            ? singleLineRoomCols
            : `md:grid-cols-2 ${primaryGridCols}`
        } items-stretch`}
      >
        {/* 1. Window Shutters */}
        {show('shutters') && (
        <article
          aria-label="Window Shutters"
          className={`flex flex-col justify-between rounded-2xl bg-ivory border p-3.5 transition-all duration-200 ${
            isDraggingShutter
              ? 'border-cobalt/70 ring-2 ring-cobalt/20 shadow-[0_8px_26px_-8px_rgba(43,89,195,0.28)]'
              : match('shutters').highlighted
              ? 'border-cobalt ring-2 ring-cobalt/20 shadow-[var(--shadow-card)]'
              : 'border-stone-border shadow-[var(--shadow-card)]'
          } ${match('shutters').dimmed ? 'opacity-55' : 'opacity-100'}`}
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[15px] font-bold tracking-tight text-charcoal-ink leading-tight">
                Window Shutters
              </h3>
              {state.shutters.manualLockActive && (
                <span
                  title="Manual adjustment locked out auto-glare for today"
                  className="rounded-full bg-stone-soft px-2 py-0.5 font-mono text-xs font-medium text-taupe border border-stone-border whitespace-nowrap"
                >
                  Manual Lock
                </span>
              )}
            </div>

            {/* Compact Louvered Shutter Preview + Readout */}
            <div className="mt-2.5 flex items-center gap-2.5">
              <ShutterPreview
                position={state.shutters.position}
                enabled={state.shutters.enabled}
                isDragging={isDraggingShutter}
                isSettling={detentPulse === 'major'}
              />
              <div className="min-w-0">
                <div
                  key={readoutPopKey}
                  className={`text-[23px] font-bold tracking-tight text-charcoal-ink tabular-nums leading-none origin-left ${
                    readoutPopKey > 0 ? 'shutter-readout-pop' : ''
                  }`}
                >
                  {state.shutters.position}%{' '}
                  <span className="text-[15px] font-semibold text-taupe">
                    {state.shutters.position === 0 ? 'Closed' : 'Open'}
                  </span>
                </div>
                <p className="mt-1 text-xs font-mono text-taupe truncate">
                  Preset: {getShutterPresetLabel(state.shutters.position)}
                </p>
              </div>
            </div>

            {/* Slider with live haptic detent ticks, ripple ring & floating tooltip */}
            <div className="relative mt-4 mb-0.5">
              <label htmlFor="shutter-slider" className="sr-only">
                Window shutter openness percentage
              </label>

              {/* Floating live value badge while dragging */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-6.5 z-20 -translate-x-1/2 rounded-full bg-charcoal px-2 py-0.5 font-mono text-xs font-semibold text-white shadow-md whitespace-nowrap transition-all duration-150 ${
                  isDraggingShutter
                    ? 'opacity-100 scale-100 translate-y-0'
                    : 'opacity-0 scale-90 translate-y-1'
                }`}
                style={{
                  left: `clamp(22px, calc(${shutterPct}% + ${(12 - shutterPct * 0.24).toFixed(2)}px), calc(100% - 22px))`,
                }}
              >
                {state.shutters.position <= 5
                  ? `${state.shutters.position}% · Closed`
                  : state.shutters.position >= 95
                  ? `${state.shutters.position}% · Open`
                  : state.shutters.position >= 45 && state.shutters.position <= 65
                  ? `${state.shutters.position}% · Tilt`
                  : `${state.shutters.position}%`}
              </div>

              {/* Major detent ripple ring */}
              {rippleKey > 0 && (
                <span
                  key={rippleKey}
                  aria-hidden="true"
                  className="pointer-events-none shutter-ripple-ring absolute top-[11px] h-7 w-7 rounded-full border-2 border-cobalt/70"
                  style={thumbPercentStyle}
                />
              )}

              <input
                id="shutter-slider"
                type="range"
                min={0}
                max={100}
                value={state.shutters.position}
                disabled={!state.shutters.enabled}
                data-dragging={isDraggingShutter ? 'true' : 'false'}
                onPointerDown={() => {
                  if (!state.shutters.enabled) return;
                  dragStartPosRef.current = state.shutters.position;
                  setIsDraggingShutter(true);
                  triggerShutterHaptic('minor');
                }}
                onPointerUp={handleShutterDragEnd}
                onPointerCancel={handleShutterDragEnd}
                onTouchEnd={handleShutterDragEnd}
                onKeyUp={handleShutterDragEnd}
                onBlur={handleShutterDragEnd}
                onChange={(e) => handleShutterDragChange(Number(e.target.value))}
                className={`orbit-slider shutter-slider relative z-10 ${
                  isDraggingShutter ? 'is-dragging' : ''
                } ${detentPulse === 'major' ? 'detent-pulse' : ''}`}
                style={shutterStyle}
              />

              {/* Precisely aligned tactile detent notches */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative mt-1 h-4.5"
              >
                {[
                  { pct: 0, label: '0%', align: 'left-0 translate-x-0 items-start' },
                  { pct: 55, label: 'Tilt', align: '-translate-x-1/2 items-center' },
                  { pct: 100, label: '100%', align: 'right-0 translate-x-0 items-end' },
                ].map((mark) => {
                  const snapped = Math.abs(state.shutters.position - mark.pct) <= 4;
                  const exactLeft =
                    mark.pct === 55
                      ? { left: `calc(55% + ${(12 - 55 * 0.24).toFixed(2)}px)` }
                      : undefined;
                  return (
                    <span
                      key={mark.pct}
                      className={`absolute top-0 flex flex-col gap-0.5 ${mark.align}`}
                      style={exactLeft}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-all duration-150 ${
                          snapped ? 'bg-cobalt scale-125' : 'bg-stone-border'
                        } ${mark.pct === 0 ? 'ml-1.5' : mark.pct === 100 ? 'mr-1.5' : ''}`}
                      />
                      <span
                        className={`font-mono text-xs leading-none transition-colors ${
                          snapped ? 'text-cobalt font-semibold' : 'text-taupe/80'
                        }`}
                      >
                        {mark.label}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Preset Pills + Enable Toggle */}
          <div className="mt-2 flex items-center justify-between gap-1.5 pt-2 border-t border-stone-border/60">
            <div className="flex items-center gap-1">
              {[
                { label: 'Open', value: 100 },
                { label: 'Tilt', value: 55 },
                { label: 'Close', value: 0 },
              ].map((preset) => {
                const isActive = Math.abs(state.shutters.position - preset.value) <= 5;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      triggerShutterHaptic('major');
                      onSetShutters(preset.value, `${preset.label} preset`, true);
                    }}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-charcoal text-white'
                        : 'bg-stone-soft text-charcoal-ink hover:bg-[#DFD9CE]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <ToggleSwitch
                size="sm"
                checked={state.shutters.enabled}
                onChange={onToggleShuttersEnabled}
                label="Enable Window Shutters"
                activeColor="charcoal"
              />
            </div>
          </div>
        </article>
        )}

        {/* 2. Climate / HVAC */}
        {show('climate') && (
        <article
          aria-label="Climate HVAC"
          className={`flex flex-col justify-between rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-3.5 transition-all duration-200 ${
            match('climate').highlighted
              ? 'border-cobalt ring-2 ring-cobalt/20'
              : 'border-stone-border'
          } ${match('climate').dimmed ? 'opacity-55' : 'opacity-100'}`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-bold tracking-tight text-charcoal-ink">
                Climate / HVAC
              </h3>
              <span className="font-mono text-xs text-taupe tabular-nums">
                Now {state.climate.currentTemp}°F
              </span>
            </div>

            {/* Stepper + Temperature Readout */}
            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => onStepClimate(state.climate.targetTemp - 1)}
                  aria-label="Decrease target temperature by 1 degree"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-soft border border-stone-border text-charcoal-ink hover:bg-[#E1DBD0] active:scale-95 transition-all cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStepClimate(state.climate.targetTemp - 5)}
                  aria-label="Decrease target temperature by 5 degrees"
                  className="flex h-7 w-9 items-center justify-center rounded-lg bg-stone-soft/70 border border-stone-border font-mono text-xs font-semibold text-taupe hover:text-charcoal-ink cursor-pointer"
                >
                  -5°
                </button>
              </div>

              <div className="text-center px-1">
                <div className="text-[44px] font-bold tracking-tight text-charcoal-ink font-mono tabular-nums leading-none">
                  {state.climate.targetTemp}°F
                </div>
                <div className="mt-2 font-mono text-xs font-medium text-taupe">
                  Bounded {CLIMATE_MIN}°F–{CLIMATE_MAX}°F
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => onStepClimate(state.climate.targetTemp + 1)}
                  aria-label="Increase target temperature by 1 degree"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-soft border border-stone-border text-charcoal-ink hover:bg-[#E1DBD0] active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStepClimate(state.climate.targetTemp + 5)}
                  aria-label="Increase target temperature by 5 degrees"
                  className="flex h-7 w-9 items-center justify-center rounded-lg bg-stone-soft/70 border border-stone-border font-mono text-xs font-semibold text-taupe hover:text-charcoal-ink cursor-pointer"
                >
                  +5°
                </button>
              </div>
            </div>

            {/* Guardrail Warning Message */}
            {state.climate.warningMessage && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-warn/18 border border-amber-warn/45 px-2.5 py-1.5 text-xs font-semibold text-[#7A4F04]"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-warn" />
                <span>{state.climate.warningMessage}</span>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-stone-border/60">
            <span className="text-[13px] font-semibold text-charcoal-ink">
              Auto-Comfort
            </span>
            <ToggleSwitch
              checked={state.climate.autoComfort}
              onChange={onToggleClimateAuto}
              label="Auto-Comfort climate mode"
              activeColor="pine"
              disabled={state.localOverride}
            />
          </div>
        </article>
        )}

        {/* 3. Fridge & Kitchen Safety (shown below the Shutters/HVAC/Intercom row on All Home) */}
        {!isAll && show('fridge') && (
        <article
          aria-label="Fridge and Kitchen Safety"
          className={`flex flex-col justify-between rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-3.5 transition-all duration-200 ${
            match('fridge').highlighted
              ? 'border-cobalt ring-2 ring-cobalt/20'
              : 'border-stone-border'
          } ${match('fridge').dimmed ? 'opacity-55' : 'opacity-100'}`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-bold tracking-tight text-charcoal-ink">
                Fridge & Kitchen
              </h3>
              <ThermometerSnowflake className="h-4 w-4 text-sage shrink-0" />
            </div>

            <div className="mt-2.5 font-mono text-[14px] font-semibold text-charcoal-ink tabular-nums">
              {state.fridge.tempF}°F{' '}
              <span className="text-taupe font-normal">•</span>{' '}
              <span className={state.fridge.ecoMode ? 'text-pine' : 'text-taupe'}>
                {state.fridge.ecoMode ? 'Eco Local' : 'Standard'}
              </span>
            </div>

            {/* Interactive Door Ajar Attention Badge */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleFridgeDoorAjar}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer ${
                  state.fridge.doorAjar
                    ? 'bg-amber-warn text-charcoal-ink shadow-[0_2px_6px_rgba(217,155,38,0.3)] hover:brightness-95'
                    : 'bg-sage/20 text-pine border border-sage/40 hover:bg-sage/30'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {state.fridge.doorAjar ? 'Door Ajar · Clear' : 'Door Closed · Test'}
                </span>
              </button>
            </div>

            {/* 3h Thermal Cutoff + Live Stove Burner Indicator */}
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-stone-soft/80 border border-stone-border px-3 py-2">
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-charcoal-ink leading-tight">
                  Stove · {activeBurners.length > 0 ? `${activeBurners.length} Burner On` : 'All Off'}
                </div>
                <div className="font-mono text-xs text-taupe tabular-nums">
                  3h guard · {state.fridge.thermalCutoffHoursRemaining.toFixed(1)}h left
                </div>
              </div>
              <div className="flex items-center gap-1">
                {activeBurners.length > 0 && (
                  <button
                    type="button"
                    onClick={onStoveAllOff}
                    className="rounded-full bg-red-alert px-2 py-1 text-xs font-bold text-white hover:brightness-105 cursor-pointer whitespace-nowrap"
                  >
                    Kill
                  </button>
                )}
                <button
                  type="button"
                  onClick={onResetThermalCutoff}
                  className="rounded-full bg-ivory border border-stone-border px-2.5 py-1 text-xs font-semibold text-charcoal-ink hover:bg-white cursor-pointer whitespace-nowrap"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 pt-2 border-t border-stone-border/60">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-charcoal-ink">
                Eco
              </span>
              <ToggleSwitch
                size="sm"
                checked={state.fridge.ecoMode}
                onChange={onToggleFridgeEco}
                label="Fridge Eco Mode"
                activeColor="pine"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-charcoal-ink">
                Control
              </span>
              <ToggleSwitch
                size="sm"
                checked={state.fridge.controlEnabled}
                onChange={onToggleFridgeControl}
                label="Kitchen circuit control"
                activeColor="pine"
              />
            </div>
          </div>
        </article>
        )}

        {/* 4. Room Intercom */}
        {show('intercom') && (
        <RoomIntercom
          target={state.intercom.target}
          targets={intercomTargets}
          onSelectTarget={onSelectIntercomTarget}
          micMute={state.micMute}
          lastPageAt={state.intercom.lastPageAt}
          onCompletePage={onCompleteIntercomPage}
          highlighted={match('intercom').highlighted}
          dimmed={match('intercom').dimmed}
        />
        )}
      </div>
      )}

      {/* Secondary Row: Lighting (Hue & Govee) + Locks & Water Pressure + Fireplace (or unified 3-col row on Bathroom) */}
      {showBathroomCombinedRow ? (
        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3 items-stretch">
          {/* Bathroom Climate */}
          <article
            aria-label="Climate HVAC"
            className="flex flex-col justify-between rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-bold tracking-tight text-charcoal-ink">
                Climate / HVAC
              </h3>
              <span className="font-mono text-xs text-taupe tabular-nums">
                Now {state.climate.currentTemp}°F
              </span>
            </div>

            <div className="my-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onStepClimate(state.climate.targetTemp - 1)}
                aria-label="Decrease target temperature by 1 degree"
                className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-stone-soft border border-stone-border text-charcoal-ink hover:bg-[#E1DBD0] cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <div className="text-center">
                <div className="text-[32px] font-bold tracking-tight text-charcoal-ink font-mono tabular-nums leading-none">
                  {state.climate.targetTemp}°F
                </div>
                <div className="mt-1 font-mono text-xs text-taupe">
                  {CLIMATE_MIN}°F–{CLIMATE_MAX}°F
                </div>
              </div>
              <button
                type="button"
                onClick={() => onStepClimate(state.climate.targetTemp + 1)}
                aria-label="Increase target temperature by 1 degree"
                className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-stone-soft border border-stone-border text-charcoal-ink hover:bg-[#E1DBD0] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-border/60">
              <span className="text-[12px] font-semibold text-charcoal-ink">
                Auto-Comfort
              </span>
              <ToggleSwitch
                size="sm"
                checked={state.climate.autoComfort}
                onChange={onToggleClimateAuto}
                label="Auto-Comfort climate mode"
                activeColor="pine"
                disabled={state.localOverride}
              />
            </div>
          </article>

          {/* Bathroom Lighting */}
          <article
            aria-label="Lighting and Scenes"
            className="flex flex-col justify-between gap-2 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                    activeLighting.enabled
                      ? 'bg-[#FFF3D1] border-[#E7C97B] text-[#9A6808]'
                      : 'bg-stone-soft border-stone-border text-taupe'
                  }`}
                >
                  <Lightbulb className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-bold text-charcoal-ink leading-tight truncate">
                    Bathroom Lighting
                  </h3>
                  <div className="font-mono text-xs text-taupe tabular-nums">
                    {activeLighting.enabled ? `${activeLighting.brightness}% · ${activeLighting.scene}` : 'Off'}
                  </div>
                </div>
              </div>
              <ToggleSwitch
                size="sm"
                checked={activeLighting.enabled}
                onChange={onToggleLighting}
                label="Toggle room lighting"
                activeColor="charcoal"
              />
            </div>

            <div>
              <label htmlFor="lighting-slider" className="sr-only">
                Lighting brightness percentage
              </label>
              <input
                id="lighting-slider"
                type="range"
                min={0}
                max={100}
                value={activeLighting.brightness}
                disabled={!activeLighting.enabled}
                onChange={(e) => onSetLightingBrightness(Number(e.target.value))}
                className="orbit-slider"
                style={lightStyle}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['Cooking', 'Evening', 'Night'] as LightingScene[]).map((scene) => {
                const active = activeLighting.enabled && activeLighting.scene === scene;
                return (
                  <button
                    key={scene}
                    type="button"
                    onClick={() => onSelectLightingScene(scene)}
                    aria-pressed={active}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-cobalt text-white'
                        : 'bg-stone-soft text-charcoal-ink hover:bg-[#DFD9CE]'
                    }`}
                  >
                    {scene === 'Cooking' ? 'Bright' : scene}
                  </button>
                );
              })}
            </div>
          </article>

          {/* Water Main & Fail-Open Safety (Front Door Lock moved to TopNav) */}
          <article
            aria-label="Water Main and Fail-Open Safety"
            className={`flex flex-col justify-between gap-2 rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-3.5 ${
              state.safety.fireRuleTriggered
                ? 'border-red-alert ring-2 ring-red-alert/25'
                : 'border-stone-border'
            }`}
          >
            <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Droplets className="h-4 w-4 text-cobalt shrink-0" />
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-charcoal-ink leading-tight truncate">
                    Water Main
                  </div>
                  <div className="font-mono text-xs text-taupe tabular-nums">
                    {state.safety.waterMainOpen ? `${state.water.pressurePsi} PSI · ${pipeHealth.worstRisk}` : 'Off'}
                  </div>
                </div>
              </div>
              <ToggleSwitch
                size="sm"
                checked={state.safety.waterMainOpen}
                onChange={onToggleWaterMain}
                label="Water Main Valve"
                activeColor="cobalt"
              />
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-soft/45 border border-stone-border/80 px-2.5 py-2">
              <span className="font-mono text-xs text-taupe">Fire egress</span>
              {state.safety.fireRuleTriggered ? (
                <button
                  type="button"
                  onClick={onResetFireRule}
                  className="flex items-center gap-1 rounded-full bg-charcoal px-2.5 py-1 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                >
                  <Flame className="h-3 w-3 text-amber-warn" />
                  <span>Clear Alert</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onTriggerFireRule}
                  className="flex items-center gap-1 rounded-full bg-red-alert/12 border border-red-alert/40 px-2.5 py-1 text-xs font-bold text-red-alert hover:bg-red-alert hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Flame className="h-3 w-3 shrink-0" />
                  <span>Fail-Open Rule</span>
                </button>
              )}
            </div>
          </article>
        </div>
      ) : ((showLighting && !isTopLightingRowView) || showSafety || isAll) && (
      <div
        className={`grid grid-cols-1 gap-2.5 items-stretch ${
          isAll
            ? 'lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)]'
            : showLighting && !isTopLightingRowView && showSafety
            ? 'lg:grid-cols-2'
            : 'lg:grid-cols-1'
        }`}
      >
        {/* All Home balanced second row: full Kitchen appliance status card paired with Water Main & Safety */}
        {isAll && (
          <article
            aria-label="Kitchen Appliances and Status"
            className={`flex flex-col justify-between rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-4 transition-all duration-200 ${
              match('fridge').highlighted
                ? 'border-cobalt ring-2 ring-cobalt/20'
                : 'border-stone-border'
            } ${match('fridge').dimmed ? 'opacity-55' : 'opacity-100'}`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ChefHat className="h-4.5 w-4.5 text-sage shrink-0" aria-hidden="true" />
                  <h3 className="text-[16px] font-bold tracking-tight text-charcoal-ink">
                    Kitchen
                  </h3>
                  <span className="rounded-full bg-stone-soft border border-stone-border px-2 py-0.5 font-mono text-xs font-semibold text-taupe tabular-nums">
                    {kitchenAllStatuses.filter((a) => a.stateTone !== 'idle').length}/{kitchenAllStatuses.length} Active
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleFridgeDoorAjar}
                    className={`inline-flex min-h-[44px] sm:min-h-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      state.fridge.doorAjar
                        ? 'bg-amber-warn text-charcoal-ink shadow-[0_2px_6px_rgba(217,155,38,0.3)] hover:brightness-95'
                        : 'bg-sage/20 text-pine border border-sage/40 hover:bg-sage/30'
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {state.fridge.doorAjar ? 'Door Ajar · Clear' : 'Door Closed'}
                    </span>
                  </button>
                  {activeBurners.length > 0 && (
                    <button
                      type="button"
                      onClick={onStoveAllOff}
                      className="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-full bg-red-alert px-2.5 py-1 text-xs font-bold text-white hover:brightness-105 cursor-pointer whitespace-nowrap"
                    >
                      Kill Stove
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onResetThermalCutoff}
                    className="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-full bg-stone-soft border border-stone-border px-2.5 py-1 text-xs font-semibold text-charcoal-ink hover:bg-[#DFD9CE] cursor-pointer whitespace-nowrap"
                  >
                    Reset 3h
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {kitchenAllStatuses.map((app) => (
                  <div
                    key={app.id}
                    className={`flex flex-col justify-between rounded-xl border px-2.5 py-2 min-w-0 ${
                      app.stateTone === 'alert'
                        ? 'bg-amber-warn/18 border-amber-warn/60'
                        : app.stateTone === 'active'
                        ? 'bg-[#E9EFE7] border-sage/40'
                        : 'bg-stone-soft/65 border-stone-border'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 min-w-0">
                      <span className="text-xs font-bold text-charcoal-ink truncate">
                        {app.name}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          app.stateTone === 'alert'
                            ? 'bg-amber-warn'
                            : app.stateTone === 'active'
                            ? 'bg-pine'
                            : 'bg-[#B9B1A3]'
                        }`}
                      />
                    </div>
                    <span
                      className={`mt-0.5 font-mono text-xs tabular-nums truncate ${
                        app.stateTone === 'alert'
                          ? 'text-amber-ink font-semibold'
                          : app.stateTone === 'active'
                          ? 'text-pine font-medium'
                          : 'text-taupe'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-border/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-charcoal-ink">
                  Fridge Eco
                </span>
                <ToggleSwitch
                  size="sm"
                  checked={state.fridge.ecoMode}
                  onChange={onToggleFridgeEco}
                  label="Fridge Eco Mode"
                  activeColor="pine"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-charcoal-ink">
                  Circuit Control
                </span>
                <ToggleSwitch
                  size="sm"
                  checked={state.fridge.controlEnabled}
                  onChange={onToggleFridgeControl}
                  label="Kitchen circuit control"
                  activeColor="pine"
                />
              </div>
            </div>
          </article>
        )}

        {/* Lighting & Scenes Card (for non-top-row views) */}
        {showLighting && !isTopLightingRowView && lightingCard}

        {/* Water Main Valve & Fail-Open Fire Rule (Front Door Lock moved to TopNav) */}
        {showSafety && (
        <article
          aria-label="Water Main and Fail-Open Safety"
          className={`flex flex-col justify-between gap-2.5 rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-4 transition-all duration-200 ${
            state.safety.fireRuleTriggered
              ? 'border-red-alert ring-2 ring-red-alert/25'
              : 'border-stone-border'
          }`}
        >
          <div className="grid grid-cols-1 gap-2.5">
            {/* Water Main Valve */}
            <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-soft/65 border border-stone-border px-2.5 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                    state.safety.waterMainOpen
                      ? 'bg-cobalt/12 border-cobalt/30 text-cobalt'
                      : 'bg-stone-soft border-stone-border text-taupe'
                  }`}
                >
                  <Droplets className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-charcoal-ink leading-tight truncate">
                    Water Main
                  </div>
                  <div className="font-mono text-xs text-taupe tabular-nums truncate">
                    {state.safety.waterMainOpen ? `${state.water.pressurePsi} PSI` : 'Off'} ·{' '}
                    <span
                      className={
                        pipeHealth.worstRisk === 'Risk'
                          ? 'text-red-alert font-semibold'
                          : pipeHealth.worstRisk === 'Watch'
                          ? 'text-[#9A6808] font-semibold'
                          : 'text-pine'
                      }
                    >
                      {pipeHealth.worstRisk}
                    </span>
                  </div>
                </div>
              </div>
              <ToggleSwitch
                size="sm"
                checked={state.safety.waterMainOpen}
                onChange={onToggleWaterMain}
                label="Water Main Valve"
                activeColor="cobalt"
              />
            </div>
          </div>

          {/* Fail-Open Fire Rule Simulator */}
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-taupe">
              Emergency egress interlock
            </span>
            {state.safety.fireRuleTriggered ? (
              <button
                type="button"
                onClick={onResetFireRule}
                className="flex items-center gap-1.5 rounded-full bg-charcoal px-3.5 py-1.5 text-xs font-bold text-white hover:bg-charcoal-ink cursor-pointer whitespace-nowrap"
              >
                <Flame className="h-3.5 w-3.5 text-amber-warn" />
                <span>Clear Fire Alert</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onTriggerFireRule}
                className="flex items-center gap-1.5 rounded-full bg-red-alert/12 border border-red-alert/40 px-3.5 py-1.5 text-xs font-bold text-red-alert hover:bg-red-alert hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Flame className="h-3.5 w-3.5 shrink-0" />
                <span>Fail-Open Fire Rule</span>
              </button>
            )}
          </div>
        </article>
        )}
      </div>
      )}
    </div>
  );
}

function ShutterPreview({
  position,
  enabled,
  isDragging,
  isSettling,
}: {
  position: number;
  enabled: boolean;
  isDragging: boolean;
  isSettling: boolean;
}) {
  // Higher position = more open sky visible; slats compact toward the top
  const openRatio = position / 100;
  const closedRatio = 1 - openRatio;
  const slatCount = 7;
  const coverHeight = Math.max(7, closedRatio * 36);
  const tiltDeg = Math.round(openRatio * 55);

  return (
    <div
      aria-hidden="true"
      className={`relative h-11 w-13 shrink-0 overflow-hidden rounded-lg border-2 bg-gradient-to-b from-[#9EC0E5] via-[#C6DCF0] to-[#E6EEF6] transition-all duration-200 ${
        isDragging
          ? 'border-cobalt ring-2 ring-cobalt/25 scale-[1.04] shadow-[0_6px_14px_-4px_rgba(43,89,195,0.3)]'
          : isSettling
          ? 'border-cobalt/70 scale-[1.02] shadow-[inset_0_2px_4px_rgba(31,36,33,0.18)]'
          : 'border-[#B5AFA5] shadow-[inset_0_2px_4px_rgba(31,36,33,0.18)]'
      }`}
    >
      {/* Dynamic daylight sheen */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/55 via-transparent to-transparent transition-opacity duration-150"
        style={{ opacity: 0.25 + openRatio * 0.7 }}
      />

      {/* Window mullion */}
      <div className="absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-white/65" />
      <div className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-white/65" />

      {/* Adjustable louver stack with live slat tilt */}
      <div
        className={`absolute inset-x-0 top-0 flex flex-col justify-between bg-[#D5D1CA]/92 border-b-2 border-[#9B958C] px-0.5 py-0.5 ${
          isDragging ? 'transition-none' : 'transition-[height,opacity] duration-200 ease-out'
        } ${enabled ? 'opacity-100' : 'opacity-65'}`}
        style={{
          height: `${coverHeight}px`,
          perspective: '180px',
        }}
      >
        {Array.from({ length: slatCount }).map((_, idx) => (
          <span
            key={idx}
            className="block h-[2px] w-full rounded-xs bg-[#F6F4EF] shadow-[0_1px_0_rgba(95,90,82,0.42)] transition-transform duration-150"
            style={{
              transform: `rotateX(${tiltDeg}deg)`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
