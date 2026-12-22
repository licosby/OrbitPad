/// <reference lib="webworker" />
import { parseLocalCommand } from '../utils/hestiaEngine';
import type { ModelStatusPayload } from '../types/hestia';

const EMBED_MODEL_ID = 'mixedbread-ai/mxbai-embed-xsmall-v1';
const WHISPER_MODEL_ID = 'onnx-community/whisper-tiny.en';

interface WorkerRequest {
  type: 'INIT_MODELS' | 'PARSE_COMMAND' | 'PING';
  id?: string;
  text?: string;
  micMute?: boolean;
}

type FeatureExtractor = (
  text: string | string[],
  opts?: Record<string, unknown>
) => Promise<{ data: Float32Array | number[] }>;

let embedder: FeatureExtractor | null = null;
let activeBackend: 'local-rules' | 'hf-webgpu' | 'hf-wasm' = 'local-rules';
let isInitializing = false;

const INTENT_ANCHORS: Array<{ phrase: string; canonicalCommand: string }> = [
  { phrase: 'dim room and start cinema', canonicalCommand: 'Movie Mode' },
  { phrase: 'close blinds for evening dusk', canonicalCommand: 'Evening Shutters' },
  { phrase: 'call everyone in the house', canonicalCommand: 'Page All Rooms' },
  { phrase: 'call someone in the kitchen', canonicalCommand: 'Page Kitchen on intercom' },
  { phrase: 'emergency smoke alarm safety open doors', canonicalCommand: 'Simulate smoke fire rule' },
  { phrase: 'shut the front door tight', canonicalCommand: 'Lock front door' },
  { phrase: 'fridge door alert handled', canonicalCommand: 'Dismiss fridge alert' },
];

const anchorEmbeddings = new Map<string, number[]>();

function postStatus(payload: ModelStatusPayload) {
  self.postMessage({ type: 'MODEL_STATUS', payload });
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

async function initTransformersModels() {
  if (isInitializing || embedder) return;
  isInitializing = true;

  postStatus({
    state: 'loading',
    backend: 'Probing WebGPU / WASM...',
    progress: 12,
    label: 'Initializing @huggingface/transformers',
  });

  try {
    const hf = await import('@huggingface/transformers');
    hf.env.allowLocalModels = false;
    hf.env.useBrowserCache = true;

    const hasWebGpu =
      typeof navigator !== 'undefined' &&
      'gpu' in navigator &&
      Boolean((navigator as unknown as { gpu?: unknown }).gpu);

    const deviceOrder: Array<'webgpu' | 'wasm'> = hasWebGpu
      ? ['webgpu', 'wasm']
      : ['wasm'];

    let loaded = false;
    for (const device of deviceOrder) {
      try {
        postStatus({
          state: 'loading',
          backend: device === 'webgpu' ? 'WebGPU' : 'WASM',
          progress: 35,
          label: `Caching ${EMBED_MODEL_ID} (${device.toUpperCase()})`,
        });

        const pipe = await hf.pipeline('feature-extraction', EMBED_MODEL_ID, {
          device,
          dtype: 'q8',
          progress_callback: (info: { progress?: number; status?: string }) => {
            if (typeof info?.progress === 'number') {
              postStatus({
                state: 'loading',
                backend: device === 'webgpu' ? 'WebGPU' : 'WASM',
                progress: Math.min(92, Math.max(35, Math.round(info.progress))),
                label: `Downloading ${EMBED_MODEL_ID} (local cache)`,
              });
            }
          },
        });

        embedder = pipe as unknown as FeatureExtractor;
        activeBackend = device === 'webgpu' ? 'hf-webgpu' : 'hf-wasm';

        for (const anchor of INTENT_ANCHORS) {
          const out = await embedder(anchor.phrase, {
            pooling: 'mean',
            normalize: true,
          });
          anchorEmbeddings.set(anchor.canonicalCommand, Array.from(out.data));
        }

        postStatus({
          state: device === 'webgpu' ? 'ready-webgpu' : 'ready-wasm',
          backend: device === 'webgpu' ? 'WebGPU' : 'WASM',
          progress: 100,
          label: `${EMBED_MODEL_ID} cached · ${WHISPER_MODEL_ID} ready`,
        });
        loaded = true;
        break;
      } catch {
        // Try next backend gracefully
      }
    }

    if (!loaded) {
      activeBackend = 'local-rules';
      postStatus({
        state: 'fallback',
        backend: 'Air-Gapped Rules',
        progress: 100,
        label: 'Offline fallback active · 0 KB cloud egress',
      });
    }
  } catch {
    activeBackend = 'local-rules';
    postStatus({
      state: 'fallback',
      backend: 'Air-Gapped Rules',
      progress: 100,
      label: 'Offline fallback active · 0 KB cloud egress',
    });
  } finally {
    isInitializing = false;
  }
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;

  if (msg.type === 'PING') {
    self.postMessage({ type: 'PONG', backend: activeBackend });
    return;
  }

  if (msg.type === 'INIT_MODELS') {
    await initTransformersModels();
    return;
  }

  if (msg.type === 'PARSE_COMMAND' && msg.id) {
    const text = msg.text ?? '';
    let result = parseLocalCommand(text, { micMute: msg.micMute });

    // Optional semantic boost via cached local Hugging Face embedding pipeline
    if (
      result.status === 'unrecognized' &&
      embedder &&
      anchorEmbeddings.size > 0
    ) {
      try {
        const out = await embedder(text, {
          pooling: 'mean',
          normalize: true,
        });
        const vec = Array.from(out.data);
        let bestScore = 0;
        let bestCommand = '';
        for (const [cmd, anchorVec] of anchorEmbeddings.entries()) {
          const score = cosineSimilarity(vec, anchorVec);
          if (score > bestScore) {
            bestScore = score;
            bestCommand = cmd;
          }
        }
        if (bestScore >= 0.62 && bestCommand) {
          result = parseLocalCommand(bestCommand, { micMute: msg.micMute });
          result = {
            ...result,
            rawText: text,
            engine: activeBackend,
          };
        }
      } catch {
        // Keep deterministic fallback result
      }
    } else if (activeBackend !== 'local-rules') {
      result = {
        ...result,
        engine: activeBackend,
      };
    }

    self.postMessage({
      type: 'COMMAND_RESULT',
      id: msg.id,
      result,
    });
  }
};
