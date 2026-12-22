import { Camera, CameraOff, HardDrive } from 'lucide-react';
import type { DoorbellStorageMode, RoomCameraState } from '../types/hestia';
import { ToggleSwitch } from './ToggleSwitch';

interface RoomCameraCardProps {
  label: string;
  scene: RoomCameraState['scene'];
  enabled: boolean;
  motionLabel: string;
  storageMode: DoorbellStorageMode;
  onToggle: (enabled: boolean) => void;
  compact?: boolean;
  strip?: boolean;
  onOpenRoom?: () => void;
}

export function CameraFeedArt({
  scene,
  enabled,
}: {
  scene: RoomCameraState['scene'];
  enabled: boolean;
}) {
  if (!enabled) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#232624] text-[#DDD7CD] px-3 text-center">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#313633] border border-[#454B47] mb-1.5">
          <CameraOff className="h-4.5 w-4.5 text-[#A9A296]" />
        </div>
        <div className="text-[11.5px] font-bold text-white tracking-tight">
          Camera Off
        </div>
        <div className="font-mono text-[9.5px] text-[#A9A296]">
          Privacy Shutter Closed
        </div>
      </div>
    );
  }

  // Warm architectural vector feeds matched to Hestia OS V7 palette
  return (
    <svg
      viewBox="0 0 320 180"
      className="h-full w-full object-cover"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      {scene === 'porch' && (
        <>
          <rect width="320" height="180" fill="#BFC9CF" />
          <rect x="0" y="118" width="320" height="62" fill="#9DA39E" />
          <polygon points="0,180 90,118 230,118 320,180" fill="#D8D2C6" />
          <rect x="52" y="34" width="216" height="84" fill="#ECE7DE" stroke="#B7AEA0" strokeWidth="2" />
          <rect x="132" y="54" width="44" height="64" fill="#8C6239" rx="2" />
          <rect x="140" y="64" width="28" height="22" fill="#C9D8E4" opacity="0.7" />
          <rect x="66" y="56" width="48" height="36" fill="#B6C6D2" stroke="#5D6460" strokeWidth="2" />
          <rect x="196" y="56" width="52" height="36" fill="#B6C6D2" stroke="#5D6460" strokeWidth="2" />
          <rect x="38" y="24" width="244" height="14" fill="#3B3E3B" />
          <circle cx="90" cy="116" r="14" fill="#6F8C68" />
          <circle cx="222" cy="116" r="16" fill="#5F7E59" />
        </>
      )}

      {scene === 'living' && (
        <>
          <rect width="320" height="122" fill="#E6E0D4" />
          <rect y="122" width="320" height="58" fill="#C7B69B" />
          <rect x="26" y="24" width="102" height="72" fill="#B8CEE0" stroke="#7A746B" strokeWidth="3" />
          <line x1="77" y1="24" x2="77" y2="96" stroke="#FAF9F6" strokeWidth="2.5" />
          <line x1="26" y1="60" x2="128" y2="60" stroke="#FAF9F6" strokeWidth="2.5" />
          {/* Fireplace hearth */}
          <rect x="176" y="42" width="106" height="80" fill="#D4CFC4" stroke="#A69F92" strokeWidth="2" />
          <rect x="198" y="72" width="62" height="50" fill="#2A2D2B" rx="3" />
          <rect x="190" y="64" width="78" height="8" fill="#6B533E" />
          {/* Sofa */}
          <rect x="46" y="102" width="112" height="36" rx="7" fill="#6D7E73" />
          <rect x="52" y="114" width="100" height="24" rx="4" fill="#7D9184" />
          <rect x="64" y="138" width="76" height="16" rx="3" fill="#8C6A4A" />
          {/* Rug */}
          <rect x="34" y="148" width="170" height="20" rx="3" fill="#DDD4C5" opacity="0.8" />
        </>
      )}

      {scene === 'bedroom' && (
        <>
          <rect width="320" height="120" fill="#E4E1DA" />
          <rect y="120" width="320" height="60" fill="#C8BCAA" />
          {/* Window with shade */}
          <rect x="28" y="22" width="78" height="68" fill="#9FB5C7" stroke="#6E6B64" strokeWidth="2.5" />
          <rect x="28" y="22" width="78" height="30" fill="#CFCAC0" />
          {/* Bed */}
          <rect x="114" y="72" width="136" height="32" rx="4" fill="#5D5144" />
          <rect x="122" y="84" width="54" height="18" rx="4" fill="#FAF9F6" />
          <rect x="184" y="84" width="54" height="18" rx="4" fill="#FAF9F6" />
          <rect x="108" y="102" width="148" height="46" rx="6" fill="#465E8A" />
          <rect x="108" y="102" width="148" height="16" rx="4" fill="#EFECE6" />
          {/* Nightstand & lamp */}
          <rect x="262" y="106" width="34" height="32" rx="2" fill="#8C735B" />
          <rect x="276" y="88" width="6" height="18" fill="#3B3E3B" />
          <polygon points="266,88 292,88 286,74 272,74" fill="#EEDAA6" />
          {/* Closet door hint */}
          <rect x="26" y="106" width="58" height="48" fill="#D4CEC4" opacity="0.5" stroke="#ACA599" />
        </>
      )}

      {scene === 'library' && (
        <>
          <rect width="320" height="122" fill="#DFD9CE" />
          <rect y="122" width="320" height="58" fill="#A98F73" />
          {/* Bookshelf */}
          <rect x="24" y="18" width="166" height="104" fill="#5C4939" />
          <rect x="30" y="24" width="154" height="22" fill="#3F3328" />
          <rect x="30" y="52" width="154" height="22" fill="#3F3328" />
          <rect x="30" y="80" width="154" height="22" fill="#3F3328" />
          {/* Book spines */}
          <rect x="34" y="28" width="10" height="18" fill="#2B59C3" />
          <rect x="46" y="30" width="8" height="16" fill="#7D9B76" />
          <rect x="56" y="27" width="12" height="19" fill="#D99B26" />
          <rect x="70" y="30" width="9" height="16" fill="#D6C9B4" />
          <rect x="92" y="56" width="11" height="18" fill="#2D6A4F" />
          <rect x="106" y="58" width="9" height="16" fill="#8C5A3C" />
          <rect x="118" y="55" width="13" height="19" fill="#2B59C3" />
          <rect x="44" y="84" width="10" height="18" fill="#C48F55" />
          <rect x="58" y="86" width="9" height="16" fill="#596E88" />
          {/* Desk & Lamp */}
          <rect x="208" y="96" width="88" height="8" fill="#7A5E42" />
          <rect x="214" y="104" width="6" height="36" fill="#5A4531" />
          <rect x="284" y="104" width="6" height="36" fill="#5A4531" />
          <circle cx="242" cy="78" r="10" fill="#F4DC9A" opacity="0.85" />
          <rect x="240" y="84" width="4" height="12" fill="#2B59C3" />
        </>
      )}

      {scene === 'kitchen' && (
        <>
          <rect width="320" height="124" fill="#EAE6DF" />
          <rect y="124" width="320" height="56" fill="#CFC8BC" />
          {/* Upper cabinets */}
          <rect x="24" y="18" width="212" height="44" fill="#D8D2C6" stroke="#ABA396" strokeWidth="1.5" />
          <line x1="78" y1="18" x2="78" y2="62" stroke="#ABA396" strokeWidth="1.5" />
          <line x1="130" y1="18" x2="130" y2="62" stroke="#ABA396" strokeWidth="1.5" />
          <line x1="184" y1="18" x2="184" y2="62" stroke="#ABA396" strokeWidth="1.5" />
          {/* Backsplash */}
          <rect x="24" y="62" width="212" height="28" fill="#F7F4EF" />
          {/* Counter & Stove */}
          <rect x="24" y="90" width="212" height="44" fill="#C9C2B6" stroke="#9F988C" strokeWidth="1.5" />
          <rect x="24" y="86" width="212" height="6" fill="#505451" />
          <rect x="116" y="84" width="58" height="4" fill="#2A2D2B" />
          <rect x="120" y="98" width="50" height="28" fill="#323734" rx="2" />
          {/* Range hood */}
          <polygon points="114,56 176,56 164,18 126,18" fill="#8C918E" />
          {/* Fridge */}
          <rect x="248" y="28" width="52" height="106" fill="#BFC4C1" stroke="#858A87" strokeWidth="1.5" rx="3" />
          <line x1="248" y1="68" x2="300" y2="68" stroke="#858A87" strokeWidth="1.5" />
          <rect x="255" y="76" width="3" height="24" fill="#5D625F" rx="1" />
        </>
      )}

      {(scene === 'study' || scene === 'utility') && (
        <>
          <rect width="320" height="122" fill="#E3DFD7" />
          <rect y="122" width="320" height="58" fill="#B8B1A5" />
          {scene === 'study' ? (
            <>
              <rect x="74" y="88" width="172" height="10" fill="#7C6348" />
              <rect x="82" y="98" width="8" height="42" fill="#5A4531" />
              <rect x="230" y="98" width="8" height="42" fill="#5A4531" />
              <rect x="126" y="48" width="68" height="38" rx="3" fill="#2D3230" />
              <rect x="130" y="52" width="60" height="30" fill="#466E9E" />
              <rect x="156" y="86" width="8" height="4" fill="#2D3230" />
              <rect x="220" y="24" width="66" height="50" fill="#B8CEE0" stroke="#7A746B" strokeWidth="2" />
            </>
          ) : (
            <>
              <rect x="46" y="34" width="110" height="88" fill="#CFCAC0" stroke="#9B9488" strokeWidth="2" />
              <line x1="46" y1="56" x2="156" y2="56" stroke="#9B9488" />
              <line x1="46" y1="78" x2="156" y2="78" stroke="#9B9488" />
              <line x1="46" y1="100" x2="156" y2="100" stroke="#9B9488" />
              <rect x="192" y="58" width="72" height="68" rx="4" fill="#F2EFE9" stroke="#9E978B" strokeWidth="2" />
              <circle cx="228" cy="96" r="18" fill="#525B61" stroke="#B7B2A8" strokeWidth="3" />
            </>
          )}
        </>
      )}

      {/* Subtle architectural scanline vignette */}
      <rect width="320" height="180" fill="url(#camVignette)" opacity="0.22" />
      <defs>
        <radialGradient id="camVignette" cx="50%" cy="50%" r="70%">
          <stop offset="55%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#1F2421" stopOpacity="0.85" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function RoomCameraCard({
  label,
  scene,
  enabled,
  motionLabel,
  storageMode,
  onToggle,
  compact = false,
  strip = false,
  onOpenRoom,
}: RoomCameraCardProps) {
  const headingText = /camera$/i.test(label) ? label : `${label} Camera`;

  return (
    <article
      aria-label={headingText}
      className={`flex flex-col rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] overflow-hidden ${
        strip
          ? 'p-1.5 gap-1.5'
          : compact
          ? 'p-2.5 gap-2'
          : 'p-3.5 gap-2.5 h-full'
      }`}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-2 min-w-0">
          {!strip && (
            <div
              className={`flex shrink-0 items-center justify-center rounded-lg border ${
                compact ? 'h-6.5 w-6.5' : 'h-8 w-8'
              } ${
                enabled
                  ? 'bg-cobalt/12 border-cobalt/25 text-cobalt'
                  : 'bg-stone-soft border-stone-border text-taupe'
              }`}
            >
              {enabled ? (
                <Camera className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
              ) : (
                <CameraOff className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
              )}
            </div>
          )}
          <div className="min-w-0">
            {onOpenRoom ? (
              <button
                type="button"
                onClick={onOpenRoom}
                className={`text-left font-bold text-charcoal-ink hover:text-cobalt transition-colors truncate block cursor-pointer ${
                  strip
                    ? 'text-[11px] leading-tight pl-0.5'
                    : compact
                    ? 'text-[12px] leading-tight'
                    : 'text-[15px] leading-tight'
                }`}
              >
                {label}
              </button>
            ) : (
              <h3
                className={`font-bold text-charcoal-ink truncate ${
                  strip
                    ? 'text-[11px] leading-tight pl-0.5'
                    : compact
                    ? 'text-[12px] leading-tight'
                    : 'text-[15px] leading-tight'
                }`}
              >
                {strip ? label : headingText}
              </h3>
            )}
            {!strip && (
              <div className="font-mono text-[9.5px] text-taupe truncate">
                {enabled
                  ? storageMode === 'nvr'
                    ? 'Local NVR · 0 KB cloud'
                    : 'RAM-Only · Zero Recording'
                  : 'Privacy Shutter · OFF'}
              </div>
            )}
          </div>
        </div>

        <ToggleSwitch
          size="sm"
          checked={enabled}
          onChange={onToggle}
          label={`${label} camera power`}
          activeColor="pine"
        />
      </div>

      {/* Camera Viewport */}
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-stone-border ${
          strip
            ? 'aspect-[16/9]'
            : compact
            ? 'aspect-[16/9]'
            : 'aspect-[16/9] min-h-[146px] max-h-[210px] flex-1'
        }`}
      >
        <CameraFeedArt scene={scene} enabled={enabled} />

        {/* Live / Off Status Overlay */}
        <div className={`absolute ${strip ? 'top-1.5 left-1.5' : 'top-2 left-2'} flex items-center gap-1`}>
          {enabled ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full bg-charcoal/80 backdrop-blur-xs font-mono font-semibold text-white ${
                strip ? 'px-1.5 py-0.5 text-[8.5px]' : 'px-2 py-0.5 text-[9.5px]'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-red-alert" />
              Live
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 rounded-full bg-charcoal/90 border border-[#454B47] font-mono font-semibold text-[#DDD7CD] ${
                strip ? 'px-1.5 py-0.5 text-[8.5px]' : 'px-2 py-0.5 text-[9.5px]'
              }`}
            >
              OFF
            </span>
          )}
        </div>

        {enabled && (
          <div
            className={`absolute flex items-center gap-1.5 ${
              strip ? 'bottom-1.5 inset-x-1.5 justify-end' : 'bottom-2 inset-x-2 justify-between'
            }`}
          >
            {!strip && (
              <span className="inline-flex items-center gap-1 rounded-full bg-charcoal/75 backdrop-blur-xs px-2 py-0.5 font-mono text-[9px] text-white/95">
                <HardDrive className="h-2.5 w-2.5" />
                {storageMode === 'nvr' ? 'NVR' : 'RAM'}
              </span>
            )}
            <span
              className={`rounded-full bg-pine/90 font-mono font-semibold text-white ${
                strip ? 'px-1.5 py-0.5 text-[8.5px]' : 'px-2 py-0.5 text-[9px]'
              }`}
            >
              {motionLabel}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
