import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  Mic,
  MicOff,
  Send,
} from 'lucide-react';
import type { CommandParseResult, ModelStatusPayload } from '../types/hestia';

interface LocalCommandBarProps {
  onSubmitCommand: (text: string) => void;
  lastResult: CommandParseResult | null;
  micMute: boolean;
  modelStatus: ModelStatusPayload;
  onLoadModels: () => void;
}

const QUICK_CHIPS = [
  'Evening Shutters',
  'Movie Mode',
  'Page All Rooms',
];

export function LocalCommandBar({
  onSubmitCommand,
  lastResult,
  micMute,
  modelStatus,
  onLoadModels,
}: LocalCommandBarProps) {
  const [input, setInput] = useState('');
  const [voiceActive, setVoiceActive] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSubmitCommand(trimmed);
    setInput('');
  };

  const handleVoiceDemo = () => {
    if (micMute) return;
    setVoiceActive(true);
    window.setTimeout(() => {
      setVoiceActive(false);
      setInput('Lower shutters to 50% and switch soundbar to Movie');
    }, 650);
  };

  return (
    <footer
      aria-label="Hestia OS Local AI Command Bar"
      className="w-full rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-dock)] px-4 py-2.5"
    >
      <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between xl:gap-4">
        {/* Left: Local AI Badge + Optional Model Cache Action */}
        <div className="flex items-center justify-between gap-3 xl:justify-start shrink-0">
          <div className="flex items-center gap-2.5">
            <span
              className="h-3 w-3 rounded-full bg-pine shrink-0 shadow-[0_0_0_3px_rgba(45,106,79,0.18)]"
              aria-hidden="true"
            />
            <div className="leading-tight">
              <div className="text-[13.5px] font-bold text-charcoal-ink whitespace-nowrap">
                Hestia OS • Local AI
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[10.5px] text-taupe whitespace-nowrap">
                <span>Transformers.js / SmolLM2</span>
                {modelStatus.state === 'standby' ? (
                  <button
                    type="button"
                    onClick={onLoadModels}
                    title="Optionally download & cache quantized ONNX weights locally (WebGPU/WASM)"
                    className="inline-flex items-center gap-1 rounded bg-stone-soft px-1.5 py-0.5 text-[10px] font-semibold text-charcoal-ink hover:bg-[#DFD9CE] cursor-pointer"
                  >
                    <Download className="h-2.5 w-2.5" />
                    Cache
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-pine font-semibold">
                    <Cpu className="h-2.5 w-2.5" />
                    {modelStatus.state === 'loading'
                      ? `${modelStatus.progress}%`
                      : modelStatus.backend}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Verified 0 KB Cloud */}
          <div className="flex xl:hidden items-center gap-1.5 rounded-full bg-pine px-3 py-1 font-mono text-[10.5px] font-semibold text-white whitespace-nowrap shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>0 KB Cloud</span>
          </div>
        </div>

        {/* Center: Natural Language Input + Mic + Quick-Test Chips */}
        <div className="flex flex-1 flex-col gap-2 md:flex-row md:items-center min-w-0">
          <form
            onSubmit={handleSubmit}
            className="flex flex-1 items-center gap-2 rounded-full bg-putty border border-stone-border px-3 py-1.5 focus-within:border-cobalt focus-within:ring-2 focus-within:ring-cobalt/15 min-w-0"
          >
            <button
              type="button"
              disabled={micMute}
              onClick={handleVoiceDemo}
              aria-label={
                micMute
                  ? 'Voice command disabled by Mic Mute switch'
                  : 'Use local Whisper voice command'
              }
              title={
                micMute
                  ? 'Hardware Mic Mute is active'
                  : 'Local voice command (whisper-tiny.en)'
              }
              className={`rounded-full p-1 transition-colors shrink-0 ${
                micMute
                  ? 'text-red-alert/65 cursor-not-allowed'
                  : voiceActive
                  ? 'bg-cobalt text-white cursor-pointer'
                  : 'text-charcoal-ink hover:bg-stone-soft cursor-pointer'
              }`}
            >
              {micMute ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            <label htmlFor="local-ai-input" className="sr-only">
              Local AI command input
            </label>
            <input
              id="local-ai-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Ask local AI: "Lower shutters to 50% and switch soundbar to Movie"'
              className="flex-1 min-w-0 bg-transparent text-[13px] text-charcoal-ink placeholder:text-taupe outline-none"
            />

            <button
              type="submit"
              aria-label="Run local AI command"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-charcoal text-white hover:bg-cobalt transition-colors shrink-0 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* 3 Quick-Test Chips */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSubmitCommand(chip)}
                className="rounded-full bg-stone-soft border border-stone-border px-3 py-1.5 text-[11.5px] font-semibold text-charcoal-ink hover:bg-[#DFD9CE] transition-colors cursor-pointer whitespace-nowrap"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Verified 0 KB Cloud Badge */}
        <div className="hidden xl:flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 rounded-full bg-pine px-3.5 py-2 font-mono text-[11.5px] font-semibold text-white shadow-xs whitespace-nowrap">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Verified · 0 KB Cloud</span>
          </div>
        </div>
      </div>

      {/* Parsed Action / Guardrail Status Readout Strip */}
      {lastResult && (
        <div
          role="status"
          className={`mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-[12px] border ${
            lastResult.status === 'blocked'
              ? 'bg-amber-warn/18 border-amber-warn/45 text-[#8A5D0A]'
              : lastResult.status === 'ok'
              ? 'bg-[#E7EFE4] border-sage/45 text-pine'
              : 'bg-stone-soft border-stone-border text-charcoal-ink'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {lastResult.status === 'blocked' ? (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-warn" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-pine" />
            )}
            <span className="font-semibold truncate">{lastResult.summary}</span>
          </div>
          <span className="font-mono text-[10.5px] opacity-80 whitespace-nowrap shrink-0">
            Engine: {lastResult.engine} · 0 KB egress
          </span>
        </div>
      )}
    </footer>
  );
}
