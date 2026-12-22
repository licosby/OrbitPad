import { useState } from 'react';
import { WifiOff } from 'lucide-react';
import type { PowerRange } from '../types/hestia';
import { getPowerSummary } from '../utils/hestiaEngine';
import { ToggleSwitch } from './ToggleSwitch';

interface PowerChartProps {
  range: PowerRange;
  onChangeRange: (range: PowerRange) => void;
  ispOutage: boolean;
  onToggleIspOutage: (active: boolean) => void;
}

export function PowerChart({
  range,
  onChangeRange,
  ispOutage,
  onToggleIspOutage,
}: PowerChartProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const { points, savedPct, total, unitLabel } = getPowerSummary(range);

  const width = 420;
  const height = 112;
  const padX = 12;
  const padTop = 14;
  const padBottom = 18;
  const maxVal = Math.max(...points.map((p) => p.kwh)) * 1.12;
  const minVal = Math.min(...points.map((p) => p.kwh)) * 0.55;

  const coords = points.map((pt, i) => {
    const x =
      padX + (i / Math.max(1, points.length - 1)) * (width - padX * 2);
    const norm = (pt.kwh - minVal) / Math.max(1, maxVal - minVal);
    const y = height - padBottom - norm * (height - padTop - padBottom);
    return { x, y, pt };
  });

  const baseLineY = height - padBottom;
  const highlightStartIdx = coords.findIndex((c) => c.pt.highlight);
  const splitIdx = highlightStartIdx >= 0 ? highlightStartIdx : coords.length - 1;

  const buildPath = (subset: typeof coords) =>
    subset
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');

  const sageSlice = coords.slice(0, splitIdx + 1);
  const cobaltSlice = coords.slice(splitIdx);

  const sageAreaPath = `${buildPath(sageSlice)} L ${sageSlice[sageSlice.length - 1].x.toFixed(1)} ${baseLineY} L ${sageSlice[0].x.toFixed(1)} ${baseLineY} Z`;
  const cobaltAreaPath =
    cobaltSlice.length > 1
      ? `${buildPath(cobaltSlice)} L ${cobaltSlice[cobaltSlice.length - 1].x.toFixed(1)} ${baseLineY} L ${cobaltSlice[0].x.toFixed(1)} ${baseLineY} Z`
      : '';

  const hovered = hoverIndex !== null ? coords[hoverIndex] : null;

  return (
    <section
      aria-label="Power Consumption"
      className="flex flex-col justify-between rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] p-3.5 h-full"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div>
          <h2 className="text-[17px] font-bold tracking-tight text-charcoal-ink leading-snug">
            Power Consumption (kWh)
          </h2>
          <p className="font-mono text-[11px] text-taupe tabular-nums">
            {total} {unitLabel} · 100% locally metered
          </p>
        </div>

        {/* Range Switcher */}
        <div
          role="group"
          aria-label="Power chart range"
          className="inline-flex items-center rounded-full bg-stone-soft p-1 border border-stone-border shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeRange('week')}
            aria-pressed={range === 'week'}
            className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              range === 'week'
                ? 'bg-ivory text-charcoal-ink shadow-xs'
                : 'text-taupe hover:text-charcoal-ink'
            }`}
          >
            This Week
          </button>
          <button
            type="button"
            onClick={() => onChangeRange('year')}
            aria-pressed={range === 'year'}
            className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              range === 'year'
                ? 'bg-ivory text-charcoal-ink shadow-xs'
                : 'text-taupe hover:text-charcoal-ink'
            }`}
          >
            Jan–Dec
          </button>
        </div>
      </div>

      {/* Offline Uptime Banner when ISP Outage Simulated */}
      {ispOutage && (
        <div
          role="status"
          className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-charcoal px-3.5 py-2 text-white"
        >
          <div className="flex items-center gap-2 text-[12px] font-bold font-mono tracking-wide">
            <WifiOff className="h-4 w-4 text-amber-warn shrink-0" />
            <span>OFFLINE • 100% LOCAL UPTIME</span>
          </div>
          <span className="text-[11px] text-[#CFC9BE] hidden sm:inline">
            Controls, intercom & AI active
          </span>
        </div>
      )}

      {/* Chart + Right KPI/Outage Column */}
      <div className="flex flex-col sm:flex-row items-stretch gap-4 flex-1">
        <div className="relative flex-1 min-w-0 flex items-center">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-full min-h-[118px] max-h-[175px] overflow-visible"
            role="img"
            aria-label={`Area chart showing ${unitLabel}`}
            onMouseLeave={() => setHoverIndex(null)}
          >
            <defs>
              <linearGradient id="sage-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7D9B76" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#7D9B76" stopOpacity="0.22" />
              </linearGradient>
              <linearGradient id="cobalt-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2B59C3" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#2B59C3" stopOpacity="0.3" />
              </linearGradient>
            </defs>

            {/* Horizontal baseline grid */}
            <line x1={padX} y1={padTop} x2={width - padX} y2={padTop} stroke="#DDD7CD" strokeDasharray="3 3" strokeWidth="0.8" />
            <line x1={padX} y1={(padTop + baseLineY) / 2} x2={width - padX} y2={(padTop + baseLineY) / 2} stroke="#DDD7CD" strokeDasharray="3 3" strokeWidth="0.8" />
            <line x1={padX} y1={baseLineY} x2={width - padX} y2={baseLineY} stroke="#C8C1B5" strokeWidth="1" />

            {/* Areas */}
            <path d={sageAreaPath} fill="url(#sage-area)" />
            {cobaltAreaPath && <path d={cobaltAreaPath} fill="url(#cobalt-area)" />}

            {/* Crisp top strokes */}
            <path d={buildPath(sageSlice)} fill="none" stroke="#5D7D56" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {cobaltSlice.length > 1 && (
              <path d={buildPath(cobaltSlice)} fill="none" stroke="#2B59C3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            )}

            {/* Hover crosshair */}
            {hovered && (
              <>
                <line
                  x1={hovered.x}
                  y1={padTop}
                  x2={hovered.x}
                  y2={baseLineY}
                  stroke="#232624"
                  strokeDasharray="2 2"
                  strokeWidth="1"
                  opacity="0.45"
                />
                <circle
                  cx={hovered.x}
                  cy={hovered.y}
                  r="4.5"
                  fill={hovered.pt.highlight ? '#2B59C3' : '#2D6A4F'}
                  stroke="#FAF9F6"
                  strokeWidth="2"
                />
              </>
            )}

            {/* Interactive Hit Targets & X Labels */}
            {coords.map((c, i) => (
              <g key={c.pt.label}>
                <rect
                  x={c.x - 16}
                  y={0}
                  width={32}
                  height={height}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIndex(i)}
                />
                <text
                  x={c.x}
                  y={height - 3}
                  textAnchor="middle"
                  fill={hoverIndex === i ? '#1F2421' : '#7A746B'}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="9.5"
                  fontWeight={hoverIndex === i ? '600' : '400'}
                >
                  {c.pt.label}
                </text>
              </g>
            ))}
          </svg>

          {hovered && (
            <div
              className="pointer-events-none absolute top-0 rounded-lg bg-charcoal px-2.5 py-1 font-mono text-[11px] font-semibold text-white shadow-md tabular-nums"
              style={{
                left: `min(calc(${(hovered.x / width) * 100}% - 28px), calc(100% - 88px))`,
              }}
            >
              {hovered.pt.label}: {hovered.pt.kwh} kWh
            </div>
          )}
        </div>

        {/* Right KPI + ISP Outage Toggle */}
        <div className="flex sm:w-[172px] shrink-0 flex-row sm:flex-col items-center sm:items-end justify-between gap-3">
          <div className="rounded-xl bg-[#E3EAE0] border border-sage/35 px-4 py-2 text-center w-full sm:w-auto min-w-[126px]">
            <div className="text-[22px] font-bold tracking-tight text-pine font-mono tabular-nums leading-tight">
              +{savedPct}%
            </div>
            <div className="text-[12px] font-semibold text-pine/90">Saved</div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-[11.5px] font-semibold text-charcoal-ink whitespace-nowrap">
              Simulate ISP Outage
            </span>
            <ToggleSwitch
              size="sm"
              checked={ispOutage}
              onChange={onToggleIspOutage}
              label="Simulate ISP Outage"
              activeColor="charcoal"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
