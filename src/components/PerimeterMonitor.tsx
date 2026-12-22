import { useEffect, useRef, useState } from 'react';
import { BellRing, CameraOff, HardDrive, ShieldAlert, ShieldCheck, Square, Volume2 } from 'lucide-react';
import type { DoorbellStorageMode, PerimeterView } from '../types/hestia';
import { ToggleSwitch } from './ToggleSwitch';

interface PerimeterMonitorProps {
  view: PerimeterView;
  onChangeView: (view: PerimeterView) => void;
  armed: boolean;
  onToggleArmed: (armed: boolean) => void;
  cameraEnabled: boolean;
  onToggleCameraEnabled: (enabled: boolean) => void;
  sirenActive: boolean;
  onTriggerSiren: () => void;
  onStopSiren: () => void;
  nodeName: string;
  nightMode: boolean;
  storageMode: DoorbellStorageMode;
  onChangeStorageMode: (mode: DoorbellStorageMode) => void;
  nvrServerHost: string;
  nvrFreeTb: number;
  nvrTotalTb: number;
  lastChimeAt: string | null;
  onTestDoorbellChime: () => void;
  highlighted: boolean;
  dimmed: boolean;
}

const HOLD_DURATION_MS = 2000;

export function PerimeterMonitor({
  view,
  onChangeView,
  armed,
  onToggleArmed,
  cameraEnabled,
  onToggleCameraEnabled,
  sirenActive,
  onTriggerSiren,
  onStopSiren,
  nodeName,
  nightMode,
  storageMode,
  onChangeStorageMode,
  nvrServerHost,
  nvrFreeTb,
  nvrTotalTb,
  lastChimeAt,
  onTestDoorbellChime,
  highlighted,
  dimmed,
}: PerimeterMonitorProps) {
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
  );

  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const triggeredRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const cancelHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsHolding(false);
    setHoldProgress(0);
    triggeredRef.current = false;
  };

  const startHold = () => {
    if (sirenActive) return;
    cancelHold();
    setIsHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        if (!triggeredRef.current) {
          triggeredRef.current = true;
          setIsHolding(false);
          setHoldProgress(0);
          onTriggerSiren();
        }
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const remainingSec = Math.max(0, ((1 - holdProgress) * HOLD_DURATION_MS) / 1000);

  return (
    <section
      aria-label="Local Perimeter Monitor"
      className={`flex flex-col rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-4 h-full transition-all duration-200 ${
        highlighted
          ? 'border-cobalt ring-2 ring-cobalt/20'
          : 'border-stone-border'
      } ${dimmed ? 'opacity-60' : 'opacity-100'}`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="min-w-0">
          <h2 className="text-[17px] font-bold tracking-tight text-charcoal-ink leading-snug">
            Doorbell & Perimeter — No Cloud
          </h2>
          <p className="font-mono text-[10.5px] text-taupe truncate">
            {storageMode === 'nvr'
              ? `Closed Server NVR (${nvrServerHost}) · ${nvrFreeTb.toFixed(1)}/${nvrTotalTb.toFixed(1)} TB free`
              : 'RAM-Only Volatile Buffer · Zero Recording'}
            {lastChimeAt ? ` · Last ring ${lastChimeAt}` : ''}
          </p>
        </div>

        {/* View Toggle */}
        <div
          role="group"
          aria-label="Perimeter view mode"
          className="inline-flex items-center rounded-full bg-stone-soft p-1 border border-stone-border shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeView('porch')}
            aria-pressed={view === 'porch'}
            className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              view === 'porch'
                ? 'bg-ivory text-charcoal-ink shadow-xs'
                : 'text-taupe hover:text-charcoal-ink'
            }`}
          >
            Porch Feed
          </button>
          <button
            type="button"
            onClick={() => onChangeView('network')}
            aria-pressed={view === 'network'}
            className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              view === 'network'
                ? 'bg-ivory text-charcoal-ink shadow-xs'
                : 'text-taupe hover:text-charcoal-ink'
            }`}
          >
            Air-Gap Map
          </button>
        </div>
      </div>

      {/* Main Content Split: Visual Viewport + Right Controls */}
      <div className="flex flex-col sm:flex-row gap-3 flex-1 items-stretch min-h-[146px]">
        {/* Viewport */}
        <div className="relative flex-1 overflow-hidden rounded-xl border border-stone-border bg-[#202623] min-h-[146px]">
          {view === 'porch' ? (
            cameraEnabled ? (
              <PorchFeedScene
                armed={armed}
                nightMode={nightMode}
                sirenActive={sirenActive}
                clockText={clockText}
              />
            ) : (
              <div className="flex h-full min-h-[146px] flex-col items-center justify-center bg-[#232624] px-4 text-center text-[#DDD7CD]">
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#313633] border border-[#454B47]">
                  <CameraOff className="h-5 w-5 text-[#A9A296]" />
                </div>
                <div className="text-[13px] font-bold text-white">
                  Porch Camera Off
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-[#A9A296]">
                  Privacy shutter closed · 0 KB stream
                </div>
              </div>
            )
          ) : (
            <AirGapNetworkMap nodeName={nodeName} armed={armed} />
          )}

          {/* Top-left Live / Off Badge */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-charcoal/80 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-white border border-white/15">
            {view === 'porch' && !cameraEnabled ? (
              <span>OFF · Privacy</span>
            ) : (
              <>
                <span
                  className="h-2 w-2 rounded-full bg-red-alert"
                  aria-hidden="true"
                />
                <span>Live</span>
                <span className="font-mono text-[10px] text-white/80 tabular-nums">
                  · {clockText}
                </span>
              </>
            )}
          </div>

          {/* Bottom RAM-only / zero egress overlay */}
          <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 text-[10px] font-mono text-white/95">
            <span className="rounded-md bg-charcoal/75 px-2 py-0.5 backdrop-blur-xs">
              {view === 'porch'
                ? !cameraEnabled
                  ? 'Camera Off • Sensor Chime Ready'
                  : storageMode === 'nvr'
                  ? `Saved to Home Server • Encrypted RTSP`
                  : 'RAM-Only • Zero Recording'
                : 'LAN Isolated • 0.00 KB Egress'}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 font-semibold backdrop-blur-xs ${
                sirenActive
                  ? 'bg-red-alert text-white'
                  : armed
                  ? 'bg-pine/90 text-white'
                  : 'bg-charcoal/75 text-[#E5DFD6]'
              }`}
            >
              {sirenActive ? 'SIREN ACTIVE' : armed ? 'Armed · Clear' : 'Disarmed'}
            </span>
          </div>
        </div>

        {/* Right Controls Bay */}
        <div className="flex sm:w-[176px] shrink-0 flex-col justify-between gap-3 rounded-xl bg-stone-soft/75 border border-stone-border p-3.5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-bold text-charcoal-ink leading-tight">
                Arm Exterior
              </span>
              <ToggleSwitch
                size="sm"
                checked={armed}
                onChange={onToggleArmed}
                label="Arm Exterior perimeter"
                activeColor="pine"
              />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-bold text-charcoal-ink leading-tight">
                Porch Cam
              </span>
              <ToggleSwitch
                size="sm"
                checked={cameraEnabled}
                onChange={onToggleCameraEnabled}
                label="Front Porch camera power"
                activeColor="cobalt"
              />
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-[10.5px] font-medium text-taupe">
              {armed ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 text-pine shrink-0" />
                  <span>{cameraEnabled ? 'Live & armed' : 'Cam off · Armed'}</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-3.5 w-3.5 text-taupe shrink-0" />
                  <span>Local chime only</span>
                </>
              )}
            </p>

            {/* Closed Home Server NVR vs RAM-Only Selector */}
            <div className="mt-2.5 flex flex-col gap-1.5 border-t border-stone-border/70 pt-2">
              <div className="flex items-center gap-1 text-[10px] font-mono font-semibold text-taupe uppercase tracking-wide">
                <HardDrive className="h-3 w-3 shrink-0" />
                <span>Clip Storage</span>
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-ivory border border-stone-border p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeStorageMode('nvr')}
                  aria-pressed={storageMode === 'nvr'}
                  className={`rounded-md py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    storageMode === 'nvr'
                      ? 'bg-pine text-white'
                      : 'text-taupe hover:text-charcoal-ink'
                  }`}
                >
                  Home NVR
                </button>
                <button
                  type="button"
                  onClick={() => onChangeStorageMode('ram')}
                  aria-pressed={storageMode === 'ram'}
                  className={`rounded-md py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                    storageMode === 'ram'
                      ? 'bg-charcoal text-white'
                      : 'text-taupe hover:text-charcoal-ink'
                  }`}
                >
                  RAM-Only
                </button>
              </div>
              <button
                type="button"
                onClick={onTestDoorbellChime}
                className="flex items-center justify-center gap-1 rounded-lg bg-ivory hover:bg-white border border-stone-border py-1 text-[10.5px] font-semibold text-charcoal-ink transition-colors cursor-pointer"
              >
                <Volume2 className="h-3 w-3 text-cobalt" />
                <span>Test Chime</span>
              </button>
            </div>
          </div>

          {sirenActive ? (
            <button
              type="button"
              onClick={onStopSiren}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal px-3 py-3 text-[13px] font-bold text-white shadow-sm hover:bg-charcoal-ink transition-colors cursor-pointer"
            >
              <Square className="h-4 w-4 fill-red-alert text-red-alert" />
              <span>Stop Siren</span>
            </button>
          ) : (
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onPointerCancel={cancelHold}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                  e.preventDefault();
                  startHold();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') cancelHold();
              }}
              aria-label="Hold for 2 seconds to trigger local siren"
              className="relative overflow-hidden flex w-full items-center justify-center gap-2 rounded-xl bg-red-alert px-3 py-3 text-[13px] font-bold text-white shadow-[0_3px_10px_rgba(214,69,58,0.35)] hover:brightness-105 active:scale-[0.98] transition-all select-none cursor-pointer touch-none"
            >
              {/* Hold progress fill */}
              <span
                className="pointer-events-none absolute inset-y-0 left-0 bg-charcoal/40 transition-none"
                style={{ width: `${holdProgress * 100}%` }}
                aria-hidden="true"
              />
              <BellRing className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10 whitespace-nowrap font-sans">
                {isHolding
                  ? `Hold ${remainingSec.toFixed(1)}s...`
                  : 'Hold 2s: Siren'}
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function PorchFeedScene({
  armed,
  nightMode,
  sirenActive,
  clockText,
}: {
  armed: boolean;
  nightMode: boolean;
  sirenActive: boolean;
  clockText: string;
}) {
  const skyTop = nightMode ? '#1A2438' : '#C9D6DF';
  const skyBot = nightMode ? '#2E3B52' : '#E7ECEB';
  const wallColor = nightMode ? '#7C7A74' : '#DAD6CD';
  const stoneColor = nightMode ? '#5B5955' : '#ABA69E';
  const woodColor = nightMode ? '#7B542E' : '#B98752';
  const porchGlow = nightMode ? 0.52 : 0.12;

  return (
    <svg
      viewBox="0 0 420 210"
      className="h-full w-full object-cover block"
      role="img"
      aria-label={`Architectural front porch RAM-only camera feed at ${clockText}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="porch-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBot} />
        </linearGradient>
        <radialGradient id="porch-lamp" cx="50%" cy="22%" r="60%">
          <stop offset="0%" stopColor="#FFE1A6" stopOpacity={porchGlow} />
          <stop offset="100%" stopColor="#FFE1A6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="walkway" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={nightMode ? '#5D6164' : '#CBC8C2'} />
          <stop offset="100%" stopColor={nightMode ? '#434648' : '#A9A59E'} />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="420" height="210" fill="url(#porch-sky)" />

      {/* Background foliage */}
      <ellipse cx="380" cy="118" rx="68" ry="44" fill={nightMode ? '#293D31' : '#738E6B'} />
      <ellipse cx="348" cy="128" rx="46" ry="30" fill={nightMode ? '#1F3126' : '#5E7858'} />
      <rect x="0" y="138" width="420" height="72" fill={nightMode ? '#2C3D2F' : '#859C79'} />

      {/* Driveway / Concrete Porch Path */}
      <polygon points="88,210 140,145 292,145 365,210" fill="url(#walkway)" />
      <line x1="168" y1="145" x2="132" y2="210" stroke="#7A766F" strokeWidth="1" opacity="0.3" />
      <line x1="252" y1="145" x2="310" y2="210" stroke="#7A766F" strokeWidth="1" opacity="0.3" />

      {/* House Main Facade */}
      <rect x="0" y="0" width="320" height="148" fill={wallColor} />
      {/* Upper dark steel fascia */}
      <polygon points="0,0 342,0 326,38 0,38" fill="#2A2F2E" />
      {/* Warm cedar soffit */}
      <polygon points="10,38 318,38 292,62 96,62" fill={woodColor} />
      <line x1="60" y1="45" x2="306" y2="45" stroke="#5A3C1E" strokeWidth="1" opacity="0.3" />
      <line x1="80" y1="53" x2="298" y2="53" stroke="#5A3C1E" strokeWidth="1" opacity="0.3" />

      {/* Left Garage Frosted Glass Door */}
      <rect x="0" y="54" width="66" height="94" fill="#32383A" />
      {[60, 82, 104, 126].map((y) => (
        <rect
          key={y}
          x="6"
          y={y}
          width="54"
          height="16"
          rx="1.5"
          fill={nightMode ? '#4F606B' : '#9EB1BA'}
          opacity="0.85"
        />
      ))}

      {/* Stone Pillar */}
      <rect x="86" y="42" width="44" height="106" fill={stoneColor} />
      {[56, 72, 88, 104, 120, 134].map((y) => (
        <line key={y} x1="86" y1={y} x2="130" y2={y} stroke="#44423E" strokeWidth="1" opacity="0.25" />
      ))}

      {/* Entry Alcove */}
      <rect x="130" y="62" width="124" height="86" fill={nightMode ? '#52504B' : '#BDB8AF'} />
      {/* Warm cedar front door */}
      <rect x="172" y="76" width="38" height="72" fill={nightMode ? '#8B5E2E' : '#B57B42'} stroke="#2E2A26" strokeWidth="2.5" />
      <rect x="180" y="84" width="22" height="50" fill={nightMode ? '#FFE1A6' : '#DCE4E8'} opacity={nightMode ? 0.7 : 0.75} />
      <line x1="176" y1="112" x2="176" y2="124" stroke="#1E201F" strokeWidth="2" strokeLinecap="round" />

      {/* Porch welcome mat & planter */}
      <polygon points="164,158 218,158 224,166 158,166" fill="#46423D" opacity="0.72" />
      <rect x="142" y="136" width="16" height="14" rx="2" fill={nightMode ? '#524B42' : '#968F84'} />
      <ellipse cx="150" cy="133" rx="10" ry="7" fill={nightMode ? '#294331' : '#5E7C56'} />

      {/* Right Exterior Window */}
      <rect x="268" y="66" width="44" height="56" fill="#2A2E30" />
      <rect x="272" y="70" width="17" height="48" fill={nightMode ? '#927B4B' : '#8BA1AC'} />
      <rect x="292" y="70" width="16" height="48" fill={nightMode ? '#927B4B' : '#8BA1AC'} />

      {/* Fence right */}
      <rect x="320" y="102" width="100" height="46" fill={nightMode ? '#6B5237' : '#B69062'} />
      {[332, 348, 364, 380, 396, 412].map((x) => (
        <line key={x} x1={x} y1="102" x2={x} y2="148" stroke="#5A3F23" strokeWidth="1" opacity="0.3" />
      ))}

      {/* Porch light glow */}
      <rect x="130" y="54" width="130" height="100" fill="url(#porch-lamp)" />

      {/* Siren strobe overlay when triggered */}
      {sirenActive && (
        <rect width="420" height="210" fill="#D6453A" opacity="0.18" />
      )}

      {/* Subtle architectural vignette */}
      <rect width="420" height="210" fill="none" stroke={armed ? '#2D6A4F' : '#232624'} strokeWidth="2" opacity="0.4" />
      {/* Camera corner ticks */}
      <path d="M16 32 L16 16 L32 16" stroke="white" strokeWidth="1.5" opacity="0.3" fill="none" />
      <path d="M404 32 L404 16 L388 16" stroke="white" strokeWidth="1.5" opacity="0.3" fill="none" />
    </svg>
  );
}

