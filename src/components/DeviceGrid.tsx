import {
  AlertTriangle,
  Droplets,
  Flame,
  Lightbulb,
  Lock,
  Minus,
  Plus,
  ThermometerSnowflake,
  Unlock,
} from 'lucide-react';
import type { HomeState, IntercomRoom, LightingScene, RoomId } from '../types/hestia';
import {
  CLIMATE_MAX,
  CLIMATE_MIN,
  getShutterPresetLabel,
  isDeviceInRoom,
} from '../utils/hestiaEngine';
import { RoomIntercom } from './RoomIntercom';
import { ToggleSwitch } from './ToggleSwitch';

interface DeviceGridProps {
  state: HomeState;
  selectedRoom: RoomId;
  onSetShutters: (position: number, sourceLabel?: string) => void;
  onToggleShuttersEnabled: (enabled: boolean) => void;
  onStepClimate: (nextTemp: number) => void;
  onToggleClimateAuto: (enabled: boolean) => void;
  onToggleFridgeEco: (enabled: boolean) => void;
  onToggleFridgeControl: (enabled: boolean) => void;
  onToggleFridgeDoorAjar: () => void;
  onResetThermalCutoff: () => void;
  onSelectIntercomTarget: (room: IntercomRoom) => void;
  onCompleteIntercomPage: (room: IntercomRoom, durationSec: number) => void;
  onToggleLighting: (enabled: boolean) => void;
  onSetLightingBrightness: (brightness: number) => void;
  onSelectLightingScene: (scene: LightingScene) => void;
  onToggleFrontDoorLock: (locked: boolean) => void;
  onToggleWaterMain: (open: boolean) => void;
  onTriggerFireRule: () => void;
  onResetFireRule: () => void;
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
  onSelectIntercomTarget,
  onCompleteIntercomPage,
  onToggleLighting,
  onSetLightingBrightness,
  onSelectLightingScene,
  onToggleFrontDoorLock,
  onToggleWaterMain,
  onTriggerFireRule,
  onResetFireRule,
}: DeviceGridProps) {
  const isAll = selectedRoom === 'All Home';
  const match = (id: Parameters<typeof isDeviceInRoom>[0]) => ({
    highlighted: !isAll && isDeviceInRoom(id, selectedRoom),
    dimmed: !isAll && !isDeviceInRoom(id, selectedRoom),
  });

  const shutterPct = state.shutters.position;
  const shutterStyle = {
    background: `linear-gradient(to right, #2B59C3 0%, #2B59C3 ${shutterPct}%, #DDD7CD ${shutterPct}%, #DDD7CD 100%)`,
  };
  const lightPct = state.lighting.enabled ? state.lighting.brightness : 0;
  const lightStyle = {
    background: `linear-gradient(to right, #2B59C3 0%, #2B59C3 ${lightPct}%, #DDD7CD ${lightPct}%, #DDD7CD 100%)`,
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Primary 4-Card Universal Device Row */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4 items-stretch">
        {/* 1. Window Shutters */}
        <article
          aria-label="Window Shutters"
          className={`flex flex-col justify-between rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-4.5 transition-all duration-200 ${
            match('shutters').highlighted
              ? 'border-cobalt ring-2 ring-cobalt/20'
              : 'border-stone-border'
          } ${match('shutters').dimmed ? 'opacity-55' : 'opacity-100'}`}
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[16px] font-bold tracking-tight text-charcoal-ink">
                Window Shutters
              </h3>
              {state.shutters.manualLockActive && (
                <span
                  title="Manual adjustment locked out auto-glare for today"
                  className="rounded-full bg-stone-soft px-2 py-0.5 font-mono text-[10px] font-medium text-taupe border border-stone-border whitespace-nowrap"
                >
                  Manual Lock
                </span>
              )}
            </div>

            {/* Visual Louvered Shutter Preview + Large Readout */}
            <div className="mt-3 flex items-center gap-3.5">
              <ShutterPreview position={state.shutters.position} enabled={state.shutters.enabled} />
              <div className="min-w-0">
                <div className="text-[28px] font-bold tracking-tight text-charcoal-ink tabular-nums leading-none">
                  {state.shutters.position}%{' '}
                  <span className="text-[19px] font-semibold text-taupe">
                    {state.shutters.position === 0
                      ? 'Closed'
                      : state.shutters.position === 100
                      ? 'Open'
                      : 'Open'}
                  </span>
                </div>
                <p className="mt-1.5 text-[11.5px] font-mono text-taupe">
                  Preset: {getShutterPresetLabel(state.shutters.position)}
                </p>
              </div>
            </div>

            {/* Slider */}
            <div className="mt-4">
              <label htmlFor="shutter-slider" className="sr-only">
                Window shutter openness percentage
              </label>
              <input
                id="shutter-slider"
                type="range"
                min={0}
                max={100}
                value={state.shutters.position}
                disabled={!state.shutters.enabled}
                onChange={(e) => onSetShutters(Number(e.target.value), 'manual slider')}
                className="orbit-slider"
                style={shutterStyle}
              />
            </div>
          </div>

          {/* Preset Pills + Enable Toggle */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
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
                    onClick={() => onSetShutters(preset.value, `${preset.label} preset`)}
                    className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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
              <span className="text-[11px] font-medium text-taupe hidden sm:inline">
                Enable
              </span>
              <ToggleSwitch
                checked={state.shutters.enabled}
                onChange={onToggleShuttersEnabled}
                label="Enable Window Shutters"
                activeColor="charcoal"
              />
            </div>
          </div>
        </article>

        {/* 2. Climate / HVAC */}
        <article
          aria-label="Climate HVAC"
          className={`flex flex-col justify-between rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-4.5 transition-all duration-200 ${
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
              <span className="font-mono text-[10.5px] text-taupe tabular-nums">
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
                  className="flex h-7 w-9 items-center justify-center rounded-lg bg-stone-soft/70 border border-stone-border font-mono text-[10px] font-semibold text-taupe hover:text-charcoal-ink cursor-pointer"
                >
                  -5°
                </button>
              </div>

              <div className="text-center px-1">
                <div className="text-[44px] font-bold tracking-tight text-charcoal-ink font-mono tabular-nums leading-none">
                  {state.climate.targetTemp}°F
                </div>
                <div className="mt-2 font-mono text-[11px] font-medium text-taupe">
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
                  className="flex h-7 w-9 items-center justify-center rounded-lg bg-stone-soft/70 border border-stone-border font-mono text-[10px] font-semibold text-taupe hover:text-charcoal-ink cursor-pointer"
                >
                  +5°
                </button>
              </div>
            </div>

            {/* Guardrail Warning Message */}
            {state.climate.warningMessage && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-warn/18 border border-amber-warn/45 px-2.5 py-1.5 text-[11px] font-semibold text-[#8A5D0A]"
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

        {/* 3. Fridge & Kitchen Safety */}
        <article
          aria-label="Fridge and Kitchen Safety"
          className={`flex flex-col justify-between rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-4.5 transition-all duration-200 ${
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
                    ? 'bg-amber-warn text-white shadow-[0_2px_6px_rgba(217,155,38,0.3)] hover:brightness-95'
                    : 'bg-sage/20 text-pine border border-sage/40 hover:bg-sage/30'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {state.fridge.doorAjar ? 'Door Ajar · Clear' : 'Door Closed · Test'}
                </span>
              </button>
            </div>

            {/* 3h Thermal Cutoff Safety Indicator */}
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-stone-soft/80 border border-stone-border px-3 py-2">
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-charcoal-ink leading-tight">
                  3h Thermal Cutoff
                </div>
                <div className="font-mono text-[10.5px] text-taupe tabular-nums">
                  Stove guard · {state.fridge.thermalCutoffHoursRemaining.toFixed(1)}h left
                </div>
              </div>
              <button
                type="button"
                onClick={onResetThermalCutoff}
                className="rounded-full bg-ivory border border-stone-border px-2.5 py-1 text-[10.5px] font-semibold text-charcoal-ink hover:bg-white cursor-pointer whitespace-nowrap"
              >
                Reset
              </button>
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

        {/* 4. Room Intercom */}
        <RoomIntercom
          target={state.intercom.target}
          onSelectTarget={onSelectIntercomTarget}
          micMute={state.micMute}
          lastPageAt={state.intercom.lastPageAt}
          onCompletePage={onCompleteIntercomPage}
          highlighted={match('intercom').highlighted}
          dimmed={match('intercom').dimmed}
        />
      </div>

      {/* Secondary Row: Lighting & Scenes + Locks & Fail-Open Fire Rule */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Lighting & Scenes Card */}
        <article
          aria-label="Lighting and Scenes"
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-ivory border shadow-[var(--shadow-card)] px-4 py-2.5 transition-all duration-200 ${
            match('lighting').highlighted
              ? 'border-cobalt ring-2 ring-cobalt/20'
              : 'border-stone-border'
          } ${match('lighting').dimmed ? 'opacity-55' : 'opacity-100'}`}
        >
          <div className="flex items-center gap-3 min-w-[165px]">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                state.lighting.enabled
                  ? 'bg-[#FFF3D1] border-[#E7C97B] text-[#9A6808]'
                  : 'bg-stone-soft border-stone-border text-taupe'
              }`}
            >
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold text-charcoal-ink leading-tight">
                Lighting
              </h3>
              <div className="font-mono text-[12px] text-taupe tabular-nums">
                {state.lighting.enabled ? `${state.lighting.brightness}% · ${state.lighting.scene}` : 'Off'}
              </div>
            </div>
          </div>

          <div className="flex-1 min-w-[140px]">
            <label htmlFor="lighting-slider" className="sr-only">
              Lighting brightness percentage
            </label>
            <input
              id="lighting-slider"
              type="range"
              min={0}
              max={100}
              value={state.lighting.brightness}
              disabled={!state.lighting.enabled}
              onChange={(e) => onSetLightingBrightness(Number(e.target.value))}
              className="orbit-slider"
              style={lightStyle}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {(['Cooking', 'Evening', 'Night'] as LightingScene[]).map((scene) => {
              const active = state.lighting.enabled && state.lighting.scene === scene;
              return (
                <button
                  key={scene}
                  type="button"
                  onClick={() => onSelectLightingScene(scene)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-cobalt text-white'
                      : 'bg-stone-soft text-charcoal-ink hover:bg-[#DFD9CE]'
                  }`}
                >
                  {scene}
                </button>
              );
            })}
            <div className="ml-1 pl-2 border-l border-stone-border">
              <ToggleSwitch
                size="sm"
                checked={state.lighting.enabled}
                onChange={onToggleLighting}
                label="Toggle room lighting"
                activeColor="charcoal"
              />
            </div>
          </div>
        </article>

        {/* Door Locks, Water Main Valve & Fail-Open Fire Rule */}
        <article
          aria-label="Door Locks and Fail-Open Safety"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ivory border shadow-[var(--shadow-card)] px-4 py-2.5 transition-all duration-200 ${
            state.safety.fireRuleTriggered
              ? 'border-red-alert ring-2 ring-red-alert/25'
              : match('safety').highlighted
              ? 'border-cobalt ring-2 ring-cobalt/20'
              : 'border-stone-border'
          } ${match('safety').dimmed ? 'opacity-55' : 'opacity-100'}`}
        >
          {/* Front Door Lock */}
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                state.safety.frontDoorLocked
                  ? 'bg-sage/20 border-sage/40 text-pine'
                  : 'bg-amber-warn/20 border-amber-warn/50 text-[#8A5D0A]'
              }`}
            >
              {state.safety.frontDoorLocked ? (
                <Lock className="h-4 w-4" />
              ) : (
                <Unlock className="h-4 w-4" />
              )}
            </div>
            <div>
              <div className="text-[13px] font-bold text-charcoal-ink leading-tight">
                Front Door
              </div>
              <div className="font-mono text-[10.5px] text-taupe">
                {state.safety.frontDoorLocked ? 'Locked' : 'Unlatched'}
              </div>
            </div>
            <ToggleSwitch
              size="sm"
              checked={state.safety.frontDoorLocked}
              onChange={onToggleFrontDoorLock}
              label="Front Door Lock"
              activeColor="pine"
            />
          </div>

          {/* Water Main Valve */}
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                state.safety.waterMainOpen
                  ? 'bg-cobalt/12 border-cobalt/30 text-cobalt'
                  : 'bg-stone-soft border-stone-border text-taupe'
              }`}
            >
              <Droplets className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[13px] font-bold text-charcoal-ink leading-tight">
                Water Main
              </div>
              <div className="font-mono text-[10.5px] text-taupe">
                {state.safety.waterMainOpen ? 'Open' : 'Shutoff'}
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

          {/* Fail-Open Fire Rule Simulator */}
          {state.safety.fireRuleTriggered ? (
            <button
              type="button"
              onClick={onResetFireRule}
              className="flex items-center gap-1.5 rounded-full bg-charcoal px-3.5 py-2 text-[12px] font-bold text-white hover:bg-charcoal-ink cursor-pointer whitespace-nowrap"
            >
              <Flame className="h-3.5 w-3.5 text-amber-warn" />
              <span>Clear Fire Alert</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onTriggerFireRule}
              className="flex items-center gap-1.5 rounded-full bg-red-alert/12 border border-red-alert/40 px-3.5 py-2 text-[12px] font-bold text-red-alert hover:bg-red-alert hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Flame className="h-3.5 w-3.5 shrink-0" />
              <span>Fail-Open Fire Rule</span>
            </button>
          )}
        </article>
      </div>
    </div>
  );
}

function ShutterPreview({
  position,
  enabled,
}: {
  position: number;
  enabled: boolean;
}) {
  // Higher position = more open sky visible; slats compact toward the top
  const closedRatio = (100 - position) / 100;
  const slatCount = 7;
  const coverHeight = Math.max(8, closedRatio * 46);

  return (
    <div
      aria-hidden="true"
      className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 border-[#B5AFA5] bg-gradient-to-b from-[#A9C4E2] to-[#DCE8F3] shadow-[inset_0_2px_4px_rgba(31,36,33,0.18)]"
    >
      {/* Window mullion */}
      <div className="absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-white/60" />
      <div className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-white/60" />

      {/* Adjustable louver stack */}
      <div
        className={`absolute inset-x-0 top-0 flex flex-col justify-between bg-[#D5D1CA]/90 border-b-2 border-[#9B958C] px-0.5 py-0.5 transition-all duration-150 ${
          enabled ? 'opacity-100' : 'opacity-65'
        }`}
        style={{ height: `${coverHeight}px` }}
      >
        {Array.from({ length: slatCount }).map((_, idx) => (
          <span
            key={idx}
            className="block h-[2px] w-full rounded-xs bg-[#F6F4EF] shadow-[0_1px_0_rgba(95,90,82,0.4)]"
          />
        ))}
      </div>
    </div>
  );
}
