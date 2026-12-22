export type RoomId =
  | 'All Home'
  | 'Livingroom'
  | 'Bedroom'
  | 'Library'
  | 'Bathroom'
  | 'Kitchen';

export type IntercomRoom =
  | 'All Rooms'
  | 'Kitchen'
  | 'Bedroom'
  | 'Library'
  | 'Porch';

export type LightingScene = 'Cooking' | 'Evening' | 'Night' | 'Custom';

export type MediaDevice = 'TV' | 'Soundbar' | 'Streaming';

export type MediaSource = 'HDMI 1' | 'Optical' | 'Local';

export type MediaProfile = 'Standard' | 'Movie' | 'Night' | 'Music';

export type PowerRange = 'week' | 'year';

export type PerimeterView = 'porch' | 'network';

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
    | 'network';
  dismissible?: boolean;
  dismissed?: boolean;
}

export interface MediaTrack {
  title: string;
  subtitle: string;
  durationSec: number;
  elapsedSec: number;
}

export interface HomeState {
  nodeName: string;
  selectedRoom: RoomId;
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

  fridge: {
    tempF: number;
    ecoMode: boolean;
    doorAjar: boolean;
    controlEnabled: boolean;
    thermalCutoffActive: boolean;
    thermalCutoffHoursRemaining: number;
  };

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

  powerRange: PowerRange;
}

export type ParsedAction =
  | { type: 'SHUTTERS_SET'; position: number }
  | { type: 'SHUTTERS_ENABLE'; enabled: boolean }
  | { type: 'CLIMATE_SET'; temp: number }
  | { type: 'CLIMATE_AUTO'; enabled: boolean }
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
  | 'perimeter';
