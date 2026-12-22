export type RoomId =
  | 'All Home'
  | 'Livingroom'
  | 'Bedroom'
  | 'Bedroom 2'
  | 'Bedroom 3'
  | 'Library'
  | 'Bathroom'
  | 'Kitchen';

export type BedroomRoomId = 'Bedroom' | 'Bedroom 2' | 'Bedroom 3';

export type CustomRoomType =
  | 'bedroom'
  | 'bathroom'
  | 'living'
  | 'kitchen'
  | 'study'
  | 'utility';

export type IntercomRoom = string;

export type LightingScene = 'Cooking' | 'Evening' | 'Night' | 'Custom';

export type MediaDevice =
  | 'Livingroom TV'
  | 'Bedroom TV'
  | 'Surround 5.1'
  | 'PS5'
  | 'Xbox'
  | 'Switch';

export type MediaSource = 'HDMI 1' | 'HDMI 2' | 'eARC' | 'Optical' | 'Local';

export type MediaProfile = 'Standard' | 'Movie' | 'Game' | 'Night' | 'Music';

export type PowerRange = 'week' | 'year';

export type PerimeterView = 'porch' | 'network';

export type DoorbellStorageMode = 'ram' | 'nvr';

export type SystemsTabId =
  | 'outlets'
  | 'appliances'
  | 'pool'
  | 'bridges'
  | 'water';

export type ActivitySeverity = 'info' | 'success' | 'warning' | 'critical';

export interface ActivityEntry {
  id: string;
  timestamp: string;
  message: string;
  reason: string;
  severity: ActivitySeverity;
  room: RoomId;
  category:
    | 'shutters'
    | 'climate'
    | 'kitchen'
    | 'intercom'
    | 'perimeter'
    | 'media'
    | 'lighting'
    | 'safety'
    | 'ai'
    | 'network'
    | 'fireplace'
    | 'outlets'
    | 'appliance'
    | 'pool'
    | 'water'
    | 'hygiene';
  dismissible?: boolean;
  dismissed?: boolean;
}

export interface MediaTrack {
  title: string;
  subtitle: string;
  durationSec: number;
  elapsedSec: number;
}

export type FireplaceLevel = 'Off' | 'Low' | 'Med' | 'High';

export interface FireplaceState {
  enabled: boolean;
  level: FireplaceLevel;
  surfaceTempF: number;
  autoOffMinutes: number;
  childLock: boolean;
}

export interface SmartOutlet {
  id: string;
  name: string;
  room: SpecificRoomId;
  on: boolean;
  watts: number;
  ratedWatts: number;
  essential?: boolean;
}

export interface SmartAppliance {
  id: string;
  name: string;
  room: SpecificRoomId;
  on: boolean;
  statusText: string;
  ecoMode: boolean;
  powerWatts: number;
}

export type StoveBurnerLevel = 'Off' | 'Simmer' | 'Med' | 'High';

export interface StoveBurner {
  id: string;
  label: string;
  level: StoveBurnerLevel;
  tempF: number;
}

export interface HeatedPoolState {
  heaterOn: boolean;
  pumpOn: boolean;
  spaJetsOn: boolean;
  coverLocked: boolean;
  currentTempF: number;
  targetTempF: number; // bounded 76 - 104
  warningMessage: string | null;
  lightOn: boolean;
  lightColor: string;
  chlorinePpm: number;
  phLevel: number;
}

export interface HueGoveeState {
  hueBridgeConnected: boolean;
  hueEnabled: boolean;
  hueZonesActive: number;
  goveeLanConnected: boolean;
  goveeEnabled: boolean;
  goveeZonesActive: number;
  colorPreset: 'Warm 2700K' | 'Daylight' | 'Sunset' | 'Cobalt' | 'Pine' | 'Amber';
  accentHex: string;
  syncAllRooms: boolean;
}

export type PipeRiskLevel = 'Clear' | 'Watch' | 'Risk';

export interface PipeBranchStatus {
  id: string;
  label: string;
  room: SpecificRoomId;
  flowPct: number; // 100 = completely clear
  risk: PipeRiskLevel;
  note: string;
}

