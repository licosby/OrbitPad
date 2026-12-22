import { Flame, Power } from 'lucide-react';
import type { StoveBurner, StoveBurnerLevel } from '../types/hestia';

interface StoveMonitorProps {
  burners: StoveBurner[];
  thermalCutoffHoursRemaining: number;
  onCycleBurner: (id: string, nextLevel: StoveBurnerLevel) => void;
  onAllOff: () => void;
}

const LEVELS: StoveBurnerLevel[] = ['Off', 'Simmer', 'Med', 'High'];

export function StoveMonitor({
  burners,
  thermalCutoffHoursRemaining,
  onCycleBurner,
  onAllOff,
}: StoveMonitorProps) {
  const activeCount = burners.filter((b) => b.level !== 'Off').length;
  const maxTemp = Math.max(...burners.map((b) => b.tempF));

  const nextLevel = (cur: StoveBurnerLevel): StoveBurnerLevel =>
    LEVELS[(LEVELS.indexOf(cur) + 1) % LEVELS.length];

  return (
    <div className="rounded-xl bg-stone-soft/75 border border-stone-border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <Flame
            className={`h-4 w-4 shrink-0 ${
              activeCount > 0 ? 'text-amber-warn' : 'text-taupe'
            }`}
          />
          <div>
            <div className="text-[12.5px] font-bold text-charcoal-ink leading-tight">
              Stove Burner Monitor
            </div>
            <div className="font-mono text-[10.5px] text-taupe tabular-nums">
              {activeCount > 0
                ? `${activeCount} active · Peak ${maxTemp}°F · Cutoff ${thermalCutoffHoursRemaining.toFixed(1)}h`
                : `All burners off · Peak ${maxTemp}°F`}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onAllOff}
          disabled={activeCount === 0}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
            activeCount > 0
              ? 'bg-red-alert text-white hover:brightness-105'
              : 'bg-ivory border border-stone-border text-taupe opacity-60 cursor-not-allowed'
          }`}
        >
          <Power className="h-3 w-3" />
          <span>All Off</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {burners.map((burner) => {
          const isHot = burner.level !== 'Off';
          const ringStyle =
            burner.level === 'High'
              ? 'border-red-alert bg-red-alert/12 text-red-alert'
              : burner.level === 'Med'
              ? 'border-amber-warn bg-amber-warn/18 text-[#8A5D0A]'
              : burner.level === 'Simmer'
              ? 'border-[#C99B3B] bg-[#FFF4D6] text-[#8A5D0A]'
              : 'border-stone-border bg-ivory text-taupe';

          return (
            <button
              key={burner.id}
              type="button"
              onClick={() => onCycleBurner(burner.id, nextLevel(burner.level))}
              aria-label={`${burner.label} burner: ${burner.level} at ${burner.tempF} degrees. Click to cycle level.`}
              className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2 transition-all active:scale-95 cursor-pointer ${ringStyle}`}
            >
              <span className="text-[10.5px] font-semibold text-charcoal-ink leading-none">
                {burner.label}
              </span>
              <span
                className={`mt-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 ${
                  isHot
                    ? burner.level === 'High'
                      ? 'border-red-alert/80 bg-red-alert/20'
                      : 'border-amber-warn/80 bg-amber-warn/20'
                    : 'border-stone-border bg-stone-soft'
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    burner.level === 'High'
                      ? 'bg-red-alert'
                      : burner.level === 'Med' || burner.level === 'Simmer'
                      ? 'bg-amber-warn'
                      : 'bg-taupe/35'
                  }`}
                />
              </span>
              <span className="mt-1 font-mono text-[10px] font-bold tabular-nums leading-none">
                {burner.level} · {burner.tempF}°F
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
