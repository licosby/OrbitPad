import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck, WifiOff } from 'lucide-react';
import { AllRoomsStrip } from './components/AllRoomsStrip';
const AddRoomModal = lazy(() =>
  import('./components/AddRoomModal').then((m) => ({ default: m.AddRoomModal }))
);
const AuditLogModal = lazy(() =>
  import('./components/AuditLogModal').then((m) => ({ default: m.AuditLogModal }))
);
import { CustomRoomPanel } from './components/CustomRoomPanel';
import { DeviceGrid } from './components/DeviceGrid';
import { LocalCommandBar } from './components/LocalCommandBar';
import { MediaRemote } from './components/MediaRemote';
import { PerimeterMonitor } from './components/PerimeterMonitor';
import { PowerChart } from './components/PowerChart';
import { RoomCameraCard } from './components/RoomCameraCard';
import { RoomExtras } from './components/RoomExtras';
import { RoomHeader } from './components/RoomHeader';
import { SystemCameraWall } from './components/SystemCameraWall';
import { SystemsHub } from './components/SystemsHub';
import { TopNav } from './components/TopNav';
import { TrustFooter } from './components/TrustFooter';
import type {
  ActivityEntry,
  BathroomUnitState,
  BedroomUnitState,
  CameraRoomId,
  CommandParseResult,
  CustomRoom,
  CustomRoomType,
  DoorbellStorageMode,
  FireplaceLevel,
  HomeState,
  HueGoveeState,
  IntercomRoom,
  LightingScene,
  MediaDevice,
  MediaProfile,
  MediaSource,
  ModelStatusPayload,
  ParsedAction,
  RoomId,
  SpecificRoomId,
  StoveBurnerLevel,
  SystemsTabId,
} from './types/hestia';
import {
  buildAllIntercomTargets,
  buildSystemCameras,
  clampShutter,
  clampVolume,
  createCustomRoom,
  createDefaultBedroomState,
  createInitialActivityLog,
  createInitialAppliances,
  createInitialBathroomCleaningLog,
  createInitialOutlets,
  createInitialPipeBranches,
  createInitialRoomCameras,
  createInitialSmallAppliances,
  createInitialStoveBurners,
  evaluateClimateRequest,
  evaluatePoolTempRequest,
  filterActivityForRoom,
  formatClockNow,
  getSceneBrightness,
  isCameraAllowedForRoom,
  isDeviceInRoom,
  MEDIA_PLAYLIST,
  parseLocalCommand,
  ROOM_METADATA,
} from './utils/hestiaEngine';

const CUSTOM_ROOMS_STORAGE_KEY = 'orbitpad_custom_rooms_v1';

function loadInitialCustomRooms(): CustomRoom[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_ROOMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomRoom[]) : [];
  } catch {
    return [];
  }
}

const INITIAL_STATE: HomeState = {
  selectedRoom: 'All Home',
  activeCustomRoomId: null,
  customRooms: [],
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
  fireplace: {
    enabled: false,
    level: 'Off',
    surfaceTempF: 74,
    autoOffMinutes: 90,
    childLock: false,
  },
  fridge: {
    tempF: 37,
    ecoMode: true,
    doorAjar: true,
    controlEnabled: true,
    thermalCutoffActive: true,
    thermalCutoffHoursRemaining: 3.0,
  },
  stoveBurners: createInitialStoveBurners(),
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
  lightingBridges: {
    hueBridgeConnected: true,
    hueEnabled: true,
    hueZonesActive: 5,
    goveeLanConnected: true,
    goveeEnabled: true,
    goveeZonesActive: 3,
    colorPreset: 'Warm 2700K',
    accentHex: '#F4C97A',
    syncAllRooms: true,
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
    cameraEnabled: true,
    storageMode: 'nvr',
    nvrServerHost: '192.168.1.40',
    nvrFreeTb: 2.4,
    nvrTotalTb: 4.0,
    lastChimeAt: null,
  },
  media: {
    activeDevice: 'Surround 5.1',
    power: true,
    source: 'eARC',
    profile: 'Movie',
    playing: true,
    volume: 68,
    muted: false,
    trackIndex: 0,
  },
  outlets: createInitialOutlets(),
  appliances: createInitialAppliances(),
  pool: {
    heaterOn: true,
    pumpOn: true,
    spaJetsOn: false,
    coverLocked: true,
    currentTempF: 84,
    targetTempF: 86,
    warningMessage: null,
    lightOn: true,
    lightColor: '#2B59C3',
    chlorinePpm: 2.2,
    phLevel: 7.4,
  },
  water: {
    pressurePsi: 58,
    flowGpm: 0.4,
    leakDetected: false,
    autoShutoffArmed: true,
    branches: createInitialPipeBranches(),
  },
  systemsTab: 'outlets',
  powerRange: 'year',
  roomLighting: {
    Livingroom: { enabled: true, brightness: 65, scene: 'Evening' },
    Bedroom: { enabled: true, brightness: 28, scene: 'Night' },
    'Bedroom 2': { enabled: false, brightness: 45, scene: 'Evening' },
    'Bedroom 3': { enabled: true, brightness: 60, scene: 'Evening' },
    Library: { enabled: true, brightness: 82, scene: 'Custom' },
    Bathroom: { enabled: false, brightness: 70, scene: 'Evening' },
    Kitchen: { enabled: true, brightness: 95, scene: 'Cooking' },
  },
  roomCameras: createInitialRoomCameras(),
  roomExtras: {
    bedroom: {
      wakeAlarmEnabled: true,
      wakeAlarmTime: '6:45',
      blackoutMode: true,
      whiteNoise: false,
      ceilingFan: false,
      humidityPct: 48,
      pm25: 4,
      co2Ppm: 580,
      vocIndex: 68,
      airPurifierOn: true,
      closet: {
        moisturePct: 46,
        dehumidifierOn: false,
        doorClosed: true,
      },
    },
    extraBedrooms: {
      'Bedroom 2': createDefaultBedroomState({
        humidityPct: 46,
        pm25: 5,
        co2Ppm: 510,
        vocIndex: 58,
        closet: { moisturePct: 48, dehumidifierOn: false, doorClosed: true },
      }),
      'Bedroom 3': createDefaultBedroomState({
        humidityPct: 51,
        pm25: 6,
        co2Ppm: 620,
        vocIndex: 72,
        whiteNoise: true,
        closet: { moisturePct: 53, dehumidifierOn: false, doorClosed: true },
      }),
    },
    library: {
      deskLampEnabled: true,
      deskLampLevel: 85,
      focusMode: true,
      doNotDisturb: true,
      humidityPct: 44,
    },
    bathroom: {
      mirrorDefogger: false,
      towelWarmer: true,
      exhaustFan: false,
      humidityPct: 52,
      pressureHpa: 1013,
      dewPointF: 54,
      toiletSensor: {
        bacteriaCfu: 18,
        uvSanitizing: false,
        lastSanitizedLabel: '6h ago',
        lidClosed: true,
      },
      cleaningLog: createInitialBathroomCleaningLog(),
    },
    kitchen: {
      rangeHoodLevel: 'Low',
      dishwasherRunning: false,
      underCabinetLight: true,
      smallAppliances: createInitialSmallAppliances(),
    },
  },
};

