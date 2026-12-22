import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Lightbulb,
  Minus,
  PlugZap,
  Plus,
  ShieldCheck,
  Sparkles,
  Waves,
  WashingMachine,
} from 'lucide-react';
import type {
  HomeState,
  HueGoveeState,
  RoomId,
  SystemsTabId,
} from '../types/hestia';
import {
  computePipeHealthSummary,
  computeTotalOutletWatts,
  HUE_GOVEE_PRESETS,
  POOL_MAX,
  POOL_MIN,
} from '../utils/hestiaEngine';
import { ToggleSwitch } from './ToggleSwitch';

interface SystemsHubProps {
  activeTab: SystemsTabId;
  onSelectTab: (tab: SystemsTabId) => void;
  selectedRoom: RoomId;
  outlets: HomeState['outlets'];
  appliances: HomeState['appliances'];
  pool: HomeState['pool'];
  bridges: HueGoveeState;
  water: HomeState['water'];
  waterMainOpen: boolean;
  onToggleOutlet: (id: string) => void;
  onCutNonEssentialOutlets: () => void;
  onToggleAppliance: (id: string) => void;
  onStepPoolTemp: (nextTemp: number) => void;
  onUpdatePool: (patch: Partial<HomeState['pool']>, logMsg: string) => void;
  onToggleBridgeBrand: (brand: 'hue' | 'govee', enabled: boolean) => void;
  onSelectBridgePreset: (preset: HueGoveeState['colorPreset'], hex: string) => void;
  onToggleBridgeSync: (sync: boolean) => void;
  onSimulatePipeClog: () => void;
  onClearPipeDiagnostics: () => void;
  onToggleWaterAutoShutoff: (armed: boolean) => void;
  onToggleWaterMain: (open: boolean) => void;
}

const TABS: Array<{ id: SystemsTabId; label: string; icon: typeof PlugZap }> = [
  { id: 'outlets', label: 'Outlets', icon: PlugZap },
  { id: 'appliances', label: 'Appliances', icon: WashingMachine },
  { id: 'pool', label: 'Heated Pool', icon: Waves },
  { id: 'bridges', label: 'Hue & Govee', icon: Lightbulb },
  { id: 'water', label: 'Water & Pipes', icon: Droplets },
];

