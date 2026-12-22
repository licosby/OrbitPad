import { CameraOff, ShieldCheck } from 'lucide-react';
import type { CameraRoomId, DoorbellStorageMode } from '../types/hestia';
import {
  countActiveCameras,
  type SystemCameraEntry,
} from '../utils/hestiaEngine';
import { RoomCameraCard } from './RoomCameraCard';

interface SystemCameraWallProps {
  cameras: SystemCameraEntry[];
  storageMode: DoorbellStorageMode;
  onTogglePorchCamera: (enabled: boolean) => void;
  onToggleRoomCamera: (roomId: CameraRoomId, enabled: boolean) => void;
  onToggleCustomCamera: (customRoomId: string, enabled: boolean) => void;
  onSetAllCameras: (enabled: boolean) => void;
  onOpenRoom: (cam: SystemCameraEntry) => void;
}

export function SystemCameraWall({
  cameras,
  storageMode,
  onTogglePorchCamera,
  onToggleRoomCamera,
  onToggleCustomCamera,
  onSetAllCameras,
  onOpenRoom,
}: SystemCameraWallProps) {
  const { active, total } = countActiveCameras(cameras);

  const useSingleRowStrip = cameras.length <= 7;

  return (
    <section
      aria-label="System Security Cameras"
      className="rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] px-3.5 py-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h2 className="text-[16px] font-bold tracking-tight text-charcoal-ink leading-tight whitespace-nowrap">
            All Security Cameras
          </h2>
          <span className="rounded-full bg-sage/20 border border-sage/35 px-2.5 py-0.5 font-mono text-xs font-bold text-pine tabular-nums whitespace-nowrap">
            {active}/{total} Active
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-soft border border-stone-border px-2.5 py-0.5 font-mono text-xs font-semibold text-charcoal-ink whitespace-nowrap">
            <CameraOff className="h-3.5 w-3.5 text-pine" aria-hidden="true" />
            No Bath Cams
          </span>
          <span className="hidden lg:inline text-xs text-taupe truncate">
            Toggle on/off here or inside each room
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline-flex items-center gap-1 font-mono text-xs text-pine pr-1">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            0 KB Cloud
          </span>
          <button
            type="button"
            onClick={() => onSetAllCameras(true)}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-stone-soft hover:bg-[#DFD9CE] border border-stone-border px-3.5 py-2 text-xs font-semibold text-charcoal-ink transition-colors cursor-pointer whitespace-nowrap"
          >
            All On
          </button>
          <button
            type="button"
            onClick={() => onSetAllCameras(false)}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-charcoal hover:bg-[#343936] px-3.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            All Off
          </button>
        </div>
      </div>

      <div
        className={`grid gap-2 ${
          useSingleRowStrip
            ? 'grid-cols-2 sm:grid-cols-4 xl:grid-cols-7'
            : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
        }`}
      >
        {cameras.map((cam) => (
          <RoomCameraCard
            key={cam.key}
            compact
            strip={useSingleRowStrip}
            label={cam.label}
            scene={cam.scene}
            enabled={cam.enabled}
            motionLabel={cam.motionLabel}
            storageMode={storageMode}
            onToggle={(nextEnabled) => {
              if (cam.kind === 'porch') {
                onTogglePorchCamera(nextEnabled);
              } else if (cam.kind === 'builtin' && cam.roomId) {
                onToggleRoomCamera(cam.roomId, nextEnabled);
              } else if (cam.kind === 'custom' && cam.customRoomId) {
                onToggleCustomCamera(cam.customRoomId, nextEnabled);
              }
            }}
            onOpenRoom={cam.kind === 'porch' ? undefined : () => onOpenRoom(cam)}
          />
        ))}
      </div>
    </section>
  );
}
