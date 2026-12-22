import { Flame, Lock } from 'lucide-react';
import type { FireplaceLevel, FireplaceState } from '../types/hestia';
import { ToggleSwitch } from './ToggleSwitch';

interface FireplaceCardProps {
  fireplace: FireplaceState;
  onToggleEnabled: (enabled: boolean) => void;
  onSelectLevel: (level: FireplaceLevel) => void;
  onToggleChildLock: (locked: boolean) => void;
}

const LEVELS: FireplaceLevel[] = ['Off', 'Low', 'Med', 'High'];

export function FireplaceCard({
  fireplace,
  onToggleEnabled,
  onSelectLevel,
  onToggleChildLock,
}: FireplaceCardProps) {
  const active = fireplace.enabled && fireplace.level !== 'Off';

  return (
    <article
      aria-label="Hearth Fireplace Control"
      className="flex flex-col justify-between rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-4 transition-all"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                active
                  ? 'bg-[#FFEED6] border-amber-warn/60 text-amber-ink'
                  : 'bg-stone-soft border-stone-border text-taupe'
              }`}
            >
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold tracking-tight text-charcoal-ink leading-tight">
                Fireplace
              </h3>
              <p className="font-mono text-xs text-taupe tabular-nums">
                {active
                  ? `${fireplace.level} Flame · Glass ${fireplace.surfaceTempF}°F`
                  : `Pilot Ready · Glass ${fireplace.surfaceTempF}°F`}
              </p>
            </div>
          </div>

          <ToggleSwitch
            checked={active}
            onChange={(checked) => onToggleEnabled(checked)}
            disabled={fireplace.childLock && !active}
            label="Toggle fireplace"
            activeColor="charcoal"
          />
        </div>

        {/* Flame Level Pills */}
        <div className="mt-4 grid grid-cols-4 gap-2" role="group" aria-label="Fireplace flame intensity">
          {LEVELS.map((lvl) => {
            const isSelected = fireplace.level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                disabled={fireplace.childLock && lvl !== 'Off'}
                onClick={() => onSelectLevel(lvl)}
                aria-pressed={isSelected}
                className={`rounded-full py-2 text-[12px] font-semibold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  isSelected
                    ? lvl === 'Off'
                      ? 'bg-charcoal text-white'
                      : 'bg-amber-warn text-charcoal-ink'
                    : 'bg-stone-soft text-charcoal-ink hover:bg-stone-border'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-stone-border/60">
        <div className="flex items-center gap-2 text-xs font-medium text-taupe">
          <Lock className="h-3.5 w-3.5 shrink-0" />
          <span>Child Lock · Auto-off {fireplace.autoOffMinutes}m</span>
        </div>
        <ToggleSwitch
          size="sm"
          checked={fireplace.childLock}
          onChange={onToggleChildLock}
          label="Fireplace child safety lock"
          activeColor="pine"
        />
      </div>
    </article>
  );
}