export interface WaterDiagnosticsState {
  pressurePsi: number;
  flowGpm: number;
  leakDetected: boolean;
  autoShutoffArmed: boolean;
  branches: PipeBranchStatus[];
}

export interface HomeState {
  selectedRoom: RoomId;
  activeCustomRoomId: string | null;
  customRooms: CustomRoom[];
  micMute: boolean;
  localOverride: boolean;
  ispOutage: boolean;

  shutters: {
    enabled: boolean;
    position: number; // 0 (closed) - 100 (open)
    manualLockActive: boolean;
  };

  climate: {
    targetTemp: number; // bounded 60 - 82
    currentTemp: number;
    autoComfort: boolean;
    warningMessage: string | null;
  };

  fireplace: FireplaceState;

  fridge: {
    tempF: number;
    ecoMode: boolean;
    doorAjar: boolean;
    controlEnabled: boolean;
    thermalCutoffActive: boolean;
    thermalCutoffHoursRemaining: number;
  };

  stoveBurners: StoveBurner[];

  intercom: {
    target: IntercomRoom;
    lastPageAt: string | null;
    lastPageMessage: string | null;
  };

  lighting: {
    enabled: boolean;
    brightness: number; // 0 - 100
    scene: LightingScene;
  };

  lightingBridges: HueGoveeState;

  safety: {
    frontDoorLocked: boolean;
    waterMainOpen: boolean;
    fireRuleTriggered: boolean;
  };

  perimeter: {
    view: PerimeterView;
    armed: boolean;
    sirenActive: boolean;
    motionLabel: string;
    cameraEnabled: boolean;
    storageMode: DoorbellStorageMode;
    nvrServerHost: string;
    nvrFreeTb: number;
    nvrTotalTb: number;
    lastChimeAt: string | null;
  };

  media: {
    activeDevice: MediaDevice;
    power: boolean;
    source: MediaSource;
    profile: MediaProfile;
    playing: boolean;
    volume: number; // 0 - 100
    muted: boolean;
    trackIndex: number;
  };

  outlets: SmartOutlet[];
  appliances: SmartAppliance[];
  pool: HeatedPoolState;
  water: WaterDiagnosticsState;
  systemsTab: SystemsTabId;

  powerRange: PowerRange;

  roomLighting: Record<SpecificRoomId, RoomLightingState>;
  roomCameras: Record<CameraRoomId, RoomCameraState>;

  roomExtras: {
    bedroom: BedroomUnitState;
    extraBedrooms: Record<Exclude<BedroomRoomId, 'Bedroom'>, BedroomUnitState>;
    library: {
      deskLampEnabled: boolean;
      deskLampLevel: number;
      focusMode: boolean;
      doNotDisturb: boolean;
      humidityPct: number;
    };
    bathroom: BathroomUnitState;
    kitchen: {
      rangeHoodLevel: 'Off' | 'Low' | 'High';
      dishwasherRunning: boolean;
      underCabinetLight: boolean;
      smallAppliances: SmallAppliance[];
    };
  };
}

export interface SmallAppliance {
  id: string;
  name: string;
  mode: string;
  watts: number;
  on: boolean;
}

export interface BedroomUnitState {
  wakeAlarmEnabled: boolean;
  wakeAlarmTime: string;
  blackoutMode: boolean;
  whiteNoise: boolean;
  ceilingFan: boolean;
  humidityPct: number;
  pm25: number;
  co2Ppm: number;
  vocIndex: number;
  airPurifierOn: boolean;
  closet: {
    moisturePct: number;
    dehumidifierOn: boolean;
    doorClosed: boolean;
  };
}

export interface BathroomUnitState {
  mirrorDefogger: boolean;
  towelWarmer: boolean;
  exhaustFan: boolean;
  humidityPct: number;
  pressureHpa: number;
  dewPointF: number;
  toiletSensor: ToiletSensorState;
  cleaningLog: BathroomCleaningItem[];
}

export interface CustomRoom {
  id: string;
  name: string;
  type: CustomRoomType;
  tempOffsetF: number;
  humidityPct: number;
  lighting: RoomLightingState;
  outletOn: boolean;
  outletWatts: number;
  fanOn: boolean;
  doorClosed: boolean;
  cameraEnabled?: boolean;
  bedroom?: BedroomUnitState;
  bathroom?: BathroomUnitState;
}

