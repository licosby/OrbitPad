# OrbitPad | Hestia OS

**An air-gapped, local-first smart home wall console and modernized "80s universal remote" with an old-school room-to-room intercom, Human-Centered AI (HCAI) guardrails, and in-browser AI via Hugging Face `Transformers.js`.**

> **Live Demo:** `[Add your GitHub Pages / Netlify / Hugging Face Static Space URL here]`  
> **Zero Cloud Telemetry:** All device controls, intercom audio, and AI command parsing run 100% client-side (`0.00 KB` outbound WAN traffic).

---

## Overview

Modern smart homes suffer from app fragmentation, cloud latency, and silent remote updates. **OrbitPad | Hestia OS** replaces multiple vendor apps and physical remotes with a single, architectural wall-mounted console designed around **calibrated trust** and **local-only sovereignty**:

- **Zero-Cloud Architecture:** Runs entirely in the browser with no external backend API calls. Includes an interactive **`Simulate ISP Outage`** mode proving 100% local uptime when internet connectivity drops.
- **80s Universal Remote, Modernized:** Unified control over window shutters, climate/HVAC, fridge & kitchen safety, lighting, door locks, water main, and TV/Soundbar media transport from one screen.
- **Old-School Room Intercom:** Tactile Push-to-Talk (`Hold to Talk`) room-to-room paging (`All Rooms`, `Kitchen`, `Bedroom`, `Library`, `Porch`) with local-only audio routing and a hardware-simulated `Mic Mute` cutoff.
- **In-Browser Hugging Face AI:** Uses `@huggingface/transformers` inside a dedicated **Web Worker** (WebGPU with WebAssembly fallback) to parse natural-language commands and voice transcriptions locally without freezing the UI.

---

## HCAI "No-Crazy-House" Guardrails

OrbitPad enforces strict human-in-the-loop safety bounds so automation never surprises or traps occupants:

- **Hard Climate Bounds (`60°F–82°F`):** Commands or inputs outside safe thermal limits are automatically blocked and explained in **Warning Amber** (`#D99B26`).
- **XAI Explainability Feed (`Activity`):** Every automated or manual action is logged in plain English with timestamps (e.g., *"Livingroom shutters tilted 60%: afternoon sun glare detected"*).
- **Manual Override Priority:** Human adjustments immediately pause conflicting automations for the rest of the day, alongside a top-bar `Local Override` switch.
- **Fail-Open Fire Rule & Safe Triggers:** Simulated smoke events automatically unlatch door locks; the exterior siren requires a **2-second Hold-to-Confirm** press to prevent accidental activation.
- **RAM-Only Perimeter Feed:** Live porch monitoring operates strictly in volatile memory with zero cloud recording.

---

## Hugging Face Local AI Integration

OrbitPad uses **`@huggingface/transformers` (Transformers.js)** to bring edge-style AI inference directly into the browser:

- **Dedicated Web Worker (`workers/aiWorker`):** Offloads ONNX Runtime execution from the main UI thread so touchscreen sliders, toggles, and intercom controls remain responsive.
- **WebGPU & WASM Backends:** Uses `{ device: "webgpu" }` for hardware-accelerated inference on supported browsers with automatic **WebAssembly (WASM)** fallback.
- **Models & Edge Alignment:**
  - `mixedbread-ai/mxbai-embed-xsmall-v1` — Lightweight local embedding/intent routing for multi-device commands (e.g., *"Lower shutters to 50% and switch soundbar to Movie"*).
  - `onnx-community/whisper-tiny.en` — Local automatic speech recognition for voice commands.
  - Inspired by compact edge architectures like Hugging Face's **SmolLM2** family for low-resource, zero-cloud smart-home command processing.
- **Deterministic Fallback:** Includes an instant local intent-parser fallback so commands execute immediately on first visit while model weights cache in the browser.

---

## Visual System & Hardware Concept

*(Add your screenshots from the Studio panel or live app here, e.g.:)*
- `docs/orbitpad_hardware_lineup_v4.png` — **OrbitPad Studio** (Brushed Aluminum) & **OrbitPad Hearth** (Warm Walnut) flush wall-mount hardware trims.
- `docs/orbitpad_ui_control_map_v1.png` — Full console layout featuring the Warm Putty (`#F2EFE9`) canvas, Crisp Ivory (`#FAF9F6`) elevated cards, Warm Charcoal (`#232624`) header/toggles, Orbit Cobalt (`#2B59C3`) controls, Deep Pine (`#2D6A4F`) air-gap badges, and attention-only Warning Amber (`#D99B26`) / Alert Red (`#D6453A`) states.

---

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS
- **In-Browser AI:** Hugging Face `@huggingface/transformers` (ONNX Runtime, WebGPU / WASM, Web Workers)
- **Hosting:** Static build compatible with **GitHub Pages**, **Netlify**, **Vercel**, or **Hugging Face Static Spaces**

---

## Local Development

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Build static bundle for production
npm run build

---
