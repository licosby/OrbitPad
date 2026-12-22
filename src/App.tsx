import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityLog } from './components/ActivityLog';
import { DeviceGrid } from './components/DeviceGrid';
import { LocalCommandBar } from './components/LocalCommandBar';
import { MediaRemote } from './components/MediaRemote';
import { PerimeterMonitor } from './components/PerimeterMonitor';
import { PowerChart } from './components/PowerChart';
import { TopNav } from './components/TopNav';
import type {
  ActivityEntry,
  CommandParseResult,
  HomeState,
  IntercomRoom,
  LightingScene,
  MediaDevice,
  MediaProfile,
  MediaSource,
  ModelStatusPayload,
  ParsedAction,
  RoomId,
} from './types/hestia';
import {
  clampShutter,
  clampVolume,
  createInitialActivityLog,
  evaluateClimateRequest,
  formatClockNow,
  getSceneBrightness,
  isDeviceInRoom,
  MEDIA_PLAYLIST,
  parseLocalCommand,
} from './utils/hestiaEngine';

const NODE_STORAGE_KEY = 'orbitpad_node_name';

function loadInitialNodeName(): string {
  try {
    const saved = window.localStorage.getItem(NODE_STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim().slice(0, 24);
  } catch {
    // Ignore storage access restrictions
  }
  return 'Hearth Node';
}

const INITIAL_STATE: HomeState = {
  nodeName: 'Hearth Node',
  selectedRoom: 'All Home',
  micMute: false,
  localOverride: false,
  ispOutage: false,
  shutters: {
    enabled: true,
    position: 60,
    manualLockActive: false,
  },
  climate: {
    targetTemp: 71,
    currentTemp: 71,
    autoComfort: true,
    warningMessage: null,
  },
  fridge: {
    tempF: 37,
    ecoMode: true,
    doorAjar: true,
    controlEnabled: true,
    thermalCutoffActive: true,
    thermalCutoffHoursRemaining: 3.0,
  },
  intercom: {
    target: 'All Rooms',
    lastPageAt: null,
    lastPageMessage: null,
  },
  lighting: {
    enabled: true,
    brightness: 65,
    scene: 'Evening',
  },
  safety: {
    frontDoorLocked: true,
    waterMainOpen: true,
    fireRuleTriggered: false,
  },
  perimeter: {
    view: 'porch',
    armed: true,
    sirenActive: false,
    motionLabel: 'Clear',
  },
  media: {
    activeDevice: 'TV',
    power: true,
    source: 'HDMI 1',
    profile: 'Standard',
    playing: true,
    volume: 68,
    muted: false,
    trackIndex: 0,
  },
  powerRange: 'year',
};

export default function App() {
  const [state, setState] = useState<HomeState>(() => ({
    ...INITIAL_STATE,
    nodeName: loadInitialNodeName(),
  }));
  const [activity, setActivity] = useState<ActivityEntry[]>(() =>
    createInitialActivityLog()
  );
  const [lastCommandResult, setLastCommandResult] =
    useState<CommandParseResult | null>(null);
  const [modelStatus, setModelStatus] = useState<ModelStatusPayload>({
    state: 'standby',
    backend: 'Rules',
    progress: 0,
    label: 'Air-gapped instant rules active',
  });

  const workerRef = useRef<Worker | null>(null);
  const pendingRef = useRef<
    Map<string, (result: CommandParseResult) => void>
  >(new Map());
  const logSeqRef = useRef(0);

  const appendLog = useCallback(
    (
      message: string,
      reason: string,
      severity: ActivityEntry['severity'],
      category: ActivityEntry['category'],
      room: RoomId = state.selectedRoom
    ) => {
      logSeqRef.current += 1;
      const entry: ActivityEntry = {
        id: `log-${Date.now()}-${logSeqRef.current}`,
        timestamp: `Today ${formatClockNow()}`,
        message,
        reason,
        severity,
        category,
        room,
      };
      setActivity((prev) => [entry, ...prev].slice(0, 24));
    },
    [state.selectedRoom]
  );

  // Initialize Hugging Face local AI Web Worker (standby until user clicks Cache)
  useEffect(() => {
    try {
      const worker = new Worker(
        new URL('./workers/aiWorker.ts', import.meta.url),
        { type: 'module' }
      );
      worker.onmessage = (event: MessageEvent) => {
        const data = event.data;
        if (data?.type === 'MODEL_STATUS' && data.payload) {
          setModelStatus(data.payload as ModelStatusPayload);
        } else if (data?.type === 'COMMAND_RESULT' && data.id) {
          const resolver = pendingRef.current.get(data.id);
          if (resolver) {
            pendingRef.current.delete(data.id);
            resolver(data.result as CommandParseResult);
          }
        }
      };
      worker.onerror = () => {
        workerRef.current = null;
      };
      workerRef.current = worker;
      return () => {
        worker.terminate();
        workerRef.current = null;
      };
    } catch {
      workerRef.current = null;
      return undefined;
    }
  }, []);

  const handleLoadModels = useCallback(() => {
    if (!workerRef.current) {
      setModelStatus({
        state: 'fallback',
        backend: 'Local Rules',
        progress: 100,
        label: 'Offline rules engine active',
      });
      return;
    }
    workerRef.current.postMessage({ type: 'INIT_MODELS' });
    appendLog(
      'Local model cache requested',
      'Loading quantized @huggingface/transformers weights into browser cache.',
      'info',
      'ai',
      'All Home'
    );
  }, [appendLog]);

  const handleChangeNodeName = useCallback(
    (name: string) => {
      setState((prev) => ({ ...prev, nodeName: name }));
      try {
        window.localStorage.setItem(NODE_STORAGE_KEY, name);
      } catch {
        // Ignore storage errors
      }
      appendLog(
        `Console renamed to ${name}`,
        'Updated local node identity stored on-device only.',
        'info',
        'network',
        'All Home'
      );
    },
    [appendLog]
  );

  const handleDismissActivity = useCallback((id: string) => {
    setActivity((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, dismissed: true } : item
      )
    );
    if (id === 'act-fridge-ajar') {
      setState((prev) => ({
        ...prev,
        fridge: { ...prev.fridge, doorAjar: false },
      }));
    }
  }, []);

  const handleSetShutters = useCallback(
    (position: number, sourceLabel = 'manual adjustment') => {
      const clamped = clampShutter(position);
      setState((prev) => ({
        ...prev,
        shutters: {
          ...prev.shutters,
          enabled: true,
          position: clamped,
          manualLockActive: true,
        },
      }));
      appendLog(
        `Window shutters set to ${clamped}%`,
        `Override via ${sourceLabel} locked out auto-glare adjustments for today.`,
        'info',
        'shutters',
        'Livingroom'
      );
    },
    [appendLog]
  );

  const handleStepClimate = useCallback(
    (nextTemp: number) => {
      const check = evaluateClimateRequest(nextTemp);
      if (!check.allowed) {
        setState((prev) => ({
          ...prev,
          climate: {
            ...prev.climate,
            warningMessage: check.warning,
          },
        }));
        appendLog(
          `Blocked climate request (${Math.round(nextTemp)}°F)`,
          check.warning ?? 'HCAI hard safety bound enforced.',
          'warning',
          'climate',
          'All Home'
        );
        return;
      }

      setState((prev) => ({
        ...prev,
        climate: {
          ...prev.climate,
          targetTemp: check.clampedTemp,
          warningMessage: null,
        },
      }));
      appendLog(
        `Climate target set to ${check.clampedTemp}°F`,
        'Manual setpoint within HCAI safety bounds (60°F–82°F).',
        'info',
        'climate',
        'All Home'
      );
    },
    [appendLog]
  );

  const handleToggleFridgeDoorAjar = useCallback(() => {
    setState((prev) => {
      const nextAjar = !prev.fridge.doorAjar;
      if (!nextAjar) {
        setActivity((logs) =>
          logs.map((entry) =>
            entry.id === 'act-fridge-ajar'
              ? { ...entry, dismissed: true }
              : entry
          )
        );
      } else {
        setActivity((logs) => {
          const exists = logs.some((e) => e.id === 'act-fridge-ajar');
          if (exists) {
            return logs.map((entry) =>
              entry.id === 'act-fridge-ajar'
                ? {
                    ...entry,
                    dismissed: false,
                    timestamp: `Today ${formatClockNow()}`,
                  }
                : entry
            );
          }
          return [
            {
              id: 'act-fridge-ajar',
              timestamp: `Today ${formatClockNow()}`,
              message: 'Fridge Door Ajar — Needs Attention',
              reason: 'Test sensor triggered on Kitchen fridge door contact.',
              severity: 'warning',
              room: 'Kitchen',
              category: 'kitchen',
              dismissible: true,
              dismissed: false,
            },
            ...logs,
          ];
        });
      }
      return {
        ...prev,
        fridge: { ...prev.fridge, doorAjar: nextAjar },
      };
    });
  }, []);

  const handleTriggerFireRule = useCallback(() => {
    setState((prev) => ({
      ...prev,
      safety: {
        ...prev.safety,
        frontDoorLocked: false,
        fireRuleTriggered: true,
      },
      lighting: {
        ...prev.lighting,
        enabled: true,
        brightness: 100,
      },
    }));
    appendLog(
      'Fail-Open Fire Rule triggered',
      'Smoke test detected: Front Door unlatched automatically and egress lighting set to 100%.',
      'critical',
      'safety',
      'All Home'
    );
  }, [appendLog]);

  const handleResetFireRule = useCallback(() => {
    setState((prev) => ({
      ...prev,
      safety: { ...prev.safety, fireRuleTriggered: false },
    }));
    appendLog(
      'Fire rule cleared',
      'Smoke test reset manually by resident; door lock remains ready to re-engage.',
      'success',
      'safety',
      'All Home'
    );
  }, [appendLog]);

  const handleApplyActions = useCallback(
    (actions: ParsedAction[], rawText: string) => {
      if (actions.length === 0) return;

      setState((prev) => {
        let next = { ...prev };
        for (const action of actions) {
          switch (action.type) {
            case 'SHUTTERS_SET':
              next = {
                ...next,
                shutters: {
                  ...next.shutters,
                  enabled: true,
                  position: clampShutter(action.position),
                  manualLockActive: true,
                },
              };
              break;
            case 'SHUTTERS_ENABLE':
              next = {
                ...next,
                shutters: { ...next.shutters, enabled: action.enabled },
              };
              break;
            case 'CLIMATE_SET':
              next = {
                ...next,
                climate: {
                  ...next.climate,
                  targetTemp: action.temp,
                  warningMessage: null,
                },
              };
              break;
            case 'CLIMATE_AUTO':
              next = {
                ...next,
                climate: { ...next.climate, autoComfort: action.enabled },
              };
              break;
            case 'MEDIA_POWER':
              next = {
                ...next,
                media: { ...next.media, power: action.enabled },
              };
              break;
            case 'MEDIA_DEVICE':
              next = {
                ...next,
                media: { ...next.media, activeDevice: action.device },
              };
              break;
            case 'MEDIA_SOURCE':
              next = {
                ...next,
                media: { ...next.media, source: action.source },
              };
              break;
            case 'MEDIA_PROFILE':
              next = {
                ...next,
                media: { ...next.media, profile: action.profile },
              };
              break;
            case 'MEDIA_PLAYING':
              next = {
                ...next,
                media: { ...next.media, playing: action.playing },
              };
              break;
            case 'MEDIA_VOLUME':
              next = {
                ...next,
                media: {
                  ...next.media,
                  volume: clampVolume(action.volume),
                  muted: false,
                },
              };
              break;
            case 'MEDIA_MUTE':
              next = {
                ...next,
                media: { ...next.media, muted: action.muted },
              };
              break;
            case 'LIGHTING_SCENE':
              next = {
                ...next,
                lighting: {
                  ...next.lighting,
                  enabled: true,
                  scene: action.scene,
                  brightness:
                    action.brightness ?? getSceneBrightness(action.scene),
                },
              };
              break;
            case 'LIGHTING_BRIGHTNESS':
              next = {
                ...next,
                lighting: {
                  ...next.lighting,
                  enabled: true,
                  scene: 'Custom',
                  brightness: action.brightness,
                },
              };
              break;
            case 'LIGHTING_POWER':
              next = {
                ...next,
                lighting: { ...next.lighting, enabled: action.enabled },
              };
              break;
            case 'INTERCOM_PAGE':
              next = {
                ...next,
                intercom: {
                  target: action.target,
                  lastPageAt: formatClockNow(),
                  lastPageMessage: action.note,
                },
              };
              break;
            case 'PERIMETER_ARM':
              next = {
                ...next,
                perimeter: { ...next.perimeter, armed: action.armed },
              };
              break;
            case 'LOCK_FRONT_DOOR':
              next = {
                ...next,
                safety: { ...next.safety, frontDoorLocked: action.locked },
              };
              break;
            case 'WATER_MAIN':
              next = {
                ...next,
                safety: { ...next.safety, waterMainOpen: action.open },
              };
              break;
            case 'FRIDGE_DISMISS_AJAR':
              next = {
                ...next,
                fridge: { ...next.fridge, doorAjar: false },
              };
              break;
            case 'FRIDGE_ECO':
              next = {
                ...next,
                fridge: { ...next.fridge, ecoMode: action.enabled },
              };
              break;
            case 'FIRE_RULE_SIMULATE':
              next = {
                ...next,
                safety: {
                  ...next.safety,
                  frontDoorLocked: false,
                  fireRuleTriggered: true,
                },
                lighting: { ...next.lighting, enabled: true, brightness: 100 },
              };
              break;
            case 'ISP_OUTAGE':
              next = { ...next, ispOutage: action.active };
              break;
          }
        }
        return next;
      });

      if (actions.some((a) => a.type === 'FRIDGE_DISMISS_AJAR')) {
        setActivity((logs) =>
          logs.map((entry) =>
            entry.id === 'act-fridge-ajar'
              ? { ...entry, dismissed: true }
              : entry
          )
        );
      }

      if (actions.some((a) => a.type === 'FIRE_RULE_SIMULATE')) {
        appendLog(
          'Fail-Open Fire Rule triggered via Local AI',
          `Command "${rawText}" unlatched Front Door for safe egress.`,
          'critical',
          'safety',
          'All Home'
        );
      }
    },
    [appendLog]
  );

  const handleSubmitCommand = useCallback(
    (text: string) => {
      const finalize = (result: CommandParseResult) => {
        setLastCommandResult(result);

        if (result.status === 'blocked') {
          if (result.blockedReason?.includes('Climate')) {
            setState((prev) => ({
              ...prev,
              climate: {
                ...prev.climate,
                warningMessage: result.blockedReason,
              },
            }));
          }
          appendLog(
            `Local AI blocked: "${result.rawText}"`,
            result.blockedReason ?? 'Safety guardrail prevented execution.',
            'warning',
            'ai',
            'All Home'
          );
          if (result.actions.length > 0) {
            handleApplyActions(result.actions, result.rawText);
          }
          return;
        }

        if (result.status === 'ok') {
          handleApplyActions(result.actions, result.rawText);
          appendLog(
            `Local AI: ${result.summary}`,
            `Parsed on-device from "${result.rawText}" (${result.engine} · 0 KB cloud).`,
            'success',
            'ai',
            'All Home'
          );
          return;
        }

        appendLog(
          `Command not recognized`,
          `"${result.rawText}" matched no local device capability.`,
          'info',
          'ai',
          'All Home'
        );
      };

      if (workerRef.current) {
        const reqId = `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const timer = window.setTimeout(() => {
          if (pendingRef.current.has(reqId)) {
            pendingRef.current.delete(reqId);
            finalize(parseLocalCommand(text, { micMute: state.micMute }));
          }
        }, 350);

        pendingRef.current.set(reqId, (res) => {
          window.clearTimeout(timer);
          finalize(res);
        });

        workerRef.current.postMessage({
          type: 'PARSE_COMMAND',
          id: reqId,
          text,
          micMute: state.micMute,
        });
      } else {
        finalize(parseLocalCommand(text, { micMute: state.micMute }));
      }
    },
    [appendLog, handleApplyActions, state.micMute]
  );

  const isAll = state.selectedRoom === 'All Home';

  return (
    <div className="min-h-screen w-full bg-putty text-charcoal-ink">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-3.5 py-2.5 sm:px-5 sm:py-3">
        {/* 1. Top Pill Navigation Bar */}
        <TopNav
          selectedRoom={state.selectedRoom}
          onSelectRoom={(room) =>
            setState((prev) => ({ ...prev, selectedRoom: room }))
          }
          nodeName={state.nodeName}
          onChangeNodeName={handleChangeNodeName}
          micMute={state.micMute}
          onToggleMicMute={() => {
            setState((prev) => {
              const next = !prev.micMute;
              appendLog(
                next ? 'Hardware Mic Mute engaged' : 'Hardware Mic Mute released',
                next
                  ? 'Room Intercom PTT and voice command mic disabled locally.'
                  : 'Local-only microphone inputs re-enabled.',
                next ? 'warning' : 'success',
                'intercom',
                'All Home'
              );
              return { ...prev, micMute: next };
            });
          }}
          localOverride={state.localOverride}
          onToggleLocalOverride={() => {
            setState((prev) => {
              const next = !prev.localOverride;
              appendLog(
                next ? 'Local Override switch ON' : 'Local Override switch OFF',
                next
                  ? 'All automated schedules frozen; manual wall controls stay active.'
                  : 'Automated eco and comfort schedules resumed.',
                next ? 'warning' : 'success',
                'safety',
                'All Home'
              );
              return {
                ...prev,
                localOverride: next,
                climate: {
                  ...prev.climate,
                  autoComfort: next ? false : prev.climate.autoComfort,
                },
              };
            });
          }}
          ispOutage={state.ispOutage}
        />

        <main className="flex flex-col gap-3">
          {/* 2. Top Row (2-Column Split: Activity Log + Local Perimeter) */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 items-stretch">
            <ActivityLog
              entries={activity}
              onDismissEntry={handleDismissActivity}
              localOverride={state.localOverride}
            />
            <PerimeterMonitor
              view={state.perimeter.view}
              onChangeView={(view) =>
                setState((prev) => ({
                  ...prev,
                  perimeter: { ...prev.perimeter, view },
                }))
              }
              armed={state.perimeter.armed}
              onToggleArmed={(armed) => {
                setState((prev) => ({
                  ...prev,
                  perimeter: { ...prev.perimeter, armed },
                }));
                appendLog(
                  armed ? 'Exterior perimeter armed' : 'Exterior perimeter disarmed',
                  armed
                    ? 'Local porch sensors watching for motion (RAM-only, zero recording).'
                    : 'Switched to passive local chime.',
                  armed ? 'success' : 'info',
                  'perimeter',
                  'Livingroom'
                );
              }}
              sirenActive={state.perimeter.sirenActive}
              onTriggerSiren={() => {
                setState((prev) => ({
                  ...prev,
                  perimeter: { ...prev.perimeter, sirenActive: true },
                }));
                appendLog(
                  'Local siren activated',
                  'Confirmed via 2-second intentional hold safety gesture.',
                  'critical',
                  'perimeter',
                  'All Home'
                );
              }}
              onStopSiren={() => {
                setState((prev) => ({
                  ...prev,
                  perimeter: { ...prev.perimeter, sirenActive: false },
                }));
                appendLog(
                  'Local siren silenced',
                  'Disarmed manually from wall console.',
                  'info',
                  'perimeter',
                  'All Home'
                );
              }}
              nodeName={state.nodeName}
              nightMode={
                state.lighting.enabled && state.lighting.scene === 'Night'
              }
              highlighted={!isAll && isDeviceInRoom('perimeter', state.selectedRoom)}
              dimmed={!isAll && !isDeviceInRoom('perimeter', state.selectedRoom)}
            />
          </div>

          {/* 3. Middle Row — Universal Remote Device Grid + Room Intercom */}
          <DeviceGrid
            state={state}
            selectedRoom={state.selectedRoom}
            onSetShutters={handleSetShutters}
            onToggleShuttersEnabled={(enabled) => {
              setState((prev) => ({
                ...prev,
                shutters: { ...prev.shutters, enabled },
              }));
              appendLog(
                enabled ? 'Window shutters enabled' : 'Window shutters paused',
                enabled
                  ? 'Motor relay ready for manual or scheduled commands.'
                  : 'Motor relay held in current position.',
                'info',
                'shutters',
                'Livingroom'
              );
            }}
            onStepClimate={handleStepClimate}
            onToggleClimateAuto={(enabled) => {
              setState((prev) => ({
                ...prev,
                climate: { ...prev.climate, autoComfort: enabled },
              }));
              appendLog(
                `Auto-Comfort ${enabled ? 'enabled' : 'disabled'}`,
                enabled
                  ? 'Local thermostat trims within 60°F–82°F eco curve.'
                  : 'Manual setpoint control only.',
                'info',
                'climate',
                'All Home'
              );
            }}
            onToggleFridgeEco={(enabled) => {
              setState((prev) => ({
                ...prev,
                fridge: { ...prev.fridge, ecoMode: enabled },
              }));
              appendLog(
                `Fridge Eco Mode ${enabled ? 'ON' : 'OFF'}`,
                enabled
                  ? 'Compressor cycling tuned for 37°F local efficiency.'
                  : 'Standard cooling cycle selected.',
                'info',
                'kitchen',
                'Kitchen'
              );
            }}
            onToggleFridgeControl={(enabled) => {
              setState((prev) => ({
                ...prev,
                fridge: { ...prev.fridge, controlEnabled: enabled },
              }));
              appendLog(
                `Kitchen appliance relay ${enabled ? 'enabled' : 'locked'}`,
                'Local circuit control updated.',
                'info',
                'kitchen',
                'Kitchen'
              );
            }}
            onToggleFridgeDoorAjar={handleToggleFridgeDoorAjar}
            onResetThermalCutoff={() => {
              setState((prev) => ({
                ...prev,
                fridge: {
                  ...prev.fridge,
                  thermalCutoffHoursRemaining: 3.0,
                },
              }));
              appendLog(
                'Stove 3h thermal cutoff timer reset',
                'Kitchen induction circuit watchdog restored to 3.0h.',
                'info',
                'kitchen',
                'Kitchen'
              );
            }}
            onSelectIntercomTarget={(room: IntercomRoom) =>
              setState((prev) => ({
                ...prev,
                intercom: { ...prev.intercom, target: room },
              }))
            }
            onCompleteIntercomPage={(room: IntercomRoom, durationSec: number) => {
              setState((prev) => ({
                ...prev,
                intercom: {
                  ...prev.intercom,
                  lastPageAt: formatClockNow(),
                },
              }));
              appendLog(
                `Intercom paged ${room} (${durationSec}s)`,
                'Local LAN voice announcement only · zero audio recorded or sent to cloud.',
                'info',
                'intercom',
                room === 'All Rooms' || room === 'Porch' ? 'All Home' : (room as RoomId)
              );
            }}
            onToggleLighting={(enabled) => {
              setState((prev) => ({
                ...prev,
                lighting: { ...prev.lighting, enabled },
              }));
              appendLog(
                enabled ? 'Lighting turned on' : 'Lighting turned off',
                `Scene ${state.lighting.scene} at ${state.lighting.brightness}%.`,
                'info',
                'lighting'
              );
            }}
            onSetLightingBrightness={(brightness) => {
              setState((prev) => ({
                ...prev,
                lighting: {
                  ...prev.lighting,
                  enabled: true,
                  brightness,
                  scene: 'Custom',
                },
              }));
            }}
            onSelectLightingScene={(scene: LightingScene) => {
              const brightness = getSceneBrightness(scene);
              setState((prev) => ({
                ...prev,
                lighting: {
                  ...prev.lighting,
                  enabled: true,
                  scene,
                  brightness,
                },
              }));
              appendLog(
                `Lighting scene: ${scene} (${brightness}%)`,
                'Warm dimmer curve applied locally over LAN bridge.',
                'info',
                'lighting'
              );
            }}
            onToggleFrontDoorLock={(locked) => {
              setState((prev) => ({
                ...prev,
                safety: { ...prev.safety, frontDoorLocked: locked },
              }));
              appendLog(
                locked ? 'Front Door locked' : 'Front Door unlocked',
                'Manual deadbolt actuation confirmed by magnetic latch sensor.',
                locked ? 'success' : 'warning',
                'safety',
                'All Home'
              );
            }}
            onToggleWaterMain={(open) => {
              setState((prev) => ({
                ...prev,
                safety: { ...prev.safety, waterMainOpen: open },
              }));
              appendLog(
                open ? 'Water Main valve opened' : 'Water Main valve shut off',
                open
                  ? 'Normal household supply pressure restored.'
                  : 'Supply isolated locally to prevent leaks.',
                open ? 'info' : 'warning',
                'safety',
                'All Home'
              );
            }}
            onTriggerFireRule={handleTriggerFireRule}
            onResetFireRule={handleResetFireRule}
          />

          {/* 4. Bottom Row (2-Column Split: Power Chart + TV & Soundbar Remote) */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 items-stretch">
            <PowerChart
              range={state.powerRange}
              onChangeRange={(powerRange) =>
                setState((prev) => ({ ...prev, powerRange }))
              }
              ispOutage={state.ispOutage}
              onToggleIspOutage={(active) => {
                setState((prev) => ({ ...prev, ispOutage: active }));
                appendLog(
                  active
                    ? 'ISP outage simulated — 100% local uptime'
                    : 'ISP connection restored',
                  active
                    ? 'WAN unplugged: controls, intercom, and local AI remain fully operational.'
                    : 'Air-gap firewall still blocking all cloud egress (0 KB).',
                  active ? 'warning' : 'success',
                  'network',
                  'All Home'
                );
              }}
            />

            <MediaRemote
              activeDevice={state.media.activeDevice}
              onSelectDevice={(activeDevice: MediaDevice) => {
                setState((prev) => ({
                  ...prev,
                  media: { ...prev.media, activeDevice, power: true },
                }));
                appendLog(
                  `Remote switched to ${activeDevice}`,
                  `IR/LAN bridge routed controls to ${activeDevice}.`,
                  'info',
                  'media',
                  'Livingroom'
                );
              }}
              power={state.media.power}
              onTogglePower={(power) => {
                setState((prev) => ({
                  ...prev,
                  media: { ...prev.media, power },
                }));
                appendLog(
                  power
                    ? `${state.media.activeDevice} powered on`
                    : `${state.media.activeDevice} set to standby`,
                  'Local universal remote command sent.',
                  'info',
                  'media',
                  'Livingroom'
                );
              }}
              source={state.media.source}
              onSelectSource={(source: MediaSource) => {
                setState((prev) => ({
                  ...prev,
                  media: { ...prev.media, source, power: true },
                }));
                appendLog(
                  `Media input set to ${source}`,
                  `Routed ${state.media.activeDevice} input over ${source}.`,
                  'info',
                  'media',
                  'Livingroom'
                );
              }}
              profile={state.media.profile}
              onSelectProfile={(profile: MediaProfile) => {
                setState((prev) => ({
                  ...prev,
                  media: { ...prev.media, profile },
                }));
                appendLog(
                  `Audio profile: ${profile}`,
                  `Soundbar DSP preset switched to ${profile} mode.`,
                  'info',
                  'media',
                  'Livingroom'
                );
              }}
              playing={state.media.playing}
              onTogglePlaying={() =>
                setState((prev) => ({
                  ...prev,
                  media: {
                    ...prev.media,
                    power: true,
                    playing: !prev.media.playing,
                  },
                }))
              }
              onPrevTrack={() =>
                setState((prev) => ({
                  ...prev,
                  media: {
                    ...prev.media,
                    power: true,
                    trackIndex:
                      (prev.media.trackIndex - 1 + MEDIA_PLAYLIST.length) %
                      MEDIA_PLAYLIST.length,
                  },
                }))
              }
              onNextTrack={() =>
                setState((prev) => ({
                  ...prev,
                  media: {
                    ...prev.media,
                    power: true,
                    trackIndex:
                      (prev.media.trackIndex + 1) % MEDIA_PLAYLIST.length,
                  },
                }))
              }
              volume={state.media.volume}
              onSetVolume={(volume) =>
                setState((prev) => ({
                  ...prev,
                  media: { ...prev.media, volume, muted: false },
                }))
              }
              muted={state.media.muted}
              onToggleMuted={() =>
                setState((prev) => ({
                  ...prev,
                  media: { ...prev.media, muted: !prev.media.muted },
                }))
              }
              trackIndex={state.media.trackIndex}
              highlighted={!isAll && isDeviceInRoom('media', state.selectedRoom)}
              dimmed={!isAll && !isDeviceInRoom('media', state.selectedRoom)}
            />
          </div>
        </main>

        {/* 5. Docked Bottom Bar — Hugging Face Local Command Bar */}
        <LocalCommandBar
          onSubmitCommand={handleSubmitCommand}
          lastResult={lastCommandResult}
          micMute={state.micMute}
          modelStatus={modelStatus}
          onLoadModels={handleLoadModels}
        />
      </div>
    </div>
  );
}
