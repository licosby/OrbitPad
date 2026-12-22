import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Radio } from 'lucide-react';
import { INTERCOM_ROOMS } from '../utils/hestiaEngine';
import type { IntercomRoom } from '../types/hestia';

interface RoomIntercomProps {
  target: IntercomRoom;
  targets?: IntercomRoom[];
  onSelectTarget: (room: IntercomRoom) => void;
  micMute: boolean;
  lastPageAt: string | null;
  onCompletePage: (target: IntercomRoom, durationSec: number) => void;
  highlighted: boolean;
  dimmed: boolean;
}

function playLocalChime(frequency = 660) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.25, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 260);
  } catch {
    // Ignore audio context restrictions in headless environments
  }
}

export function RoomIntercom({
  target,
  targets = INTERCOM_ROOMS,
  onSelectTarget,
  micMute,
  lastPageAt,
  onCompletePage,
  highlighted,
  dimmed,
}: RoomIntercomProps) {
  const [talking, setTalking] = useState(false);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (micMute && talking) {
      setTalking(false);
    }
  }, [micMute, talking]);

  const startTalk = () => {
    if (micMute || talking) return;
    setTalking(true);
    startTimeRef.current = performance.now();
    playLocalChime(587);
  };

  const stopTalk = () => {
    if (!talking) return;
    setTalking(false);
    const elapsed = Math.max(0.4, (performance.now() - startTimeRef.current) / 1000);
    playLocalChime(440);
    onCompletePage(target, Math.round(elapsed * 10) / 10);
  };

  const waveHeights = [
    0.35, 0.72, 0.5, 0.95, 0.65, 1.0, 0.55, 0.85, 0.42, 0.78, 0.6, 0.9, 0.4, 0.68,
  ];

  return (
    <article
      aria-label="Room Intercom"
      className={`flex flex-col justify-between rounded-2xl bg-ivory border shadow-[var(--shadow-card)] p-4.5 transition-all duration-200 ${
        highlighted
          ? 'border-cobalt ring-2 ring-cobalt/20'
          : 'border-stone-border'
      } ${dimmed ? 'opacity-55' : 'opacity-100'}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-bold tracking-tight text-charcoal-ink leading-tight">
              Room Intercom
            </h3>
            <p className="text-[11.5px] text-taupe mt-0.5">
              Old-School Wall-to-Wall Intercom
            </p>
          </div>
          {talking && (
            <span className="inline-flex items-center gap-1 rounded-full bg-cobalt/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-cobalt whitespace-nowrap">
              <Radio className="h-3 w-3" />
              TX LIVE
            </span>
          )}
        </div>

        {/* Speaker Grille + Room Selector Pills */}
        <div className="mt-3.5 flex items-center gap-3">
          {/* Tactile perforated intercom grille */}
          <div
            aria-hidden="true"
            className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              talking
                ? 'bg-[#E8EEF9] border-cobalt/50'
                : 'bg-stone-soft border-stone-border'
            } shadow-[inset_0_2px_4px_rgba(31,36,33,0.12)]`}
          >
            {talking ? (
              <div className="flex h-8 items-center gap-[2px]">
                {waveHeights.slice(0, 8).map((h, i) => (
                  <span
                    key={i}
                    className="intercom-wave-bar w-[3px] rounded-full bg-cobalt"
                    style={{
                      height: `${Math.round(h * 28)}px`,
                      animationDelay: `${i * 0.06}s`,
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5">
                {Array.from({ length: 25 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-[3.5px] w-[3.5px] rounded-full bg-[#8D867B]/70"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Room Targets */}
          <div className="flex flex-wrap gap-1.5 min-w-0">
            {targets.map((room) => {
              const active = target === room;
              return (
                <button
                  key={room}
                  type="button"
                  onClick={() => onSelectTarget(room)}
                  aria-pressed={active}
                  disabled={micMute}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    active
                      ? 'bg-cobalt text-white shadow-xs'
                      : 'bg-stone-soft text-charcoal-ink hover:bg-[#E0DAD0]'
                  }`}
                >
                  {room}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer PTT + Local Audio Only */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={micMute}
          onPointerDown={startTalk}
          onPointerUp={stopTalk}
          onPointerLeave={stopTalk}
          onPointerCancel={stopTalk}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              startTalk();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') stopTalk();
          }}
          aria-label={`Hold to talk intercom to ${target}`}
          className={`flex flex-1 min-w-[148px] items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[12.5px] font-bold transition-all select-none touch-none ${
            micMute
              ? 'bg-[#DDD7CD] text-taupe cursor-not-allowed'
              : talking
              ? 'bg-cobalt-dark text-white scale-[0.98] shadow-[inset_0_2px_4px_rgba(0,0,0,0.25)] cursor-pointer'
              : 'bg-cobalt text-white hover:bg-cobalt-dark shadow-[0_2px_8px_rgba(43,89,195,0.3)] cursor-pointer'
          }`}
        >
          {micMute ? (
            <>
              <MicOff className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">Mic Muted</span>
            </>
          ) : (
            <>
              <Mic className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">
                {talking ? `Paging ${target}...` : 'Hold to Talk (PTT)'}
              </span>
            </>
          )}
        </button>

        <span
          className="rounded-full bg-stone-soft border border-stone-border px-2.5 py-1.5 font-mono text-[10px] font-medium text-charcoal-ink whitespace-nowrap"
          title={lastPageAt ? `Last paged at ${lastPageAt}` : 'No external audio servers'}
        >
          Local Audio Only
        </span>
      </div>
    </article>
  );
}