export default function App() {
  const [state, setState] = useState<HomeState>(() => ({
    ...INITIAL_STATE,
    customRooms: loadInitialCustomRooms(),
  }));
  const [addRoomOpen, setAddRoomOpen] = useState(false);
  const [auditLogOpen, setAuditLogOpen] = useState(false);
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

  // Defer Hugging Face local AI Web Worker initialization so first paint stays fast
  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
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
      return worker;
    } catch {
      workerRef.current = null;
      return null;
    }
  }, []);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let timerId: number | null = null;
    let idleId: number | null = null;

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(
        () => {
          ensureWorker();
        },
        { timeout: 2500 }
      );
    } else {
      timerId = window.setTimeout(() => {
        ensureWorker();
      }, 1500);
    }

    return () => {
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, [ensureWorker]);

  const handleLoadModels = useCallback(() => {
    const worker = ensureWorker();
    if (!worker) {
      setModelStatus({
        state: 'fallback',
        backend: 'Local Rules',
        progress: 100,
        label: 'Offline rules engine active',
      });
      return;
    }
    worker.postMessage({ type: 'INIT_MODELS' });
    appendLog(
      'Local model cache requested',
      'Caching local command engine on-device for offline use.',
      'info',
      'ai',
      'All Home'
    );
  }, [appendLog, ensureWorker]);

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
    (position: number, sourceLabel = 'manual adjustment', commitLog = true) => {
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
      if (commitLog) {
        appendLog(
          `Window shutters set to ${clamped}%`,
          `Override via ${sourceLabel} locked out auto-glare adjustments for today.`,
          'info',
          'shutters',
          'Livingroom'
        );
      }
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

  const handleSetFireplaceLevel = useCallback(
    (level: FireplaceLevel) => {
      const enabled = level !== 'Off';
      const surfaceTempF =
        level === 'High' ? 142 : level === 'Med' ? 118 : level === 'Low' ? 96 : 74;
      setState((prev) => ({
        ...prev,
        fireplace: { ...prev.fireplace, enabled, level, surfaceTempF },
      }));
      appendLog(
        enabled ? `Fireplace set to ${level}` : 'Fireplace turned off',
        enabled
          ? `Glass monitor tracking ${surfaceTempF}°F with ${INITIAL_STATE.fireplace.autoOffMinutes}m auto-off timer.`
          : 'Main valve closed; pilot standing ready.',
        'info',
        'fireplace',
        'Livingroom'
      );
    },
    [appendLog]
  );

  const handleCycleBurner = useCallback(
    (id: string, nextLevel: StoveBurnerLevel) => {
      const tempMap: Record<StoveBurnerLevel, number> = {
        Off: 78,
        Simmer: 185,
        Med: 295,
        High: 410,
      };
      setState((prev) => ({
        ...prev,
        stoveBurners: prev.stoveBurners.map((b) =>
          b.id === id ? { ...b, level: nextLevel, tempF: tempMap[nextLevel] } : b
        ),
      }));
      appendLog(
        `Stove burner ${id.toUpperCase()} set to ${nextLevel}`,
        `Surface sensor updated to ${tempMap[nextLevel]}°F under 3h thermal guard.`,
        nextLevel === 'High' ? 'warning' : 'info',
        'kitchen',
        'Kitchen'
      );
    },
    [appendLog]
  );

  const handleStoveAllOff = useCallback(() => {
    setState((prev) => ({
      ...prev,
      stoveBurners: prev.stoveBurners.map((b) => ({
        ...b,
        level: 'Off',
        tempF: 78,
      })),
    }));
    appendLog(
      'All stove burners shut off',
      'Local relay disengaged all cooktop zones immediately.',
      'success',
      'kitchen',
      'Kitchen'
    );
  }, [appendLog]);

  const handleStepPoolTemp = useCallback(
    (nextTemp: number) => {
      const check = evaluatePoolTempRequest(nextTemp);
      if (!check.allowed) {
        setState((prev) => ({
          ...prev,
          pool: { ...prev.pool, warningMessage: check.warning },
        }));
        appendLog(
          `Blocked pool heater request (${Math.round(nextTemp)}°F)`,
          check.warning ?? 'Pool safety limit enforced.',
          'warning',
          'pool',
          'All Home'
        );
        return;
      }
      setState((prev) => ({
        ...prev,
        pool: {
          ...prev.pool,
          targetTempF: check.clampedTemp,
          warningMessage: null,
        },
      }));
      appendLog(
        `Heated pool target set to ${check.clampedTemp}°F`,
        'Bounded between 76°F–104°F on local pool controller.',
        'info',
        'pool',
        'All Home'
      );
    },
    [appendLog]
  );

  const handleSimulatePipeClog = useCallback(() => {
    setState((prev) => ({
      ...prev,
      water: {
        ...prev.water,
        pressurePsi: 49,
        flowGpm: 1.9,
        branches: prev.water.branches.map((b) =>
          b.id === 'pipe-kitchen'
            ? {
                ...b,
                flowPct: 38,
                risk: 'Risk',
                note: 'Sharp pressure drop & slow drain detected — possible clog',
              }
            : b
        ),
      },
    }));
    appendLog(
      'Pipe Clog Risk detected: Kitchen Drain',
      'Acoustic drain sensor recorded 38% flow rate & 49 PSI drop. Inspect trap before running dishwasher.',
      'warning',
      'water',
      'Kitchen'
    );
  }, [appendLog]);

  const handleClearPipeDiagnostics = useCallback(() => {
    setState((prev) => ({
      ...prev,
      water: {
        ...prev.water,
        pressurePsi: 58,
        flowGpm: 0.4,
        branches: createInitialPipeBranches(),
      },
    }));
    appendLog(
      'Pipe diagnostics cleared',
      'Water main pressure restored to 58 PSI nominal.',
      'success',
      'water',
      'Bathroom'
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
            case 'FIREPLACE_SET': {
              const lvl = action.level ?? (action.enabled ? 'Med' : 'Off');
              next = {
                ...next,
                fireplace: {
                  ...next.fireplace,
                  enabled: action.enabled,
                  level: lvl,
                  surfaceTempF:
                    lvl === 'High' ? 142 : lvl === 'Med' ? 118 : lvl === 'Low' ? 96 : 74,
                },
              };
              break;
            }
            case 'POOL_TEMP':
              next = {
                ...next,
                pool: {
                  ...next.pool,
                  heaterOn: true,
                  targetTempF: action.temp,
                  warningMessage: null,
                },
              };
              break;
            case 'POOL_HEATER':
              next = {
                ...next,
                pool: { ...next.pool, heaterOn: action.enabled },
              };
              break;
            case 'POOL_JETS':
              next = {
                ...next,
                pool: { ...next.pool, spaJetsOn: action.enabled },
              };
              break;
            case 'BRIDGE_COLOR':
              next = {
                ...next,
                lightingBridges: {
                  ...next.lightingBridges,
                  hueEnabled: true,
                  goveeEnabled: true,
                  colorPreset: action.preset,
                  accentHex: action.hex,
                },
              };
              break;
            case 'BRIDGE_POWER':
              next = {
                ...next,
                lightingBridges: {
                  ...next.lightingBridges,
                  hueEnabled:
                    action.brand === 'hue' || action.brand === 'both'
                      ? action.enabled
                      : next.lightingBridges.hueEnabled,
                  goveeEnabled:
                    action.brand === 'govee' || action.brand === 'both'
                      ? action.enabled
                      : next.lightingBridges.goveeEnabled,
                },
              };
              break;
            case 'OUTLET_ALL_NONESSENTIAL':
              next = {
                ...next,
                outlets: next.outlets.map((o) =>
                  o.essential ? o : { ...o, on: action.on, watts: action.on ? o.watts : 0 }
                ),
              };
              break;
            case 'STOVE_ALL_OFF':
              next = {
                ...next,
                stoveBurners: next.stoveBurners.map((b) => ({
                  ...b,
                  level: 'Off',
                  tempF: 78,
                })),
              };
              break;
            case 'DOORBELL_STORAGE':
              next = {
                ...next,
                perimeter: { ...next.perimeter, storageMode: action.mode },
              };
              break;
            case 'WATER_DIAGNOSTIC_CHECK':
              next = { ...next, systemsTab: 'water' };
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

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOM_ROOMS_STORAGE_KEY,
        JSON.stringify(state.customRooms)
      );
    } catch {
      // Ignore storage access restrictions
    }
  }, [state.customRooms]);

  const activeCustomRoom = state.activeCustomRoomId
    ? state.customRooms.find((r) => r.id === state.activeCustomRoomId) ?? null
    : null;
  const isAll = !activeCustomRoom && state.selectedRoom === 'All Home';
  const intercomTargets = buildAllIntercomTargets(state.customRooms);

  const handleAddCustomRoom = useCallback(
    (name: string, type: CustomRoomType) => {
      setState((prev) => {
        const created = createCustomRoom(
          name,
          type,
          prev.customRooms.map((r) => r.id)
        );
        if (!created) return prev;
        appendLog(
          `Added room: ${created.name}`,
          `Configured local ${type} profile on console panel.`,
          'success',
          'network',
          'All Home'
        );
        return {
          ...prev,
          customRooms: [...prev.customRooms, created],
          activeCustomRoomId: created.id,
        };
      });
    },
    [appendLog]
  );

  const handleDeleteCustomRoom = useCallback(
    (id: string) => {
      setState((prev) => {
        const removed = prev.customRooms.find((r) => r.id === id);
        if (removed) {
          appendLog(
            `Removed room: ${removed.name}`,
            'Deleted custom room profile from local console storage.',
            'info',
            'network',
            'All Home'
          );
        }
        return {
          ...prev,
          customRooms: prev.customRooms.filter((r) => r.id !== id),
          activeCustomRoomId:
            prev.activeCustomRoomId === id ? null : prev.activeCustomRoomId,
          selectedRoom:
            prev.activeCustomRoomId === id ? 'All Home' : prev.selectedRoom,
        };
      });
    },
    [appendLog]
  );

  const handleUpdateCustomRoom = useCallback(
    (id: string, patch: Partial<CustomRoom>, logMsg?: string) => {
      setState((prev) => ({
        ...prev,
        customRooms: prev.customRooms.map((r) =>
          r.id === id ? { ...r, ...patch } : r
        ),
      }));
      if (logMsg) {
        appendLog(logMsg, 'Updated locally on custom room console.', 'info', 'lighting', 'All Home');
      }
    },
    [appendLog]
  );

  const handleUpdateCustomBedroom = useCallback(
    (id: string, patch: Partial<BedroomUnitState>, logMsg: string) => {
      setState((prev) => ({
        ...prev,
        customRooms: prev.customRooms.map((r) =>
          r.id === id && r.bedroom
            ? { ...r, bedroom: { ...r.bedroom, ...patch } }
            : r
        ),
      }));
      appendLog(logMsg, 'Updated locally in custom bedroom console.', 'info', 'climate', 'All Home');
    },
    [appendLog]
  );

  const handleUpdateCustomBathroom = useCallback(
    (id: string, patch: Partial<BathroomUnitState>, logMsg: string) => {
      setState((prev) => ({
        ...prev,
        customRooms: prev.customRooms.map((r) =>
          r.id === id && r.bathroom
            ? { ...r, bathroom: { ...r.bathroom, ...patch } }
            : r
        ),
      }));
      appendLog(logMsg, 'Updated locally in custom bathroom console.', 'info', 'hygiene', 'All Home');
    },
    [appendLog]
  );

  const handleTogglePorchCamera = useCallback(
    (enabled: boolean) => {
      setState((prev) => ({
        ...prev,
        perimeter: { ...prev.perimeter, cameraEnabled: enabled },
      }));
      appendLog(
        `Front Porch camera ${enabled ? 'turned ON' : 'turned OFF'}`,
        enabled
          ? 'Local stream active (zero cloud).'
          : 'Privacy shutter closed locally.',
        'info',
        'perimeter',
        'Livingroom'
      );
    },
    [appendLog]
  );

  const handleToggleRoomCamera = useCallback(
    (roomId: CameraRoomId, enabled: boolean) => {
      setState((prev) => ({
        ...prev,
        roomCameras: {
          ...prev.roomCameras,
          [roomId]: {
            ...prev.roomCameras[roomId],
            enabled,
            motionLabel: enabled ? 'Clear' : 'Standby',
          },
        },
      }));
      appendLog(
        `${ROOM_METADATA[roomId].title} camera ${enabled ? 'turned ON' : 'turned OFF'}`,
        enabled
          ? 'Local-only room feed enabled (synced with All Home).'
          : 'Privacy shutter closed locally (synced with All Home).',
        'info',
        'perimeter',
        roomId
      );
    },
    [appendLog]
  );

  const handleToggleCustomCamera = useCallback(
    (customRoomId: string, enabled: boolean) => {
      setState((prev) => {
        const target = prev.customRooms.find((r) => r.id === customRoomId);
        if (target) {
          appendLog(
            `${target.name} camera ${enabled ? 'turned ON' : 'turned OFF'}`,
            enabled ? 'Local stream enabled.' : 'Privacy shutter closed.',
            'info',
            'perimeter',
            'All Home'
          );
        }
        return {
          ...prev,
          customRooms: prev.customRooms.map((r) =>
            r.id === customRoomId ? { ...r, cameraEnabled: enabled } : r
          ),
        };
      });
    },
    [appendLog]
  );

  const handleSetAllCameras = useCallback(
    (enabled: boolean) => {
      setState((prev) => {
        const nextRoomCameras = { ...prev.roomCameras };
        (Object.keys(nextRoomCameras) as CameraRoomId[]).forEach((key) => {
          nextRoomCameras[key] = {
            ...nextRoomCameras[key],
            enabled,
            motionLabel: enabled ? 'Clear' : 'Standby',
          };
        });
        return {
          ...prev,
          perimeter: { ...prev.perimeter, cameraEnabled: enabled },
          roomCameras: nextRoomCameras,
          customRooms: prev.customRooms.map((r) =>
            isCameraAllowedForRoom(r) ? { ...r, cameraEnabled: enabled } : r
          ),
        };
      });
      appendLog(
        enabled ? 'All security cameras turned ON' : 'All security cameras turned OFF',
        'Updated all non-bathroom cameras locally; bathrooms remain camera-free.',
        enabled ? 'success' : 'info',
        'perimeter',
        'All Home'
      );
    },
    [appendLog]
  );

  const handleToggleFrontDoorLock = useCallback(
    (locked: boolean) => {
      setState((prev) => ({
        ...prev,
        safety: {
          ...prev.safety,
          frontDoorLocked: locked,
          fireRuleTriggered: locked ? false : prev.safety.fireRuleTriggered,
        },
      }));
      appendLog(
        locked ? 'Front Door locked' : 'Front Door unlocked',
        'Manual deadbolt actuation confirmed by magnetic latch sensor.',
        locked ? 'success' : 'warning',
        'safety',
        'All Home'
      );
    },
    [appendLog]
  );

  const systemCameras = buildSystemCameras(state);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-putty text-charcoal-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-cobalt focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-[var(--shadow-modal)] focus:outline-2 focus:outline-offset-2 focus:outline-white"
      >
        Skip to content
      </a>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 pt-3 pb-20 sm:px-5 sm:pt-4 sm:pb-24 min-w-0">
        {/* 1. Top Pill Navigation Bar */}
        <TopNav
          selectedRoom={state.selectedRoom}
          customRoomActive={Boolean(activeCustomRoom)}
          onSelectRoom={(room) =>
            setState((prev) => ({
              ...prev,
              selectedRoom: room,
              activeCustomRoomId: null,
              systemsTab:
                room === 'Bathroom'
                  ? 'water'
                  : room === 'Kitchen'
                  ? 'appliances'
                  : room === 'Livingroom'
                  ? 'bridges'
                  : prev.systemsTab,
            }))
          }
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
          frontDoorLocked={state.safety.frontDoorLocked}
          fireRuleTriggered={state.safety.fireRuleTriggered}
          onToggleFrontDoorLock={handleToggleFrontDoorLock}
          activity={activity}
          onDismissActivity={handleDismissActivity}
          onOpenAuditLog={() => setAuditLogOpen(true)}
        />

        {/* Compact All-Rooms Access Bar — every room (3+ bedrooms, baths, custom rooms) 1-tap away */}
        <AllRoomsStrip
          state={state}
          onSelectRoom={(room) =>
            setState((prev) => ({
              ...prev,
              selectedRoom: room,
              activeCustomRoomId: null,
              systemsTab:
                room === 'Bathroom'
                  ? 'water'
                  : room === 'Kitchen'
                  ? 'appliances'
                  : room === 'Livingroom'
                  ? 'bridges'
                  : prev.systemsTab,
            }))
          }
          onSelectCustomRoom={(id) =>
            setState((prev) => ({ ...prev, activeCustomRoomId: id }))
          }
          onOpenAddRoom={() => setAddRoomOpen(true)}
        />

        <main id="main-content" tabIndex={-1} className="flex flex-col gap-3 focus:outline-none">
          {activeCustomRoom ? (
            <CustomRoomPanel
              room={activeCustomRoom}
              roomTempF={state.climate.currentTemp + activeCustomRoom.tempOffsetF}
              waterPressurePsi={state.water.pressurePsi}
              storageMode={state.perimeter.storageMode}
              onToggleCamera={handleToggleCustomCamera}
              onBackHome={() =>
                setState((prev) => ({
                  ...prev,
                  activeCustomRoomId: null,
                  selectedRoom: 'All Home',
                }))
              }
              onDeleteRoom={handleDeleteCustomRoom}
              onUpdateRoom={handleUpdateCustomRoom}
              onUpdateCustomBedroom={handleUpdateCustomBedroom}
              onUpdateCustomBathroom={handleUpdateCustomBathroom}
              onMarkCustomBathroomCleaned={(roomId, itemId) => {
                setState((prev) => ({
                  ...prev,
                  customRooms: prev.customRooms.map((r) => {
                    if (r.id !== roomId || !r.bathroom) return r;
                    return {
                      ...r,
                      bathroom: {
                        ...r.bathroom,
                        cleaningLog: r.bathroom.cleaningLog.map((item) =>
                          item.id === itemId
                            ? { ...item, lastCleanedLabel: 'Just now', daysAgo: 0 }
                            : item
                        ),
                        toiletSensor: itemId.startsWith('clean-toilet')
                          ? {
                              ...r.bathroom.toiletSensor,
                              bacteriaCfu: 4,
                              lastSanitizedLabel: 'Just now',
                            }
                          : r.bathroom.toiletSensor,
                      },
                    };
                  }),
                }));
                appendLog(
                  `${activeCustomRoom.name} fixture marked cleaned`,
                  'Local hygiene maintenance log updated.',
                  'success',
                  'hygiene',
                  'All Home'
                );
              }}
              onRunCustomToiletUv={(roomId) => {
                setState((prev) => ({
                  ...prev,
                  customRooms: prev.customRooms.map((r) =>
                    r.id === roomId && r.bathroom
                      ? {
                          ...r,
                          bathroom: {
                            ...r.bathroom,
                            toiletSensor: {
                              ...r.bathroom.toiletSensor,
                              bacteriaCfu: 4,
                              uvSanitizing: false,
                              lastSanitizedLabel: 'Just now',
                              lidClosed: true,
                            },
                          },
                        }
                      : r
                  ),
                }));
                appendLog(
                  `${activeCustomRoom.name} toilet UV-C sanitize complete`,
                  'Optical ATP reading dropped to 4 CFU/cm² (Optimal).',
                  'success',
                  'hygiene',
                  'All Home'
                );
              }}
              onTestCustomToiletBacteria={(roomId) => {
                setState((prev) => ({
                  ...prev,
                  customRooms: prev.customRooms.map((r) => {
                    if (r.id !== roomId || !r.bathroom) return r;
                    const high = r.bathroom.toiletSensor.bacteriaCfu >= 50;
                    return {
                      ...r,
                      bathroom: {
                        ...r.bathroom,
                        toiletSensor: {
                          ...r.bathroom.toiletSensor,
                          bacteriaCfu: high ? 14 : 88,
                        },
                      },
                    };
                  }),
                }));
              }}
            />
          ) : (
          <>
          {/* Dedicated Room Console Banner when a specific room tab is selected */}
          {!isAll && (
            <RoomHeader
              room={state.selectedRoom as SpecificRoomId}
              roomTempF={
                state.climate.currentTemp +
                ROOM_METADATA[state.selectedRoom as SpecificRoomId].tempOffsetF
              }
              lightsOn={
                state.roomLighting[state.selectedRoom as SpecificRoomId].enabled
              }
              brightness={
                state.roomLighting[state.selectedRoom as SpecificRoomId].brightness
              }
              onBackHome={() =>
                setState((prev) => ({ ...prev, selectedRoom: 'All Home' }))
              }
              onQuickScene={(room) => {
                setState((prev) => {
                  if (room === 'Livingroom') {
                    return {
                      ...prev,
                      shutters: { ...prev.shutters, enabled: true, position: 45, manualLockActive: true },
                      roomLighting: {
                        ...prev.roomLighting,
                        Livingroom: { enabled: true, brightness: 55, scene: 'Evening' },
                      },
                      media: {
                        ...prev.media,
                        power: true,
                        activeDevice: 'Surround 5.1',
                        source: 'eARC',
                        profile: 'Movie',
                      },
                      fireplace: {
                        ...prev.fireplace,
                        enabled: true,
                        level: 'Low',
                        surfaceTempF: 96,
                      },
                    };
                  }
                  if (room === 'Bedroom') {
                    return {
                      ...prev,
                      shutters: { ...prev.shutters, enabled: true, position: 0, manualLockActive: true },
                      roomLighting: {
                        ...prev.roomLighting,
                        Bedroom: { enabled: true, brightness: 15, scene: 'Night' },
                      },
                      roomExtras: {
                        ...prev.roomExtras,
                        bedroom: { ...prev.roomExtras.bedroom, blackoutMode: true, whiteNoise: true },
                      },
                    };
                  }
                  if (room === 'Bedroom 2' || room === 'Bedroom 3') {
                    return {
                      ...prev,
                      shutters: { ...prev.shutters, enabled: true, position: 0, manualLockActive: true },
                      roomLighting: {
                        ...prev.roomLighting,
                        [room]: { enabled: true, brightness: 18, scene: 'Night' },
                      },
                      roomExtras: {
                        ...prev.roomExtras,
                        extraBedrooms: {
                          ...prev.roomExtras.extraBedrooms,
                          [room]: {
                            ...prev.roomExtras.extraBedrooms[room],
                            blackoutMode: true,
                            whiteNoise: true,
                          },
                        },
                      },
                    };
                  }
                  if (room === 'Library') {
                    return {
                      ...prev,
                      shutters: { ...prev.shutters, enabled: true, position: 70, manualLockActive: true },
                      roomLighting: {
                        ...prev.roomLighting,
                        Library: { enabled: true, brightness: 85, scene: 'Custom' },
                      },
                      roomExtras: {
                        ...prev.roomExtras,
                        library: { ...prev.roomExtras.library, deskLampEnabled: true, deskLampLevel: 95, focusMode: true, doNotDisturb: true },
                      },
                    };
                  }
                  if (room === 'Bathroom') {
                    return {
                      ...prev,
                      roomLighting: {
                        ...prev.roomLighting,
                        Bathroom: { enabled: true, brightness: 80, scene: 'Evening' },
                      },
                      roomExtras: {
                        ...prev.roomExtras,
                        bathroom: { ...prev.roomExtras.bathroom, mirrorDefogger: true, towelWarmer: true, exhaustFan: true, humidityPct: 48 },
                      },
                    };
                  }
                  // Kitchen
                  return {
                    ...prev,
                    roomLighting: {
                      ...prev.roomLighting,
                      Kitchen: { enabled: true, brightness: 95, scene: 'Cooking' },
                    },
                    roomExtras: {
                      ...prev.roomExtras,
                      kitchen: { ...prev.roomExtras.kitchen, rangeHoodLevel: 'High', underCabinetLight: true },
                    },
                  };
                });
                appendLog(
                  `${ROOM_METADATA[room].quickActionLabel} activated`,
                  `Applied tailored local scene presets to ${ROOM_METADATA[room].title}.`,
                  'success',
                  'lighting',
                  room
                );
              }}
            />
          )}

          {/* 2. Top Row — Security Cameras FIRST on All Home & every non-bathroom room (Bathrooms stay strictly camera-free) */}
          {isAll && (
            <SystemCameraWall
              cameras={systemCameras}
              storageMode={state.perimeter.storageMode}
              onTogglePorchCamera={handleTogglePorchCamera}
              onToggleRoomCamera={handleToggleRoomCamera}
              onToggleCustomCamera={handleToggleCustomCamera}
              onSetAllCameras={handleSetAllCameras}
              onOpenRoom={(cam) => {
                if (cam.kind === 'builtin' && cam.roomId) {
                  setState((prev) => ({
                    ...prev,
                    selectedRoom: cam.roomId!,
                    activeCustomRoomId: null,
                  }));
                } else if (cam.kind === 'custom' && cam.customRoomId) {
                  setState((prev) => ({
                    ...prev,
                    activeCustomRoomId: cam.customRoomId!,
                  }));
                }
              }}
            />
          )}

          <div
            className={`grid grid-cols-1 gap-3 items-stretch ${
              state.selectedRoom === 'Bathroom'
                ? 'lg:grid-cols-1'
                : !isAll && isCameraAllowedForRoom(state.selectedRoom)
                ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'
                : 'lg:grid-cols-2'
            }`}
          >
            {isAll ? (
              <>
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
                  cameraEnabled={state.perimeter.cameraEnabled}
                  onToggleCameraEnabled={handleTogglePorchCamera}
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
                  nightMode={state.lighting.enabled && state.lighting.scene === 'Night'}
                  storageMode={state.perimeter.storageMode}
                  onChangeStorageMode={(mode: DoorbellStorageMode) => {
                    setState((prev) => ({
                      ...prev,
                      perimeter: { ...prev.perimeter, storageMode: mode },
                    }));
                    appendLog(
                      mode === 'nvr'
                        ? `Doorbell clips routing to Closed Home Server (${state.perimeter.nvrServerHost})`
                        : 'Doorbell switched to RAM-Only (zero recording)',
                      'Zero cloud account or subscription required.',
                      'success',
                      'perimeter',
                      'Livingroom'
                    );
                  }}
                  nvrServerHost={state.perimeter.nvrServerHost}
                  nvrFreeTb={state.perimeter.nvrFreeTb}
                  nvrTotalTb={state.perimeter.nvrTotalTb}
                  lastChimeAt={state.perimeter.lastChimeAt}
                  onTestDoorbellChime={() => {
                    const now = formatClockNow();
                    setState((prev) => ({
                      ...prev,
                      perimeter: { ...prev.perimeter, lastChimeAt: now },
                    }));
                    appendLog(
                      'Doorbell chime tested',
                      state.perimeter.storageMode === 'nvr'
                        ? `Saved 10s snapshot to Closed Home Server (${state.perimeter.nvrServerHost}).`
                        : 'Live RAM preview shown; zero clip saved.',
                      'info',
                      'perimeter',
                      'Livingroom'
                    );
                  }}
                  highlighted={false}
                  dimmed={false}
                />
                <PowerChart
                  range={state.powerRange}
                  onChangeRange={(powerRange) =>
                    setState((prev) => ({ ...prev, powerRange }))
                  }
                  ispOutage={state.ispOutage}
                />
              </>
            ) : state.selectedRoom === 'Livingroom' ? (
              <>
                <RoomCameraCard
                  label={state.roomCameras.Livingroom.label}
                  scene={state.roomCameras.Livingroom.scene}
                  enabled={state.roomCameras.Livingroom.enabled}
                  motionLabel={
                    state.roomCameras.Livingroom.enabled
                      ? state.roomCameras.Livingroom.motionLabel
                      : 'Privacy Off'
                  }
                  storageMode={state.perimeter.storageMode}
                  onToggle={(enabled) =>
                    handleToggleRoomCamera('Livingroom', enabled)
                  }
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
                  highlighted={false}
                  dimmed={false}
                />
              </>
            ) : state.selectedRoom === 'Bathroom' ? (
              <>
                <RoomExtras
                  room="Bathroom"
                  extras={state.roomExtras}
                bathroomTempF={state.climate.currentTemp + ROOM_METADATA.Bathroom.tempOffsetF}
                waterPressurePsi={state.water.pressurePsi}
                stoveBurners={state.stoveBurners}
                thermalCutoffHoursRemaining={state.fridge.thermalCutoffHoursRemaining}
                onCycleBurner={handleCycleBurner}
                onStoveAllOff={handleStoveAllOff}
                onMarkBathroomCleaned={(id) => {
                  const target = state.roomExtras.bathroom.cleaningLog.find((c) => c.id === id);
                  setState((prev) => ({
                    ...prev,
                    roomExtras: {
                      ...prev.roomExtras,
                      bathroom: {
                        ...prev.roomExtras.bathroom,
                        cleaningLog: prev.roomExtras.bathroom.cleaningLog.map((item) =>
                          item.id === id
                            ? { ...item, lastCleanedLabel: 'Just now', daysAgo: 0 }
                            : item
                        ),
                        toiletSensor:
                          id === 'clean-toilet'
                            ? {
                                ...prev.roomExtras.bathroom.toiletSensor,
                                bacteriaCfu: 4,
                                lastSanitizedLabel: 'Just now',
                              }
                            : prev.roomExtras.bathroom.toiletSensor,
                      },
                    },
                  }));
                  appendLog(
                    `${target?.label ?? 'Bathroom fixture'} marked cleaned`,
                    id === 'clean-toilet'
                      ? 'Optical ATP toilet sensor reset to 4 CFU/cm² (Optimal).'
                      : 'Local hygiene maintenance log updated.',
                    'success',
                    'hygiene',
                    'Bathroom'
                  );
                }}
                onRunToiletUvSanitize={() => {
                  setState((prev) => ({
                    ...prev,
                    roomExtras: {
                      ...prev.roomExtras,
                      bathroom: {
                        ...prev.roomExtras.bathroom,
                        toiletSensor: {
                          ...prev.roomExtras.bathroom.toiletSensor,
                          bacteriaCfu: 4,
                          uvSanitizing: false,
                          lastSanitizedLabel: 'Just now',
                          lidClosed: true,
                        },
                      },
                    },
                  }));
                  appendLog(
                    'Toilet UV-C sanitize cycle complete',
                    'Optical ATP reading dropped to 4 CFU/cm² (Optimal) with lid closed.',
                    'success',
                    'hygiene',
                    'Bathroom'
                  );
                }}
                onTestToiletBacteria={() => {
                  setState((prev) => {
                    const high = prev.roomExtras.bathroom.toiletSensor.bacteriaCfu >= 50;
                    const nextCfu = high ? 18 : 88;
                    appendLog(
                      high
                        ? 'Toilet bacteria sensor re-scanned: 18 CFU/cm²'
                        : 'Elevated bacteria reading: 88 CFU/cm²',
                      high
                        ? 'Biofilm returned within normal hygienic range.'
                        : 'Optical ATP sensor recommends UV-C sanitize or manual clean.',
                      high ? 'success' : 'warning',
                      'hygiene',
                      'Bathroom'
                    );
                    return {
                      ...prev,
                      roomExtras: {
                        ...prev.roomExtras,
                        bathroom: {
                          ...prev.roomExtras.bathroom,
                          toiletSensor: {
                            ...prev.roomExtras.bathroom.toiletSensor,
                            bacteriaCfu: nextCfu,
                          },
                        },
                      },
                    };
                  });
                }}
                onUpdateBedroom={(patch, logMsg) => {
                  const room = state.selectedRoom;
                  setState((prev) => {
                    if (room === 'Bedroom 2' || room === 'Bedroom 3') {
                      return {
                        ...prev,
                        roomExtras: {
                          ...prev.roomExtras,
                          extraBedrooms: {
                            ...prev.roomExtras.extraBedrooms,
                            [room]: {
                              ...prev.roomExtras.extraBedrooms[room],
                              ...patch,
                            },
                          },
                        },
                      };
                    }
                    return {
                      ...prev,
                      roomExtras: {
                        ...prev.roomExtras,
                        bedroom: { ...prev.roomExtras.bedroom, ...patch },
                      },
                    };
                  });
                  appendLog(
                    logMsg,
                    `Updated locally in ${room === 'Bedroom 2' || room === 'Bedroom 3' ? room : 'Primary Bedroom'} console.`,
                    'info',
                    'climate',
                    room === 'Bedroom 2' || room === 'Bedroom 3' ? room : 'Bedroom'
                  );
                }}
                onUpdateLibrary={(patch, logMsg) => {
                  setState((prev) => ({
                    ...prev,
                    roomExtras: {
                      ...prev.roomExtras,
                      library: { ...prev.roomExtras.library, ...patch },
                    },
                  }));
                  appendLog(logMsg, 'Updated locally in Library console.', 'info', 'lighting', 'Library');
                }}
                onUpdateBathroom={(patch, logMsg) => {
                  setState((prev) => ({
                    ...prev,
                    roomExtras: {
                      ...prev.roomExtras,
                      bathroom: { ...prev.roomExtras.bathroom, ...patch },
                    },
                  }));
                  appendLog(logMsg, 'Updated locally in Bathroom console.', 'info', 'safety', 'Bathroom');
                }}
                onUpdateKitchen={(patch, logMsg) => {
                  setState((prev) => ({
                    ...prev,
                    roomExtras: {
                      ...prev.roomExtras,
                      kitchen: { ...prev.roomExtras.kitchen, ...patch },
                    },
                  }));
                  appendLog(logMsg, 'Updated locally in Kitchen console.', 'info', 'kitchen', 'Kitchen');
                }}
              />
              </>
            ) : (
              <>
                <RoomCameraCard
                  label={
                    state.roomCameras[state.selectedRoom as CameraRoomId].label
                  }
                  scene={
                    state.roomCameras[state.selectedRoom as CameraRoomId].scene
                  }
                  enabled={
                    state.roomCameras[state.selectedRoom as CameraRoomId].enabled
                  }
                  motionLabel={
                    state.roomCameras[state.selectedRoom as CameraRoomId].enabled
                      ? state.roomCameras[state.selectedRoom as CameraRoomId].motionLabel
                      : 'Privacy Off'
                  }
                  storageMode={state.perimeter.storageMode}
                  onToggle={(enabled) =>
                    handleToggleRoomCamera(state.selectedRoom as CameraRoomId, enabled)
                  }
                />
                <RoomExtras
                  room={state.selectedRoom as Exclude<SpecificRoomId, 'Livingroom' | 'Bathroom'>}
                  extras={state.roomExtras}
                  bathroomTempF={state.climate.currentTemp + ROOM_METADATA.Bathroom.tempOffsetF}
                  waterPressurePsi={state.water.pressurePsi}
                  stoveBurners={state.stoveBurners}
                  thermalCutoffHoursRemaining={state.fridge.thermalCutoffHoursRemaining}
                  onCycleBurner={handleCycleBurner}
                  onStoveAllOff={handleStoveAllOff}
                  onMarkBathroomCleaned={() => {}}
                  onRunToiletUvSanitize={() => {}}
                  onTestToiletBacteria={() => {}}
                  onUpdateBedroom={(patch, logMsg) => {
                    const room = state.selectedRoom;
                    setState((prev) => {
                      if (room === 'Bedroom 2' || room === 'Bedroom 3') {
                        return {
                          ...prev,
                          roomExtras: {
                            ...prev.roomExtras,
                            extraBedrooms: {
                              ...prev.roomExtras.extraBedrooms,
                              [room]: {
                                ...prev.roomExtras.extraBedrooms[room],
                                ...patch,
                              },
                            },
                          },
                        };
                      }
                      return {
                        ...prev,
                        roomExtras: {
                          ...prev.roomExtras,
                          bedroom: { ...prev.roomExtras.bedroom, ...patch },
                        },
                      };
                    });
                    appendLog(
                      logMsg,
                      `Updated locally in ${room === 'Bedroom 2' || room === 'Bedroom 3' ? room : 'Primary Bedroom'} console.`,
                      'info',
                      'climate',
                      room === 'Bedroom 2' || room === 'Bedroom 3' ? room : 'Bedroom'
                    );
                  }}
                  onUpdateLibrary={(patch, logMsg) => {
                    setState((prev) => ({
                      ...prev,
                      roomExtras: {
                        ...prev.roomExtras,
                        library: { ...prev.roomExtras.library, ...patch },
                      },
                    }));
                    appendLog(logMsg, 'Updated locally in Library console.', 'info', 'lighting', 'Library');
                  }}
                  onUpdateBathroom={() => {}}
                  onUpdateKitchen={(patch, logMsg) => {
                    setState((prev) => ({
                      ...prev,
                      roomExtras: {
                        ...prev.roomExtras,
                        kitchen: { ...prev.roomExtras.kitchen, ...patch },
                      },
                    }));
                    appendLog(logMsg, 'Updated locally in Kitchen console.', 'info', 'kitchen', 'Kitchen');
                  }}
                  fridge={state.fridge}
                  onToggleFridgeEco={(enabled) => {
                    setState((prev) => ({
                      ...prev,
                      fridge: {
                        ...prev.fridge,
                        ecoMode: enabled,
                        tempF: enabled ? 37 : 38,
                      },
                    }));
                    appendLog(
                      `Fridge eco mode ${enabled ? 'enabled' : 'disabled'}`,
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
                />
              </>
            )}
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
            onStoveAllOff={handleStoveAllOff}
            intercomTargets={intercomTargets}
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
              setState((prev) => {
                if (prev.selectedRoom === 'All Home') {
                  return {
                    ...prev,
                    lighting: { ...prev.lighting, enabled },
                  };
                }
                const room = prev.selectedRoom;
                return {
                  ...prev,
                  roomLighting: {
                    ...prev.roomLighting,
                    [room]: { ...prev.roomLighting[room], enabled },
                  },
                };
              });
              appendLog(
                enabled
                  ? `${state.selectedRoom === 'All Home' ? 'Lighting' : `${state.selectedRoom} lights`} turned on`
                  : `${state.selectedRoom === 'All Home' ? 'Lighting' : `${state.selectedRoom} lights`} turned off`,
                'Local dimmer switch updated over LAN bridge.',
                'info',
                'lighting'
              );
            }}
            onSetLightingBrightness={(brightness) => {
              setState((prev) => {
                if (prev.selectedRoom === 'All Home') {
                  return {
                    ...prev,
                    lighting: {
                      ...prev.lighting,
                      enabled: true,
                      brightness,
                      scene: 'Custom',
                    },
                  };
                }
                const room = prev.selectedRoom;
                return {
                  ...prev,
                  roomLighting: {
                    ...prev.roomLighting,
                    [room]: {
                      ...prev.roomLighting[room],
                      enabled: true,
                      brightness,
                      scene: 'Custom',
                    },
                  },
                };
              });
            }}
            onSelectLightingScene={(scene: LightingScene) => {
              const brightness = getSceneBrightness(scene);
              setState((prev) => {
                if (prev.selectedRoom === 'All Home') {
                  return {
                    ...prev,
                    lighting: {
                      ...prev.lighting,
                      enabled: true,
                      scene,
                      brightness,
                    },
                  };
                }
                const room = prev.selectedRoom;
                return {
                  ...prev,
                  roomLighting: {
                    ...prev.roomLighting,
                    [room]: {
                      ...prev.roomLighting[room],
                      enabled: true,
                      scene,
                      brightness,
                    },
                  },
                };
              });
              appendLog(
                `${state.selectedRoom === 'All Home' ? 'Lighting' : state.selectedRoom} scene: ${scene} (${brightness}%)`,
                'Warm dimmer curve applied locally over LAN bridge.',
                'info',
                'lighting'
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
            onToggleSmallAppliance={(id, nextOn) => {
              setState((prev) => {
                const target = prev.roomExtras.kitchen.smallAppliances.find((a) => a.id === id);
                if (target) {
                  appendLog(
                    `${target.name} turned ${nextOn ? 'ON' : 'OFF'}`,
                    nextOn
                      ? `Kitchen countertop relay active (${target.mode} · ${target.watts}W).`
                      : 'Countertop appliance returned to zero-watt standby.',
                    'info',
                    'appliance',
                    'Kitchen'
                  );
                }
                return {
                  ...prev,
                  roomExtras: {
                    ...prev.roomExtras,
                    kitchen: {
                      ...prev.roomExtras.kitchen,
                      smallAppliances: prev.roomExtras.kitchen.smallAppliances.map((a) =>
                        a.id === id ? { ...a, on: nextOn } : a
                      ),
                    },
                  },
                };
              });
            }}
            onSmallAppliancesAllOff={() => {
              setState((prev) => ({
                ...prev,
                roomExtras: {
                  ...prev.roomExtras,
                  kitchen: {
                    ...prev.roomExtras.kitchen,
                    smallAppliances: prev.roomExtras.kitchen.smallAppliances.map((a) => ({
                      ...a,
                      on: false,
                    })),
                  },
                },
              }));
              appendLog(
                'All small kitchen appliances turned OFF',
                'Toaster, coffee pot, air fryer, kettle, blender & rice cooker set to standby.',
                'success',
                'appliance',
                'Kitchen'
              );
            }}
          />

          {/* 3b. Whole-Home Systems Hub (Outlets, Appliances, Heated Pool, Philips Hue & Govee, Water & Pipes) */}
          <SystemsHub
            activeTab={state.systemsTab}
            onSelectTab={(tab: SystemsTabId) =>
              setState((prev) => ({ ...prev, systemsTab: tab }))
            }
            selectedRoom={state.selectedRoom}
            outlets={state.outlets}
            appliances={state.appliances}
            pool={state.pool}
            bridges={state.lightingBridges}
            water={state.water}
            waterMainOpen={state.safety.waterMainOpen}
            onToggleOutlet={(id) => {
              setState((prev) => {
                const target = prev.outlets.find((o) => o.id === id);
                if (!target) return prev;
                const nextOn = !target.on;
                appendLog(
                  `${target.name} outlet ${nextOn ? 'ON' : 'OFF'}`,
                  nextOn ? 'Power relay closed locally.' : 'Zero-watt standby relay cutoff.',
                  'info',
                  'outlets',
                  target.room
                );
                return {
                  ...prev,
                  outlets: prev.outlets.map((o) =>
                    o.id === id
                      ? { ...o, on: nextOn, watts: nextOn ? (o.id === 'out-espresso' ? 1100 : Math.max(18, o.watts || 45)) : 0 }
                      : o
                  ),
                };
              });
            }}
            onCutNonEssentialOutlets={() => {
              setState((prev) => ({
                ...prev,
                outlets: prev.outlets.map((o) =>
                  o.essential ? o : { ...o, on: false, watts: 0 }
                ),
              }));
              appendLog(
                'Cut non-essential smart outlets',
                'Protected lines (Fridge, GFCI, Pool Pump) stayed energized.',
                'warning',
                'outlets',
                'All Home'
              );
            }}
            onToggleAppliance={(id) => {
              setState((prev) => {
                const app = prev.appliances.find((a) => a.id === id);
                if (!app) return prev;
                const nextOn = !app.on;
                appendLog(
                  `${app.name} ${nextOn ? 'started' : 'stopped'}`,
                  `Local smart appliance control in ${app.room}.`,
                  'info',
                  'appliance',
                  app.room
                );
                return {
                  ...prev,
                  appliances: prev.appliances.map((a) =>
                    a.id === id
                      ? {
                          ...a,
                          on: nextOn,
                          powerWatts: nextOn
                            ? a.id === 'app-purifier'
                              ? 28
                              : a.id === 'app-oven'
                              ? 1850
                              : a.id === 'app-dryer'
                              ? 920
                              : 450
                            : 0,
                        }
                      : a
                  ),
                };
              });
            }}
            onStepPoolTemp={handleStepPoolTemp}
            onUpdatePool={(patch, logMsg) => {
              setState((prev) => ({
                ...prev,
                pool: { ...prev.pool, ...patch },
              }));
              appendLog(logMsg, 'Updated locally on pool controller.', 'info', 'pool', 'All Home');
            }}
            onToggleBridgeBrand={(brand, enabled) => {
              setState((prev) => ({
                ...prev,
                lightingBridges: {
                  ...prev.lightingBridges,
                  hueEnabled: brand === 'hue' ? enabled : prev.lightingBridges.hueEnabled,
                  goveeEnabled: brand === 'govee' ? enabled : prev.lightingBridges.goveeEnabled,
                },
              }));
              appendLog(
                `${brand === 'hue' ? 'Philips Hue Bridge' : 'Govee LAN Strips'} ${enabled ? 'enabled' : 'turned off'}`,
                'Local LAN command sent with zero cloud account.',
                'info',
                'lighting',
                'All Home'
              );
            }}
            onSelectBridgePreset={(preset: HueGoveeState['colorPreset'], hex: string) => {
              setState((prev) => ({
                ...prev,
                lightingBridges: {
                  ...prev.lightingBridges,
                  hueEnabled: true,
                  goveeEnabled: true,
                  colorPreset: preset,
                  accentHex: hex,
                },
              }));
              appendLog(
                `Hue & Govee color synced: ${preset}`,
                'Broadcast over local REST / UDP 4003 to connected zones.',
                'info',
                'lighting',
                'All Home'
              );
            }}
            onToggleBridgeSync={(syncAllRooms) => {
              setState((prev) => ({
                ...prev,
                lightingBridges: { ...prev.lightingBridges, syncAllRooms },
              }));
            }}
            onSimulatePipeClog={handleSimulatePipeClog}
            onClearPipeDiagnostics={handleClearPipeDiagnostics}
            onToggleWaterAutoShutoff={(autoShutoffArmed) => {
              setState((prev) => ({
                ...prev,
                water: { ...prev.water, autoShutoffArmed },
              }));
              appendLog(
                `Water leak auto-shutoff ${autoShutoffArmed ? 'armed' : 'disarmed'}`,
                'Main valve watch updated on local plumbing sensor.',
                autoShutoffArmed ? 'success' : 'warning',
                'water',
                'Bathroom'
              );
            }}
            onToggleWaterMain={(open) => {
              setState((prev) => ({
                ...prev,
                safety: { ...prev.safety, waterMainOpen: open },
                water: {
                  ...prev.water,
                  pressurePsi: open ? 58 : 0,
                  flowGpm: open ? 0.4 : 0.0,
                },
              }));
              appendLog(
                open ? 'Water Main valve opened' : 'Water Main valve shut off',
                open ? 'Normal 58 PSI supply pressure restored.' : 'Supply isolated locally.',
                open ? 'info' : 'warning',
                'water',
                'All Home'
              );
            }}
          />

          {/* 4. Full-width Media Remote on All Home & Primary Bedroom (Livingroom pairs it at top with camera) */}
          {(isAll || (isDeviceInRoom('media', state.selectedRoom) && state.selectedRoom !== 'Livingroom')) && (
          <div className="grid grid-cols-1 gap-2.5">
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
              highlighted={false}
              dimmed={false}
            />
          </div>
          )}
          </>
          )}
        </main>

        {/* 5. Docked Local Command Bar */}
        <LocalCommandBar
          onSubmitCommand={handleSubmitCommand}
          lastResult={lastCommandResult}
          micMute={state.micMute}
          modelStatus={modelStatus}
          onLoadModels={handleLoadModels}
        />

        {/* 6. Quiet Bottom Outage Simulation Control */}
        <section
          aria-label="Offline simulation controls"
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-stone-soft border border-stone-border px-4 py-3"
        >
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-charcoal-ink">
              Offline Outage Simulation
            </div>
            <p className="text-xs text-taupe">
              Disconnects simulated internet to confirm all room controls keep working locally.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !state.ispOutage;
              setState((prev) => ({ ...prev, ispOutage: next }));
              appendLog(
                next ? 'ISP outage simulation started' : 'ISP outage simulation ended',
                next
                  ? 'External internet disconnected; all room controls, intercom, and local cameras remain active.'
                  : 'Normal local console readout restored.',
                next ? 'warning' : 'success',
                'network',
                'All Home'
              );
            }}
            aria-pressed={state.ispOutage}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
              state.ispOutage
                ? 'bg-amber-warn border-amber-warn text-charcoal-ink hover:brightness-95'
                : 'bg-stone-soft border-stone-border text-charcoal-ink hover:bg-stone-border'
            }`}
          >
            {state.ispOutage ? (
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{state.ispOutage ? 'End Outage Test' : 'Simulate ISP Outage'}</span>
          </button>
        </section>

        {/* 7. Trust Footer with Legal & Contact Modals */}
        <TrustFooter />

        <Suspense fallback={null}>
          {addRoomOpen && (
            <AddRoomModal
              open={addRoomOpen}
              onClose={() => setAddRoomOpen(false)}
              onAddRoom={handleAddCustomRoom}
            />
          )}

          {auditLogOpen && (
            <AuditLogModal
              open={auditLogOpen}
              onClose={() => setAuditLogOpen(false)}
              activity={activity}
              onDismissActivity={handleDismissActivity}
              initialRoom={state.selectedRoom}
              localOverride={state.localOverride}
            />
          )}
        </Suspense>
      </div>
    </div>
  );
}
