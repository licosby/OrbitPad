import {
  Blend,
  Coffee,
  Flame,
  PowerOff,
  Soup,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import type { SmallAppliance } from '../types/hestia';
import { computeSmallAppliancesSummary } from '../utils/hestiaEngine';
import { ToggleSwitch } from './ToggleSwitch';

interface SmallAppliancesCardProps {
  items: SmallAppliance[];
  onToggleItem: (id: string, nextOn: boolean) => void;
  onAllOff: () => void;
}

function getApplianceIcon(id: string) {
  if (id === 'sa-coffee') return <Coffee className="h-3.5 w-3.5 text-[#8A5D0A] shrink-0" />;
  if (id === 'sa-airfryer') return <Flame className="h-3.5 w-3.5 text-red-alert shrink-0" />;
  if (id === 'sa-kettle') return <Zap className="h-3.5 w-3.5 text-cobalt shrink-0" />;
  if (id === 'sa-blender') return <Blend className="h-3.5 w-3.5 text-pine shrink-0" />;
  if (id === 'sa-ricecooker') return <Soup className="h-3.5 w-3.5 text-amber-warn shrink-0" />;
  return <UtensilsCrossed className="h-3.5 w-3.5 text-charcoal-ink shrink-0" />;
}

export function SmallAppliancesCard({
  items,
  onToggleItem,
  onAllOff,
}: SmallAppliancesCardProps) {
  const { activeCount, totalWatts } = computeSmallAppliancesSummary(items);

  return (
    <article
      aria-label="Small Kitchen Appliances"
      className="flex flex-col justify-between gap-2.5 rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-[15.5px] font-bold tracking-tight text-charcoal-ink leading-tight">
              Small Appliances
            </h3>
            <span className="rounded-full bg-stone-soft border border-stone-border px-2 py-0.5 font-mono text-[10px] font-semibold text-charcoal-ink tabular-nums whitespace-nowrap">
              {activeCount}/{items.length} On · {totalWatts}W
            </span>
          </div>
          <p className="text-[11px] text-taupe">
            Toaster, coffee pot, air fryer, kettle & countertop gear
          </p>
        </div>

        <button
          type="button"
          onClick={onAllOff}
          disabled={activeCount === 0}
          className="inline-flex items-center gap-1 rounded-full bg-stone-soft hover:bg-[#E1DBD0] border border-stone-border px-2.5 py-1 text-[10.5px] font-semibold text-charcoal-ink cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          <PowerOff className="h-3 w-3" />
          <span>All Off</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex flex-col justify-between gap-1.5 rounded-xl border px-2.5 py-2 transition-colors ${
              item.on
                ? 'bg-[#FFF9E8] border-amber-warn/50'
                : 'bg-stone-soft/70 border-stone-border'
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                {getApplianceIcon(item.id)}
                <span className="text-[12px] font-bold text-charcoal-ink truncate">
                  {item.name}
                </span>
              </div>
              <ToggleSwitch
                size="sm"
                checked={item.on}
                onChange={(checked) => onToggleItem(item.id, checked)}
                label={`Toggle ${item.name}`}
                activeColor="pine"
              />
            </div>

            <div className="flex items-center justify-between gap-1 font-mono text-[9.5px] text-taupe tabular-nums">
              <span className="truncate">{item.on ? item.mode : 'Standby'}</span>
              <span className="shrink-0">{item.watts}W</span>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