function AirGapNetworkMap({
  nodeName,
  armed,
}: {
  nodeName: string;
  armed: boolean;
}) {
  const nodes = [
    { x: 76, y: 74, label: 'Porch Cam', sub: 'RAM-only' },
    { x: 76, y: 146, label: 'Shutters Bus', sub: 'Zigbee' },
    { x: 210, y: 44, label: 'HVAC Relay', sub: 'Wired' },
    { x: 210, y: 162, label: 'Intercom', sub: 'Mesh Audio' },
    { x: 322, y: 146, label: 'Kitchen Guard', sub: 'Local' },
  ];

  return (
    <svg
      viewBox="0 0 420 210"
      className="h-full w-full block bg-[#1B221F]"
      role="img"
      aria-label="Air-gapped local home LAN network map with zero outbound cloud traffic"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Subtle architectural grid */}
      <defs>
        <pattern id="lan-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#2D3B35" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="420" height="210" fill="url(#lan-grid)" />

      {/* Dashed Local Air-Gap Perimeter */}
      <rect
        x="22"
        y="18"
        width="342"
        height="172"
        rx="14"
        fill="#2D6A4F"
        fillOpacity="0.09"
        stroke="#7D9B76"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />

      {/* Blocked WAN Cloud node */}
      <g>
        <line x1="256" y1="102" x2="388" y2="62" stroke="#D6453A" strokeWidth="1.8" strokeDasharray="4 4" />
        <circle cx="364" cy="69" r="9" fill="#D6453A" />
        <path d="M360.5 65.5 L367.5 72.5 M367.5 65.5 L360.5 72.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <rect x="374" y="42" width="38" height="36" rx="8" fill="#2A2020" stroke="#D6453A" strokeWidth="1.2" />
        <text x="393" y="58" textAnchor="middle" fill="#FFB8B2" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="600">
          WAN
        </text>
        <text x="393" y="70" textAnchor="middle" fill="#D6453A" fontFamily="JetBrains Mono, monospace" fontSize="7">
          0.00KB
        </text>
      </g>

      {/* LAN Connections */}
      {nodes.map((n) => (
        <line
          key={n.label}
          x1="210"
          y1="102"
          x2={n.x}
          y2={n.y}
          stroke={armed && n.label === 'Porch Cam' ? '#2D6A4F' : '#7D9B76'}
          strokeWidth="1.8"
          opacity="0.85"
        />
      ))}

      {/* Peripheral Nodes */}
      {nodes.map((n) => (
        <g key={n.label}>
          <rect
            x={n.x - 42}
            y={n.y - 16}
            width="84"
            height="32"
            rx="8"
            fill="#26312C"
            stroke="#7D9B76"
            strokeWidth="1"
          />
          <text
            x={n.x}
            y={n.y - 2}
            textAnchor="middle"
            fill="#FAF9F6"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="9.5"
            fontWeight="600"
          >
            {n.label}
          </text>
          <text
            x={n.x}
            y={n.y + 9}
            textAnchor="middle"
            fill="#9EB99A"
            fontFamily="JetBrains Mono, monospace"
            fontSize="7.5"
          >
            {n.sub}
          </text>
        </g>
      ))}

      {/* Center Hearth Node */}
      <g>
        <circle cx="210" cy="102" r="30" fill="#2B59C3" stroke="#9FC0FF" strokeWidth="2" />
        <text
          x="210"
          y="99"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="8.5"
          fontWeight="800"
        >
          {nodeName.slice(0, 12)}
        </text>
        <text
          x="210"
          y="111"
          textAnchor="middle"
          fill="#DCE8FF"
          fontFamily="JetBrains Mono, monospace"
          fontSize="7"
        >
          192.168.1.1
        </text>
      </g>
    </svg>
  );
}