export type CameraRoomId = Exclude<SpecificRoomId, 'Bathroom'>;

export interface RoomCameraState {
  id: string;
  label: string;
  enabled: boolean;
  motionLabel: string;
  scene: 'porch' | 'living' | 'bedroom' | 'library' | 'kitchen' | 'study' | 'utility';
}

export interface BathroomCleaningItem {
  id: string;
  label: string;
  lastCleanedLabel: string;
  daysAgo: number;
}

export interface ToiletSensorState {
  bacteriaCfu: number; // Optical ATP / biofilm CFU per cm^2
  uvSanitizing: boolean;
  lastSanitizedLabel: string;
  lidClosed: boolean;
}

export type SpecificRoomId = Exclude<RoomId, 'All Home'>;

export interface RoomLightingState {
  enabled: boolean;
  brightness: number;
  scene: LightingScene;
}

export type ParsedAction =
  | { type: 'SHUTTERS_SET'; position: number }
  | { type: 'SHUTTERS_ENABLE'; enabled: boolean }
  | { type: 'CLIMATE_SET'; temp: number }
  | { type: 'CLIMATE_AUTO'; enabled: boolean }
  | { type: 'FIREPLACE_SET'; enabled: boolean; level?: FireplaceLevel }
  | { type: 'POOL_TEMP'; temp: number }
  | { type: 'POOL_HEATER'; enabled: boolean }
  | { type: 'POOL_JETS'; enabled: boolean }
  | { type: 'BRIDGE_COLOR'; preset: HueGoveeState['colorPreset']; hex: string }
  | { type: 'BRIDGE_POWER'; brand: 'hue' | 'govee' | 'both'; enabled: boolean }
  | { type: 'OUTLET_ALL_NONESSENTIAL'; on: boolean }
  | { type: 'STOVE_ALL_OFF' }
  | { type: 'DOORBELL_STORAGE'; mode: DoorbellStorageMode }
  | { type: 'WATER_DIAGNOSTIC_CHECK' }
  | { type: 'MEDIA_POWER'; enabled: boolean }
  | { type: 'MEDIA_DEVICE'; device: MediaDevice }
  | { type: 'MEDIA_SOURCE'; source: MediaSource }
  | { type: 'MEDIA_PROFILE'; profile: MediaProfile }
  | { type: 'MEDIA_PLAYING'; playing: boolean }
  | { type: 'MEDIA_VOLUME'; volume: number }
  | { type: 'MEDIA_MUTE'; muted: boolean }
  | { type: 'LIGHTING_SCENE'; scene: LightingScene; brightness?: number }
  | { type: 'LIGHTING_BRIGHTNESS'; brightness: number }
  | { type: 'LIGHTING_POWER'; enabled: boolean }
  | { type: 'INTERCOM_PAGE'; target: IntercomRoom; note: string }
  | { type: 'PERIMETER_ARM'; armed: boolean }
  | { type: 'LOCK_FRONT_DOOR'; locked: boolean }
  | { type: 'WATER_MAIN'; open: boolean }
  | { type: 'FRIDGE_DISMISS_AJAR' }
  | { type: 'FRIDGE_ECO'; enabled: boolean }
  | { type: 'FIRE_RULE_SIMULATE' }
  | { type: 'ISP_OUTAGE'; active: boolean };

export interface CommandParseResult {
  rawText: string;
  actions: ParsedAction[];
  blockedReason: string | null;
  summary: string;
  engine: 'local-rules' | 'hf-webgpu' | 'hf-wasm';
  status: 'ok' | 'blocked' | 'unrecognized';
}

export type ModelCacheState =
  | 'standby'
  | 'loading'
  | 'ready-webgpu'
  | 'ready-wasm'
  | 'fallback';

export interface ModelStatusPayload {
  state: ModelCacheState;
  backend: string;
  progress: number;
  label: string;
}

export type DeviceCardId =
  | 'shutters'
  | 'climate'
  | 'fridge'
  | 'intercom'
  | 'lighting'
  | 'safety'
  | 'media'
  | 'perimeter'
  | 'fireplace'
  | 'stove';