export function SystemsHub({
  activeTab,
  onSelectTab,
  selectedRoom,
  outlets,
  appliances,
  pool,
  bridges,
  water,
  waterMainOpen,
  onToggleOutlet,
  onCutNonEssentialOutlets,
  onToggleAppliance,
  onStepPoolTemp,
  onUpdatePool,
  onToggleBridgeBrand,
  onSelectBridgePreset,
  onToggleBridgeSync,
  onSimulatePipeClog,
  onClearPipeDiagnostics,
  onToggleWaterAutoShutoff,
  onToggleWaterMain,
}: SystemsHubProps) {
  const filteredOutlets =
    selectedRoom === 'All Home'
      ? outlets
      : outlets.filter((o) => o.room === selectedRoom);
  const filteredAppliances =
    selectedRoom === 'All Home'
      ? appliances
      : appliances.filter((a) => a.room === selectedRoom);
  const visibleOutlets = filteredOutlets.length > 0 ? filteredOutlets : outlets;
  const visibleAppliances =
    filteredAppliances.length > 0 ? filteredAppliances : appliances;

  const totalWatts = computeTotalOutletWatts(visibleOutlets);
  const pipeHealth = computePipeHealthSummary(water.branches);

  const evenGridClass = (count: number): string => {
    if (count <= 1) return 'lg:grid-cols-1';
    if (count === 2) return 'lg:grid-cols-2';
    if (count === 3) return 'lg:grid-cols-3';
    if (count === 5 || count === 10) return 'lg:grid-cols-5';
    if (count === 6) return 'lg:grid-cols-3';
    return 'lg:grid-cols-4';
  };

  return (
    <section
      aria-label="Whole-Home Systems Control Hub"
      className="rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-4"
    >
      {/* Header + Segmented System Tabs */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between mb-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[17px] font-bold tracking-tight text-charcoal-ink leading-snug">
              Whole-Home Systems
            </h2>
            <span className="rounded-full bg-sage/20 px-2.5 py-0.5 font-mono text-xs font-semibold text-pine border border-sage/35">
              100% Local LAN
            </span>
          </div>
          <p className="text-xs text-taupe mt-0.5">
            Outlets ({totalWatts}W live), smart appliances, heated pool, Philips Hue / Govee bridges & pipe diagnostics
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Whole-home system category"
          className="flex flex-wrap items-center gap-2 rounded-2xl bg-stone-soft p-1.5 border border-stone-border"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const showDot =
              tab.id === 'water' && pipeHealth.worstRisk !== 'Clear';
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectTab(tab.id)}
                className={`relative inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                  active
                    ? 'bg-charcoal text-white shadow-xs'
                    : 'text-taupe hover:text-charcoal-ink hover:bg-ivory/70'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                {showDot && (
                  <>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        pipeHealth.worstRisk === 'Risk'
                          ? 'bg-red-alert'
                          : 'bg-amber-warn'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="sr-only">
                      {pipeHealth.worstRisk === 'Risk' ? 'Pipe clog risk' : 'Pipe watch alert'}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'outlets' && (
        <div role="tabpanel" aria-label="Power Outlets">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="font-mono text-xs font-medium text-taupe tabular-nums">
              Active load: {totalWatts}W across {visibleOutlets.filter((o) => o.on).length}/{visibleOutlets.length} outlets
              {selectedRoom !== 'All Home' && filteredOutlets.length > 0
                ? ` (${selectedRoom})`
                : ''}
            </span>
            <button
              type="button"
              onClick={onCutNonEssentialOutlets}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-stone-soft hover:bg-[#DFD9CE] border border-stone-border px-3.5 py-2 text-xs font-semibold text-charcoal-ink transition-colors cursor-pointer whitespace-nowrap"
            >
              Cut Non-Essential
            </button>
          </div>

          <div className={`grid grid-cols-1 gap-2 sm:grid-cols-2 ${evenGridClass(visibleOutlets.length)}`}>
            {visibleOutlets.map((outlet) => (
              <div
                key={outlet.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-stone-soft/75 border border-stone-border px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-charcoal-ink truncate">
                    {outlet.name}
                  </div>
                  <div className="font-mono text-xs text-taupe tabular-nums">
                    {outlet.room} · {outlet.on ? `${outlet.watts}W` : 'Off'}
                    {outlet.essential ? ' · Protected' : ''}
                  </div>
                </div>
                <ToggleSwitch
                  size="sm"
                  checked={outlet.on}
                  onChange={() => onToggleOutlet(outlet.id)}
                  label={`Toggle ${outlet.name}`}
                  activeColor={outlet.essential ? 'pine' : 'cobalt'}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'appliances' && (
        <div role="tabpanel" aria-label="Smart Appliances">
          <div className={`grid grid-cols-1 gap-2 sm:grid-cols-2 ${evenGridClass(visibleAppliances.length)}`}>
            {visibleAppliances.map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-stone-soft/75 border border-stone-border px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-charcoal-ink truncate">
                    {app.name}
                  </div>
                  <div className="font-mono text-xs text-taupe truncate tabular-nums">
                    {app.room} · {app.on ? `Active (${app.powerWatts}W)` : app.statusText}
                  </div>
                </div>
                <ToggleSwitch
                  size="sm"
                  checked={app.on}
                  onChange={() => onToggleAppliance(app.id)}
                  label={`Toggle ${app.name}`}
                  activeColor="pine"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'pool' && (
        <div
          role="tabpanel"
          aria-label="Heated Pool Controls"
          className="grid grid-cols-1 gap-3 lg:grid-cols-3"
        >
          {/* Water Temp Card */}
          <div className="flex flex-col justify-between rounded-xl bg-stone-soft/75 border border-stone-border p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[13px] font-bold text-charcoal-ink">
                  Pool Heater Target
                </div>
                <div className="font-mono text-xs text-taupe tabular-nums">
                  Current {pool.currentTempF}°F · Safe {POOL_MIN}°F–{POOL_MAX}°F
                </div>
              </div>
              <ToggleSwitch
                size="sm"
                checked={pool.heaterOn}
                onChange={(checked) =>
                  onUpdatePool(
                    { heaterOn: checked },
                    `Pool heater ${checked ? `enabled (${pool.targetTempF}°F target)` : 'turned off'}`
                  )
                }
                label="Pool heater power"
                activeColor="cobalt"
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onStepPoolTemp(pool.targetTempF - 1)}
                aria-label="Decrease pool target temperature"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-ivory border border-stone-border text-charcoal-ink hover:bg-white cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <div className="font-mono text-[32px] font-bold text-charcoal-ink tabular-nums leading-none">
                {pool.targetTempF}°F
              </div>
              <button
                type="button"
                onClick={() => onStepPoolTemp(pool.targetTempF + 1)}
                aria-label="Increase pool target temperature"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-ivory border border-stone-border text-charcoal-ink hover:bg-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {pool.warningMessage && (
              <div
                role="alert"
                className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-amber-warn/20 border border-amber-warn/45 px-2.5 py-1 text-xs font-semibold text-[#7A4F04]"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-warn" />
                <span>{pool.warningMessage}</span>
              </div>
            )}
          </div>

          {/* Pump, Jets & Cover */}
          <div className="grid grid-cols-1 gap-2 rounded-xl bg-stone-soft/75 border border-stone-border p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[12.5px] font-bold text-charcoal-ink">
                  Circulation Pump
                </div>
                <div className="font-mono text-xs text-taupe">
                  {pool.pumpOn ? 'Running · 640W low speed' : 'Idle'}
                </div>
              </div>
              <ToggleSwitch
                size="sm"
                checked={pool.pumpOn}
                onChange={(checked) =>
                  onUpdatePool(
                    { pumpOn: checked },
                    `Pool filter pump ${checked ? 'started' : 'stopped'}`
                  )
                }
                label="Pool circulation pump"
                activeColor="pine"
              />
            </div>

            <div className="flex items-center justify-between border-t border-stone-border/60 pt-2">
              <div>
                <div className="text-[12.5px] font-bold text-charcoal-ink">
                  Spa Hydro Jets
                </div>
                <div className="font-mono text-xs text-taupe">
                  {pool.spaJetsOn ? 'Active · 30m auto-off' : 'Standby'}
                </div>
              </div>
              <ToggleSwitch
                size="sm"
                checked={pool.spaJetsOn}
                onChange={(checked) =>
                  onUpdatePool(
                    { spaJetsOn: checked },
                    `Pool spa jets ${checked ? 'activated' : 'turned off'}`
                  )
                }
                label="Pool spa jets"
                activeColor="cobalt"
              />
            </div>

            <div className="flex items-center justify-between border-t border-stone-border/60 pt-2">
              <div>
                <div className="text-[12.5px] font-bold text-charcoal-ink">
                  Safety Cover Lock
                </div>
                <div className="font-mono text-xs text-taupe">
                  {pool.coverLocked ? 'Latched & sealed' : 'Retracted'}
                </div>
              </div>
              <ToggleSwitch
                size="sm"
                checked={pool.coverLocked}
                onChange={(checked) =>
                  onUpdatePool(
                    { coverLocked: checked },
                    `Pool safety cover ${checked ? 'locked' : 'retracted'}`
                  )
                }
                label="Pool safety cover lock"
                activeColor="charcoal"
              />
            </div>
          </div>

          {/* Water Chemistry & Underwater LED */}
          <div className="flex flex-col justify-between rounded-xl bg-stone-soft/75 border border-stone-border p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[12.5px] font-bold text-charcoal-ink">
                  Chemistry & LEDs
                </div>
                <div className="font-mono text-xs text-pine font-semibold tabular-nums">
                  pH {pool.phLevel.toFixed(1)} · Chlorine {pool.chlorinePpm.toFixed(1)} ppm
                </div>
              </div>
              <ToggleSwitch
                size="sm"
                checked={pool.lightOn}
                onChange={(checked) =>
                  onUpdatePool(
                    { lightOn: checked },
                    `Pool underwater lights ${checked ? 'turned on' : 'turned off'}`
                  )
                }
                label="Pool underwater lights"
                activeColor="cobalt"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {HUE_GOVEE_PRESETS.slice(0, 5).map((sw) => {
                const selected = pool.lightColor === sw.hex;
                return (
                  <button
                    key={sw.preset}
                    type="button"
                    onClick={() =>
                      onUpdatePool(
                        { lightOn: true, lightColor: sw.hex },
                        `Pool LED color set to ${sw.preset}`
                      )
                    }
                    aria-label={`Pool light ${sw.preset}`}
                    title={sw.preset}
                    className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer hover:scale-105 ${
                      selected ? 'border-charcoal scale-110' : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bridges' && (
        <div
          role="tabpanel"
          aria-label="Philips Hue and Govee Local Bridges"
          className="grid grid-cols-1 gap-3 lg:grid-cols-3"
        >
          {/* Philips Hue Local Bridge */}
          <div className="flex flex-col justify-between rounded-xl bg-stone-soft/75 border border-stone-border p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-charcoal-ink">
                  <Sparkles className="h-4 w-4 text-cobalt" />
                  <span>Philips Hue</span>
                </div>
                <div className="mt-1 font-mono text-xs text-pine">
                  Local REST Bridge · 0 KB Cloud
                </div>
                <div className="mt-1 text-xs text-taupe">
                  {bridges.hueZonesActive} rooms · 192.168.1.24
                </div>
              </div>
              <ToggleSwitch
                checked={bridges.hueEnabled}
                onChange={(checked) => onToggleBridgeBrand('hue', checked)}
                label="Toggle Philips Hue lights"
                activeColor="cobalt"
              />
            </div>
          </div>

          {/* Govee Local LAN API */}
          <div className="flex flex-col justify-between rounded-xl bg-stone-soft/75 border border-stone-border p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-charcoal-ink">
                  <Lightbulb className="h-4 w-4 text-amber-warn" />
                  <span>Govee LAN Strips</span>
                </div>
                <div className="mt-1 font-mono text-xs text-pine">
                  Direct UDP 4003 · No Account
                </div>
                <div className="mt-1 text-xs text-taupe">
                  {bridges.goveeZonesActive} RGBIC strips synced locally
                </div>
              </div>
              <ToggleSwitch
                checked={bridges.goveeEnabled}
                onChange={(checked) => onToggleBridgeBrand('govee', checked)}
                label="Toggle Govee LAN lights"
                activeColor="pine"
              />
            </div>
          </div>

          {/* Shared Color & Scene Sync */}
          <div className="flex flex-col justify-between rounded-xl bg-stone-soft/75 border border-stone-border p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-bold text-charcoal-ink">
                Scene Color Sync: {bridges.colorPreset}
              </span>
              <ToggleSwitch
                size="sm"
                checked={bridges.syncAllRooms}
                onChange={onToggleBridgeSync}
                label="Sync Hue and Govee colors across all rooms"
                activeColor="charcoal"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {HUE_GOVEE_PRESETS.map((sw) => {
                const active = bridges.colorPreset === sw.preset;
                return (
                  <button
                    key={sw.preset}
                    type="button"
                    onClick={() => onSelectBridgePreset(sw.preset, sw.hex)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer border ${
                      active
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-ivory text-charcoal-ink border-stone-border hover:bg-white'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: sw.hex }}
                      aria-hidden="true"
                    />
                    <span>{sw.preset}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'water' && (
        <div role="tabpanel" aria-label="Water Pressure and Pipe Clog Diagnostics">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
              <span className="rounded-full bg-cobalt/12 border border-cobalt/30 px-2.5 py-0.5 font-semibold text-cobalt">
                {water.pressurePsi} PSI Main Line
              </span>
              <span className="rounded-full bg-stone-soft border border-stone-border px-2.5 py-0.5 text-charcoal-ink">
                {water.flowGpm.toFixed(1)} GPM flow
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                  pipeHealth.worstRisk === 'Risk'
                    ? 'bg-red-alert/15 text-red-alert border border-red-alert/35'
                    : pipeHealth.worstRisk === 'Watch'
                    ? 'bg-amber-warn/20 text-[#7A4F04] border border-amber-warn/40'
                    : 'bg-sage/20 text-pine border border-sage/35'
                }`}
              >
                {pipeHealth.worstRisk === 'Clear' ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <AlertTriangle className="h-3 w-3" />
                )}
                <span>
                  Pipe Health: {pipeHealth.worstRisk} ({pipeHealth.avgFlowPct}% avg)
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-charcoal-ink">
                <ShieldCheck className="h-3.5 w-3.5 text-pine" />
                <span>Auto-Shutoff</span>
                <ToggleSwitch
                  size="sm"
                  checked={water.autoShutoffArmed}
                  onChange={onToggleWaterAutoShutoff}
                  label="Water auto-shutoff leak guard"
                  activeColor="pine"
                />
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-charcoal-ink pl-2 border-l border-stone-border">
                <span>Main Valve</span>
                <ToggleSwitch
                  size="sm"
                  checked={waterMainOpen}
                  onChange={onToggleWaterMain}
                  label="Water main supply valve"
                  activeColor="cobalt"
                />
              </div>
              <button
                type="button"
                onClick={
                  pipeHealth.riskCount > 0
                    ? onClearPipeDiagnostics
                    : onSimulatePipeClog
                }
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  pipeHealth.riskCount > 0
                    ? 'bg-pine text-white hover:brightness-105'
                    : 'bg-amber-warn/20 border border-amber-warn/50 text-[#7A4F04] hover:bg-amber-warn/30'
                }`}
              >
                {pipeHealth.riskCount > 0 ? 'Clear Clog Alert' : 'Test Clog Risk'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {water.branches.map((branch) => {
              const barColor =
                branch.risk === 'Risk'
                  ? 'bg-red-alert'
                  : branch.risk === 'Watch'
                  ? 'bg-amber-warn'
                  : 'bg-pine';
              const badgeColor =
                branch.risk === 'Risk'
                  ? 'bg-red-alert/15 text-red-alert'
                  : branch.risk === 'Watch'
                  ? 'bg-amber-warn/20 text-[#7A4F04]'
                  : 'bg-sage/20 text-pine';

              return (
                <div
                  key={branch.id}
                  className="rounded-xl bg-stone-soft/75 border border-stone-border p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-charcoal-ink truncate">
                      {branch.label}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-xs font-bold shrink-0 ${badgeColor}`}
                    >
                      {branch.risk}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-border">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${branch.flowPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-semibold text-charcoal-ink tabular-nums">
                      {branch.flowPct}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-taupe leading-snug">
                    {branch.note}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
