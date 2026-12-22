import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MediaDevice, MediaProfile, MediaSource } from '../types/hestia';
import { formatSeconds, MEDIA_PLAYLIST } from '../utils/hestiaEngine';
import { ToggleSwitch } from './ToggleSwitch';

interface MediaRemoteProps {
  activeDevice: MediaDevice;
  onSelectDevice: (device: MediaDevice) => void;
  power: boolean;
  onTogglePower: (power: boolean) => void;
  source: MediaSource;
  onSelectSource: (source: MediaSource) => void;
  profile: MediaProfile;
  onSelectProfile: (profile: MediaProfile) => void;
  playing: boolean;
  onTogglePlaying: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  volume: number;
  onSetVolume: (volume: number) => void;
  muted: boolean;
  onToggleMuted: () => void;
  trackIndex: number;
  highlighted: boolean;
  dimmed: boolean;
}

export function MediaRemote({
  activeDevice,
  onSelectDevice,
  power,
  onTogglePower,
  source,
  onSelectSource,
  profile,
  onSelectProfile,
  playing,
  onTogglePlaying,
  onPrevTrack,
  onNextTrack,
  volume,
  onSetVolume,
  muted,
  onToggleMuted,
  trackIndex,
  highlighted,
  dimmed,
}: MediaRemoteProps) {
  const track = MEDIA_PLAYLIST[trackIndex % MEDIA_PLAYLIST.length];
  const progressPct = Math.round((track.elapsedSec / track.durationSec) * 100);
  const displayVol = muted || !power ? 0 : volume;
  const volStyle = {
    background: `linear-gradient(to right, #2B59C3 0%, #2B59C3 ${displayVol}%, #DDD7CD ${displayVol}%, #DDD7CD 100%)`,
  };

  return (
    <section
      aria-label="TV and Soundbar Universal Remote"
      className={`flex flex-col justify-between rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-4 h-full transition-all duration-200 ${
        highlighted
          ? 'border-cobalt ring-2 ring-cobalt/20'
          : 'border-stone-border'
      } ${dimmed ? 'opacity-55' : 'opacity-100'}`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div>
          <h2 className="text-[17px] font-bold tracking-tight text-charcoal-ink leading-snug">
            TVs, Surround & Game Consoles
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[12px] font-semibold text-taupe">
            {power ? 'Power On' : 'Standby'}
          </span>
          <ToggleSwitch
            size="sm"
            checked={power}
            onChange={onTogglePower}
            label="Media system power"
            activeColor="pine"
          />
        </div>
      </div>

      {/* Device Switcher + Source Input + Profile */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Active media device or console">
          {([
            'Livingroom TV',
            'Bedroom TV',
            'Surround 5.1',
            'PS5',
            'Xbox',
            'Switch',
          ] as MediaDevice[]).map((dev) => {
            const active = activeDevice === dev;
            return (
              <button
                key={dev}
                type="button"
                onClick={() => onSelectDevice(dev)}
                aria-pressed={active}
                className={`rounded-full px-3 py-1.5 text-[11.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-cobalt text-white shadow-xs'
                    : 'bg-stone-soft text-charcoal-ink hover:bg-[#DFD9CE]'
                }`}
              >
                {dev}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Media source input">
          {(['HDMI 1', 'HDMI 2', 'eARC', 'Optical', 'Local'] as MediaSource[]).map((src) => {
            const active = source === src;
            return (
              <button
                key={src}
                type="button"
                onClick={() => onSelectSource(src)}
                aria-pressed={active}
                className={`rounded-full px-2.5 py-1 font-mono text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-ivory text-taupe border-stone-border hover:text-charcoal-ink'
                }`}
              >
                {src}
              </button>
            );
          })}
        </div>
      </div>

      {/* Local Track Progress Strip */}
      <div className="mt-3 rounded-xl bg-stone-soft/75 border border-stone-border px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[12.5px] font-bold text-charcoal-ink truncate">
              {power ? track.title : `${activeDevice} in Standby`}
            </div>
            <div className="font-mono text-[10.5px] text-taupe truncate">
              {power ? `${track.subtitle} · ${profile} EQ` : 'Press Power or Play to resume local playback'}
            </div>
          </div>

          {/* Quick Sound Profile Selector */}
          <div className="hidden sm:flex items-center gap-1 shrink-0">
            {(['Standard', 'Movie', 'Game', 'Music'] as MediaProfile[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onSelectProfile(p)}
                aria-pressed={profile === p}
                className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                  profile === p
                    ? 'bg-cobalt/15 text-cobalt'
                    : 'text-taupe hover:text-charcoal-ink'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2.5">
          <span className="font-mono text-[10px] text-taupe tabular-nums">
            {formatSeconds(track.elapsedSec)}
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-border">
            <div
              className="h-full rounded-full bg-cobalt transition-all duration-200"
              style={{ width: power ? `${progressPct}%` : '0%' }}
            />
          </div>
          <span className="font-mono text-[10px] text-taupe tabular-nums">
            {formatSeconds(track.durationSec)}
          </span>
        </div>
      </div>

      {/* Transport Controls + Volume Slider + Mute */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevTrack}
            aria-label="Previous track"
            className="flex items-center gap-1 rounded-full bg-stone-soft border border-stone-border px-3 py-1.5 text-[12px] font-semibold text-charcoal-ink hover:bg-[#DFD9CE] transition-colors cursor-pointer whitespace-nowrap"
          >
            <SkipBack className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            onClick={onTogglePlaying}
            aria-label={playing ? 'Pause playback' : 'Start playback'}
            className="flex items-center gap-1.5 rounded-full bg-charcoal px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-charcoal-ink transition-colors cursor-pointer whitespace-nowrap shadow-xs"
          >
            {playing && power ? (
              <Pause className="h-3.5 w-3.5 fill-white" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-white" />
            )}
            <span>{playing && power ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={onNextTrack}
            aria-label="Next track"
            className="flex items-center gap-1 rounded-full bg-stone-soft border border-stone-border px-3 py-1.5 text-[12px] font-semibold text-charcoal-ink hover:bg-[#DFD9CE] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Next</span>
            <SkipForward className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleMuted}
            aria-pressed={muted}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              muted
                ? 'bg-amber-warn/20 border-amber-warn text-[#8A5D0A]'
                : 'bg-stone-soft border-stone-border text-charcoal-ink hover:bg-[#DFD9CE]'
            }`}
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
            <span>{muted ? 'Muted' : 'Mute'}</span>
          </button>
        </div>

        {/* Volume Slider */}
        <div className="flex flex-1 min-w-[140px] items-center gap-2.5 pl-1">
          <Volume2 className="h-4 w-4 text-charcoal-ink shrink-0" aria-hidden="true" />
          <label htmlFor="media-volume-slider" className="sr-only">
            Media volume percentage
          </label>
          <input
            id="media-volume-slider"
            type="range"
            min={0}
            max={100}
            value={displayVol}
            onChange={(e) => onSetVolume(Number(e.target.value))}
            className="orbit-slider"
            style={volStyle}
          />
          <span className="w-9 text-right font-mono text-[11.5px] font-semibold text-charcoal-ink tabular-nums">
            {displayVol}%
          </span>
        </div>
      </div>
    </section>
  );
}
