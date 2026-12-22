import {
  ActivityEntry,
  BathroomCleaningItem,
  BathroomUnitState,
  BedroomUnitState,
  CameraRoomId,
  CommandParseResult,
  CustomRoom,
  CustomRoomType,
  DeviceCardId,
  HomeState,
  HueGoveeState,
  IntercomRoom,
  LightingScene,
  MediaDevice,
  MediaProfile,
  MediaSource,
  MediaTrack,
  ParsedAction,
  PipeBranchStatus,
  PowerRange,
  RoomCameraState,
  RoomId,
  SmartAppliance,
  SmartOutlet,
  StoveBurner,
} from '../types/hestia';

export const CLIMATE_MIN = 60;
export const CLIMATE_MAX = 82;
export const POOL_MIN = 76;
export const POOL_MAX = 104;

export const HUE_GOVEE_PRESETS: Array<{
  preset: HueGoveeState['colorPreset'];
  hex: string;
}> = [
  { preset: 'Warm 2700K', hex: '#F4C97A' },
  { preset: 'Daylight', hex: '#DCE8F5' },
  { preset: 'Sunset', hex: '#E38B5A' },
  { preset: 'Cobalt', hex: '#2B59C3' },
  { preset: 'Pine', hex: '#2D6A4F' },
  { preset: 'Amber', hex: '#D99B26' },
];

export const ROOM_TABS: RoomId[] = [
  'All Home',
  'Livingroom',
  'Bedroom',
  'Bedroom 2',
  'Bedroom 3',
  'Library',
  'Bathroom',
  'Kitchen',
];

export const PRIMARY_NAV_TABS: RoomId[] = [
  'All Home',
  'Livingroom',
  'Bedroom',
  'Library',
  'Bathroom',
  'Kitchen',
];

export const INTERCOM_ROOMS: IntercomRoom[] = [
  'All Rooms',
  'Livingroom',
  'Bedroom',
  'Bedroom 2',
  'Bedroom 3',
  'Kitchen',
  'Library',
  'Bathroom',
  'Porch',
];

export const CUSTOM_ROOM_TEMPLATES: Array<{
  name: string;
  type: CustomRoomType;
  hint: string;
}> = [
  { name: 'Bedroom 4', type: 'bedroom', hint: 'Air quality & closet moisture' },
  { name: 'Guest Bath', type: 'bathroom', hint: 'No cameras · Hygiene sensor' },
  { name: 'Dining Room', type: 'living', hint: 'Dimmer lighting & climate' },
  { name: 'Home Office', type: 'study', hint: 'Desk outlet & quiet mode' },
  { name: 'Laundry', type: 'utility', hint: 'Humidity, fan & appliances' },
  { name: 'Garage', type: 'utility', hint: 'Door sensor & outlets' },
  { name: 'Nursery', type: 'bedroom', hint: 'Air quality & white noise' },
  { name: 'Mudroom', type: 'utility', hint: 'Door latch & heater outlet' },
];

export const ROOM_DEVICES: Record<RoomId, DeviceCardId[]> = {
  'All Home': [
    'shutters',
    'climate',
    'fridge',
    'intercom',
    'lighting',
    'safety',
    'media',
    'perimeter',
    'stove',
  ],
  Livingroom: [
    'shutters',
    'climate',
    'lighting',
    'media',
    'intercom',
    'perimeter',
  ],
  Bedroom: ['shutters', 'climate', 'lighting', 'media', 'intercom'],
  'Bedroom 2': ['shutters', 'climate', 'lighting', 'intercom'],
  'Bedroom 3': ['shutters', 'climate', 'lighting', 'intercom'],
  Library: ['shutters', 'climate', 'lighting', 'intercom'],
  Bathroom: ['climate', 'lighting', 'safety'],
  Kitchen: ['fridge', 'stove', 'lighting', 'safety', 'intercom'],
};

export function isDeviceInRoom(device: DeviceCardId, room: RoomId): boolean {
  if (room === 'All Home') return true;
  return ROOM_DEVICES[room].includes(device);
}

export interface RoomMeta {
  title: string;
  shortLabel: string;
  subtitle: string;
  sensorNote: string;
  tempOffsetF: number;
  quickActionLabel: string;
}

export const ROOM_METADATA: Record<Exclude<RoomId, 'All Home'>, RoomMeta> = {
  Livingroom: {
    title: 'Livingroom',
    shortLabel: 'Livingroom',
    subtitle: 'Surround sound, TVs, game consoles & local lighting',
    sensorNote: 'South lux 680 lx · Hue & Govee LAN synced',
    tempOffsetF: 0,
    quickActionLabel: 'Evening Lounging',
  },
  Bedroom: {
    title: 'Primary Bedroom',
    shortLabel: 'Primary Bed',
    subtitle: 'Air quality, room humidity, closet moisture & sleep controls',
    sensorNote: '48% RH · PM2.5 4 µg/m³ · Closet fresh',
    tempOffsetF: -2,
    quickActionLabel: 'Bedtime Mode',
  },
  'Bedroom 2': {
    title: 'Bedroom 2',
    shortLabel: 'Bedroom 2',
    subtitle: 'Guest suite air quality, humidity, closet moisture & sleep gear',
    sensorNote: '46% RH · PM2.5 5 µg/m³ · Closet fresh',
    tempOffsetF: -1,
    quickActionLabel: 'Guest Night Mode',
  },
  'Bedroom 3': {
    title: 'Bedroom 3',
    shortLabel: 'Bedroom 3',
    subtitle: 'Kids/bonus room air quality, humidity, closet moisture & sleep gear',
    sensorNote: '51% RH · PM2.5 6 µg/m³ · Closet watch',
    tempOffsetF: 0,
    quickActionLabel: 'Bedtime Mode',
  },
  Library: {
    title: 'Library',
    shortLabel: 'Library',
    subtitle: 'Reading light, outlets, acoustic focus & climate balance',
    sensorNote: '44% RH · Air quality good',
    tempOffsetF: -1,
    quickActionLabel: 'Focus Study',
  },
  Bathroom: {
    title: 'Bathroom',
    shortLabel: 'Bathroom',
    subtitle: 'No cameras (privacy zone) · Moisture, pressure & toilet hygiene sensor',
    sensorNote: '52% RH · 58 PSI · Optical ATP clean',
    tempOffsetF: 2,
    quickActionLabel: 'Warm Shower Prep',
  },
  Kitchen: {
    title: 'Kitchen',
    shortLabel: 'Kitchen',
    subtitle: 'Fridge safety, 4-burner stove monitor, outlets & appliances',
    sensorNote: '37°F fridge · Thermal guard armed',
    tempOffsetF: 1,
    quickActionLabel: 'Prep & Cook',
  },
};

export function createDefaultBedroomState(
  overrides?: Partial<BedroomUnitState>
): BedroomUnitState {
  return {
    wakeAlarmEnabled: false,
    wakeAlarmTime: '7:00',
    blackoutMode: false,
    whiteNoise: false,
    ceilingFan: false,
    humidityPct: 46,
    pm25: 5,
    co2Ppm: 540,
    vocIndex: 62,
    airPurifierOn: true,
    closet: {
      moisturePct: 45,
      dehumidifierOn: false,
      doorClosed: true,
    },
    ...overrides,
  };
}

export function createDefaultBathroomState(): BathroomUnitState {
  return {
    mirrorDefogger: false,
    towelWarmer: false,
    exhaustFan: false,
    humidityPct: 49,
    pressureHpa: 1013,
    dewPointF: 52,
    toiletSensor: {
      bacteriaCfu: 14,
      uvSanitizing: false,
      lastSanitizedLabel: '10h ago',
      lidClosed: true,
    },
    cleaningLog: createInitialBathroomCleaningLog().map((item) => ({
      ...item,
      id: `${item.id}-custom`,
    })),
  };
}

export function createCustomRoom(
  name: string,
  type: CustomRoomType,
  existingIds: string[] = []
): CustomRoom | null {
  const cleanName = name.trim().slice(0, 26);
  if (!cleanName) return null;

  const slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'room';
  let id = `custom-${slug}`;
  let suffix = 2;
  while (existingIds.includes(id)) {
    id = `custom-${slug}-${suffix}`;
    suffix += 1;
  }

  const base: CustomRoom = {
    id,
    name: cleanName,
    type,
    tempOffsetF: type === 'bathroom' ? 2 : type === 'bedroom' ? -1 : 0,
    humidityPct: type === 'bathroom' ? 50 : type === 'utility' ? 52 : 46,
    lighting: {
      enabled: type !== 'utility',
      brightness: type === 'bedroom' ? 40 : 75,
      scene: type === 'bedroom' ? 'Night' : type === 'kitchen' ? 'Cooking' : 'Evening',
    },
    outletOn: true,
    outletWatts: type === 'utility' ? 35 : type === 'study' ? 68 : 22,
    fanOn: false,
    doorClosed: true,
    // Bathrooms are strict zero-camera privacy zones; bedrooms start OFF by default
    cameraEnabled: type === 'bathroom' ? undefined : type !== 'bedroom',
  };

  if (type === 'bedroom') {
    base.bedroom = createDefaultBedroomState();
  } else if (type === 'bathroom') {
    base.bathroom = createDefaultBathroomState();
  }

  return base;
}

export function isCameraAllowedForRoom(room: RoomId | { type: CustomRoomType }): boolean {
  if (typeof room === 'string') {
    return room !== 'Bathroom';
  }
  return room.type !== 'bathroom';
}

export function createInitialRoomCameras(): Record<CameraRoomId, RoomCameraState> {
  return {
    Livingroom: {
      id: 'cam-livingroom',
      label: 'Livingroom',
      enabled: true,
      motionLabel: 'Clear',
      scene: 'living',
    },
    Bedroom: {
      id: 'cam-bedroom',
      label: 'Primary Bed',
      enabled: false,
      motionLabel: 'Standby',
      scene: 'bedroom',
    },
    'Bedroom 2': {
      id: 'cam-bedroom-2',
      label: 'Bedroom 2',
      enabled: false,
      motionLabel: 'Standby',
      scene: 'bedroom',
    },
    'Bedroom 3': {
      id: 'cam-bedroom-3',
      label: 'Bedroom 3',
      enabled: false,
      motionLabel: 'Standby',
      scene: 'bedroom',
    },
    Library: {
      id: 'cam-library',
      label: 'Library',
      enabled: true,
      motionLabel: 'Clear',
      scene: 'library',
    },
    Kitchen: {
      id: 'cam-kitchen',
      label: 'Kitchen',
      enabled: true,
      motionLabel: 'Clear',
      scene: 'kitchen',
    },
  };
}

export interface SystemCameraEntry {
  key: string;
  kind: 'porch' | 'builtin' | 'custom';
  roomId?: CameraRoomId;
  customRoomId?: string;
  label: string;
  enabled: boolean;
  motionLabel: string;
  scene: RoomCameraState['scene'];
}

export function buildSystemCameras(state: Pick<HomeState, 'perimeter' | 'roomCameras' | 'customRooms'>): SystemCameraEntry[] {
  const entries: SystemCameraEntry[] = [
    {
      key: 'porch',
      kind: 'porch',
      label: 'Front Porch',
      enabled: state.perimeter.cameraEnabled,
      motionLabel: state.perimeter.motionLabel,
      scene: 'porch',
    },
  ];

  const order: CameraRoomId[] = [
    'Livingroom',
    'Bedroom',
    'Bedroom 2',
    'Bedroom 3',
    'Library',
    'Kitchen',
  ];
  for (const roomId of order) {
    const cam = state.roomCameras[roomId];
    entries.push({
      key: cam.id,
      kind: 'builtin',
      roomId,
      label: cam.label,
      enabled: cam.enabled,
      motionLabel: cam.enabled ? cam.motionLabel : 'Privacy Off',
      scene: cam.scene,
    });
  }

  for (const custom of state.customRooms) {
    if (!isCameraAllowedForRoom(custom)) continue;
    const enabled = custom.cameraEnabled ?? custom.type !== 'bedroom';
    entries.push({
      key: `cam-${custom.id}`,
      kind: 'custom',
      customRoomId: custom.id,
      label: custom.name,
      enabled,
      motionLabel: enabled ? 'Clear' : 'Privacy Off',
      scene:
        custom.type === 'bedroom'
          ? 'bedroom'
          : custom.type === 'kitchen'
          ? 'kitchen'
          : custom.type === 'study'
          ? 'study'
          : custom.type === 'utility'
          ? 'utility'
          : 'living',
    });
  }

  return entries;
}

export function countActiveCameras(cameras: Array<{ enabled: boolean }>): {
  active: number;
  total: number;
} {
  return {
    active: cameras.filter((c) => c.enabled).length,
    total: cameras.length,
  };
}

export function isBedroomRoomId(room: RoomId): room is 'Bedroom' | 'Bedroom 2' | 'Bedroom 3' {
  return room === 'Bedroom' || room === 'Bedroom 2' || room === 'Bedroom 3';
}

export function buildAllIntercomTargets(customRooms: CustomRoom[]): IntercomRoom[] {
  const customNames = customRooms.map((r) => r.name);
  return ['All Rooms', 'Livingroom', 'Bedroom', 'Bedroom 2', 'Bedroom 3', 'Kitchen', 'Library', 'Bathroom', ...customNames, 'Porch'];
}

export function filterActivityForRoom(
  entries: ActivityEntry[],
  room: RoomId
): ActivityEntry[] {
  if (room === 'All Home') return entries;
  return entries.filter((e) => e.room === room || e.room === 'All Home');
}

export interface ClimateCheckResult {
  allowed: boolean;
  clampedTemp: number;
  warning: string | null;
}

export function evaluateClimateRequest(requestedTemp: number): ClimateCheckResult {
  if (!Number.isFinite(requestedTemp)) {
    return {
      allowed: false,
      clampedTemp: 71,
      warning: `Blocked: Climate locked between ${CLIMATE_MIN}°F–${CLIMATE_MAX}°F`,
    };
  }
  const rounded = Math.round(requestedTemp);
  if (rounded < CLIMATE_MIN) {
    return {
      allowed: false,
      clampedTemp: CLIMATE_MIN,
      warning: `Blocked: Climate locked between ${CLIMATE_MIN}°F–${CLIMATE_MAX}°F`,
    };
  }
  if (rounded > CLIMATE_MAX) {
    return {
      allowed: false,
      clampedTemp: CLIMATE_MAX,
      warning: `Blocked: Climate locked between ${CLIMATE_MIN}°F–${CLIMATE_MAX}°F`,
    };
  }
  return {
    allowed: true,
    clampedTemp: rounded,
    warning: null,
  };
}

export function evaluatePoolTempRequest(requestedTemp: number): ClimateCheckResult {
  if (!Number.isFinite(requestedTemp)) {
    return {
      allowed: false,
      clampedTemp: 84,
      warning: `Blocked: Heated pool locked between ${POOL_MIN}°F–${POOL_MAX}°F`,
    };
  }
  const rounded = Math.round(requestedTemp);
  if (rounded < POOL_MIN) {
    return {
      allowed: false,
      clampedTemp: POOL_MIN,
      warning: `Blocked: Heated pool locked between ${POOL_MIN}°F–${POOL_MAX}°F`,
    };
  }
  if (rounded > POOL_MAX) {
    return {
      allowed: false,
      clampedTemp: POOL_MAX,
      warning: `Blocked: Heated pool locked between ${POOL_MIN}°F–${POOL_MAX}°F`,
    };
  }
  return {
    allowed: true,
    clampedTemp: rounded,
    warning: null,
  };
}

export function computeTotalOutletWatts(outlets: SmartOutlet[]): number {
  return outlets.reduce((sum, o) => (o.on ? sum + o.watts : sum), 0);
}

export function computePipeHealthSummary(branches: PipeBranchStatus[]): {
  worstRisk: 'Clear' | 'Watch' | 'Risk';
  watchCount: number;
  riskCount: number;
  avgFlowPct: number;
} {
  if (branches.length === 0) {
    return { worstRisk: 'Clear', watchCount: 0, riskCount: 0, avgFlowPct: 100 };
  }
  const riskCount = branches.filter((b) => b.risk === 'Risk').length;
  const watchCount = branches.filter((b) => b.risk === 'Watch').length;
  const avgFlowPct = Math.round(
    branches.reduce((sum, b) => sum + b.flowPct, 0) / branches.length
  );
  const worstRisk = riskCount > 0 ? 'Risk' : watchCount > 0 ? 'Watch' : 'Clear';
  return { worstRisk, watchCount, riskCount, avgFlowPct };
}

export function createInitialOutlets(): SmartOutlet[] {
  return [
    { id: 'out-media', name: 'Media & Console Rack', room: 'Livingroom', on: true, watts: 215, ratedWatts: 1800, essential: false },
    { id: 'out-lamp', name: 'Floor & Accent Lamps', room: 'Livingroom', on: true, watts: 42, ratedWatts: 600, essential: false },
    { id: 'out-desk', name: 'Library Desk Strip', room: 'Library', on: true, watts: 86, ratedWatts: 1500, essential: false },
    { id: 'out-espresso', name: 'Espresso Bar Outlet', room: 'Kitchen', on: false, watts: 0, ratedWatts: 1500, essential: false },
    { id: 'out-fridge', name: 'Fridge Dedicated Line', room: 'Kitchen', on: true, watts: 118, ratedWatts: 1800, essential: true },
    { id: 'out-bed', name: 'Primary Bedside Rack', room: 'Bedroom', on: true, watts: 18, ratedWatts: 600, essential: false },
    { id: 'out-bed2', name: 'Bedroom 2 Lamp Outlet', room: 'Bedroom 2', on: true, watts: 14, ratedWatts: 600, essential: false },
    { id: 'out-bed3', name: 'Bedroom 3 Desk Outlet', room: 'Bedroom 3', on: true, watts: 26, ratedWatts: 1500, essential: false },
    { id: 'out-bath', name: 'Vanity GFCI Outlet', room: 'Bathroom', on: true, watts: 24, ratedWatts: 1800, essential: true },
    { id: 'out-pool', name: 'Pool Pump Circuit', room: 'Livingroom', on: true, watts: 640, ratedWatts: 2400, essential: true },
  ];
}

export function createInitialAppliances(): SmartAppliance[] {
  return [
    { id: 'app-washer', name: 'Washer', room: 'Bathroom', on: false, statusText: 'Standby · Door latched', ecoMode: true, powerWatts: 0 },
    { id: 'app-dryer', name: 'Heat-Pump Dryer', room: 'Bathroom', on: false, statusText: 'Clean lint filter ready', ecoMode: true, powerWatts: 0 },
    { id: 'app-dishwasher', name: 'Dishwasher', room: 'Kitchen', on: false, statusText: 'Eco Wash · 48m cycle', ecoMode: true, powerWatts: 0 },
    { id: 'app-oven', name: 'Smart Wall Oven', room: 'Kitchen', on: false, statusText: 'Off · Cool 78°F', ecoMode: true, powerWatts: 0 },
    { id: 'app-espresso', name: 'Espresso Maker', room: 'Kitchen', on: false, statusText: 'Cold standby', ecoMode: true, powerWatts: 0 },
    { id: 'app-purifier', name: 'HEPA Air Purifier', room: 'Library', on: true, statusText: 'Quiet · PM2.5 3 µg/m³', ecoMode: true, powerWatts: 28 },
    { id: 'app-vac', name: 'Robot Vacuum', room: 'Livingroom', on: false, statusText: 'Docked · 100% charged', ecoMode: true, powerWatts: 4 },
    { id: 'app-heater', name: 'Heat-Pump Water Heater', room: 'Bathroom', on: true, statusText: 'Eco 120°F · Tank ready', ecoMode: true, powerWatts: 190 },
  ];
}

export function createInitialStoveBurners(): StoveBurner[] {
  return [
    { id: 'fl', label: 'Front L', level: 'Simmer', tempF: 185 },
    { id: 'fr', label: 'Front R', level: 'Off', tempF: 78 },
    { id: 'rl', label: 'Rear L', level: 'Off', tempF: 76 },
    { id: 'rr', label: 'Rear R', level: 'Off', tempF: 74 },
  ];
}

export function createInitialPipeBranches(): PipeBranchStatus[] {
  return [
    { id: 'pipe-main', label: 'Main Sewer Line', room: 'Bathroom', flowPct: 98, risk: 'Clear', note: 'Normal drainage velocity' },
    { id: 'pipe-kitchen', label: 'Kitchen Sink Drain', room: 'Kitchen', flowPct: 76, risk: 'Watch', note: 'Slightly slower drain trend — inspect trap' },
    { id: 'pipe-bath', label: 'Bathroom Shower & Vanity', room: 'Bathroom', flowPct: 95, risk: 'Clear', note: 'Flow unobstructed' },
    { id: 'pipe-laundry', label: 'Laundry Standpipe', room: 'Bathroom', flowPct: 92, risk: 'Clear', note: 'Steady flow' },
  ];
}

export interface BacteriaStatus {
  level: 'Optimal' | 'Low' | 'Elevated' | 'High';
  pct: number; // 0 - 100 bar fill
  recommendation: string;
}

export function evaluateBacteriaStatus(cfu: number): BacteriaStatus {
  const safe = Math.max(0, Math.round(cfu));
  const pct = Math.min(100, Math.round((safe / 120) * 100));
  if (safe <= 10) {
    return { level: 'Optimal', pct, recommendation: 'Freshly sanitized — minimal biofilm detected.' };
  }
  if (safe <= 35) {
    return { level: 'Low', pct, recommendation: 'Within normal hygienic range.' };
  }
  if (safe <= 75) {
    return { level: 'Elevated', pct, recommendation: 'Run UV-C sanitize cycle or wipe bowl rim.' };
  }
  return { level: 'High', pct, recommendation: 'Clean toilet soon — elevated ATP/biofilm reading.' };
}

export function createInitialBathroomCleaningLog(): BathroomCleaningItem[] {
  return [
    { id: 'clean-toilet', label: 'Toilet Bowl & Rim', lastCleanedLabel: '2 days ago', daysAgo: 2 },
    { id: 'clean-sink', label: 'Vanity Sink & Faucet', lastCleanedLabel: '1 day ago', daysAgo: 1 },
    { id: 'clean-shower', label: 'Shower Glass & Drain', lastCleanedLabel: '4 days ago', daysAgo: 4 },
    { id: 'clean-floor', label: 'Floor & Bath Mats', lastCleanedLabel: '3 days ago', daysAgo: 3 },
  ];
}

export interface AirQualityStatus {
  label: 'Good' | 'Moderate' | 'Poor';
  score: number; // 0-100 quality
}

export function evaluateAirQuality(pm25: number, co2Ppm: number): AirQualityStatus {
  if (pm25 <= 12 && co2Ppm <= 800) {
    return { label: 'Good', score: 94 };
  }
  if (pm25 <= 35 && co2Ppm <= 1200) {
    return { label: 'Moderate', score: 68 };
  }
  return { label: 'Poor', score: 38 };
}

export interface ClosetMoistureStatus {
  label: 'Fresh' | 'Watch' | 'Musty Risk';
  note: string;
}

export function evaluateClosetMoisture(moisturePct: number): ClosetMoistureStatus {
  if (moisturePct <= 50) {
    return { label: 'Fresh', note: 'Dry air keeps linens & clothes crisp.' };
  }
  if (moisturePct <= 60) {
    return { label: 'Watch', note: 'Slightly damp — dehumidifier recommended.' };
  }
  return { label: 'Musty Risk', note: 'High moisture — run closet dehumidifier to prevent odor.' };
}

export function clampShutter(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function clampVolume(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getShutterPresetLabel(position: number): string {
  if (position <= 5) return 'Closed';
  if (position >= 95) return 'Open';
  if (position >= 45 && position <= 65) return 'Tilt';
  return `${position}% Open`;
}

export interface ShutterDetentHit {
  level: 'major' | 'minor';
  value: number;
}

const SHUTTER_MAJOR_DETENTS = [0, 55, 100] as const;

export function getShutterDetentHit(
  prevPos: number,
  nextPos: number
): ShutterDetentHit | null {
  const prev = clampShutter(prevPos);
  const next = clampShutter(nextPos);
  if (prev === next) return null;

  const low = Math.min(prev, next);
  const high = Math.max(prev, next);

  for (const detent of SHUTTER_MAJOR_DETENTS) {
    if ((detent === next && prev !== detent) || (detent > low && detent < high)) {
      return { level: 'major', value: detent };
    }
  }

  const prevDecade = Math.floor(prev / 10);
  const nextDecade = Math.floor(next / 10);
  if (prevDecade !== nextDecade) {
    return { level: 'minor', value: nextDecade * 10 };
  }

  return null;
}

export function getSceneBrightness(scene: LightingScene): number {
  switch (scene) {
    case 'Cooking':
      return 95;
    case 'Evening':
      return 55;
    case 'Night':
      return 18;
    default:
      return 65;
  }
}

export const MEDIA_PLAYLIST: MediaTrack[] = [
  {
    title: 'Local NAS · Studio Acoustics Vol. 4',
    subtitle: 'FLAC 24-bit · LAN Direct Stream',
    durationSec: 254,
    elapsedSec: 92,
  },
  {
    title: 'Livingroom Archive · Coastal Architecture',
    subtitle: '4K Local MKV · Zero Cloud Buffering',
    durationSec: 3420,
    elapsedSec: 1180,
  },
  {
    title: 'Library Ambient · Evening Rain Loop',
    subtitle: 'Uncompressed PCM · Offline Storage',
    durationSec: 1800,
    elapsedSec: 412,
  },
];

export interface PowerPoint {
  label: string;
  kwh: number;
  solar?: boolean;
  highlight?: boolean;
}

export const POWER_WEEK: PowerPoint[] = [
  { label: 'Mon', kwh: 14.2 },
  { label: 'Tue', kwh: 15.8 },
  { label: 'Wed', kwh: 12.6 },
  { label: 'Thu', kwh: 13.9 },
  { label: 'Fri', kwh: 16.4, highlight: true },
  { label: 'Sat', kwh: 18.4, highlight: true },
  { label: 'Sun', kwh: 13.1 },
];

export const POWER_YEAR: PowerPoint[] = [
  { label: 'Jan', kwh: 410 },
  { label: 'Feb', kwh: 398 },
  { label: 'Mar', kwh: 472 },
  { label: 'Apr', kwh: 425 },
  { label: 'May', kwh: 356 },
  { label: 'Jun', kwh: 340 },
  { label: 'Jul', kwh: 372 },
  { label: 'Aug', kwh: 392 },
  { label: 'Sep', kwh: 468 },
  { label: 'Oct', kwh: 388, highlight: true },
  { label: 'Nov', kwh: 478, highlight: true },
  { label: 'Dec', kwh: 432, highlight: true },
];

export function getPowerSummary(range: PowerRange): {
  points: PowerPoint[];
  total: number;
  savedPct: number;
  unitLabel: string;
} {
  const points = range === 'week' ? POWER_WEEK : POWER_YEAR;
  const total = Math.round(points.reduce((sum, p) => sum + p.kwh, 0) * 10) / 10;
  return {
    points,
    total,
    savedPct: range === 'year' ? 15 : 14,
    unitLabel: range === 'week' ? 'kWh this week' : 'kWh annual',
  };
}

export function formatClockNow(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function extractIntercomTarget(text: string): IntercomRoom {
  const lower = text.toLowerCase();
  if (lower.includes('livingroom') || lower.includes('living room')) return 'Livingroom';
  if (lower.includes('bedroom 2') || lower.includes('guest room')) return 'Bedroom 2';
  if (lower.includes('bedroom 3') || lower.includes('kids room')) return 'Bedroom 3';
  if (lower.includes('kitchen')) return 'Kitchen';
  if (lower.includes('bedroom')) return 'Bedroom';
  if (lower.includes('library')) return 'Library';
  if (lower.includes('bathroom') || lower.includes('bath')) return 'Bathroom';
  if (lower.includes('porch') || lower.includes('front door')) return 'Porch';
  return 'All Rooms';
}

export function parseLocalCommand(
  rawText: string,
  options?: { micMute?: boolean }
): CommandParseResult {
  const cleaned = rawText.trim();
  const lower = cleaned.toLowerCase();

  if (!cleaned) {
    return {
      rawText: cleaned,
      actions: [],
      blockedReason: null,
      summary: 'Enter a local home command or choose a quick preset.',
      engine: 'local-rules',
      status: 'unrecognized',
    };
  }

  const actions: ParsedAction[] = [];
  const summaryParts: string[] = [];
  let blockedReason: string | null = null;

  // Quick preset: Evening Shutters
  if (lower === 'evening shutters') {
    return {
      rawText: cleaned,
      actions: [
        { type: 'SHUTTERS_SET', position: 30 },
        { type: 'LIGHTING_SCENE', scene: 'Evening', brightness: 55 },
      ],
      blockedReason: null,
      summary: 'Shutters set to 30% · Lighting set to Evening (55%)',
      engine: 'local-rules',
      status: 'ok',
    };
  }

  // Quick preset: Movie Mode
  if (lower === 'movie mode' || lower.includes('movie mode')) {
    actions.push({ type: 'SHUTTERS_SET', position: 10 });
    actions.push({ type: 'LIGHTING_SCENE', scene: 'Night', brightness: 18 });
    actions.push({ type: 'MEDIA_POWER', enabled: true });
    actions.push({ type: 'MEDIA_DEVICE', device: 'Surround 5.1' });
    actions.push({ type: 'MEDIA_SOURCE', source: 'eARC' });
    actions.push({ type: 'MEDIA_PROFILE', profile: 'Movie' });
    actions.push({ type: 'MEDIA_PLAYING', playing: true });
    summaryParts.push(
      'Shutters 10% · Lights Night · Surround 5.1 Movie mode (eARC)'
    );
    return {
      rawText: cleaned,
      actions,
      blockedReason: null,
      summary: summaryParts.join(' · '),
      engine: 'local-rules',
      status: 'ok',
    };
  }

  // Heated Pool parsing with safety bounds (76F - 104F)
  if (lower.includes('pool') || lower.includes('spa') || lower.includes('hot tub')) {
    const poolTempMatch = lower.match(/(-?\d{1,3})\s*(?:°|deg|degrees|f\b)?/i);
    if (lower.includes('jet')) {
      const enable = !lower.includes('off') && !lower.includes('stop');
      actions.push({ type: 'POOL_JETS', enabled: enable });
      summaryParts.push(`Pool spa jets ${enable ? 'ON' : 'OFF'}`);
    } else if (poolTempMatch && lower.match(/(?:set|heat|temp|to)\s+(-?\d{1,3})/i)) {
      const check = evaluatePoolTempRequest(Number(poolTempMatch[1]));
      if (!check.allowed) {
        blockedReason = check.warning;
      } else {
        actions.push({ type: 'POOL_TEMP', temp: check.clampedTemp });
        summaryParts.push(`Pool target set to ${check.clampedTemp}°F`);
      }
    } else if (lower.includes('off')) {
      actions.push({ type: 'POOL_HEATER', enabled: false });
      summaryParts.push('Pool heater OFF');
    } else if (lower.includes('on') || lower.includes('heat')) {
      actions.push({ type: 'POOL_HEATER', enabled: true });
      summaryParts.push('Pool heater ON');
    }
  }

  // Fireplace parsing
  if (lower.includes('fireplace') || lower.includes('hearth')) {
    if (lower.includes('off') || lower.includes('extinguish')) {
      actions.push({ type: 'FIREPLACE_SET', enabled: false, level: 'Off' });
      summaryParts.push('Fireplace OFF');
    } else if (lower.includes('high')) {
      actions.push({ type: 'FIREPLACE_SET', enabled: true, level: 'High' });
      summaryParts.push('Fireplace ON (High)');
    } else if (lower.includes('low')) {
      actions.push({ type: 'FIREPLACE_SET', enabled: true, level: 'Low' });
      summaryParts.push('Fireplace ON (Low)');
    } else {
      actions.push({ type: 'FIREPLACE_SET', enabled: true, level: 'Med' });
      summaryParts.push('Fireplace ON (Med)');
    }
  }

  // Climate parsing with HCAI hard safety bounds (60F - 82F)
  const isPoolSpecific =
    (lower.includes('pool') || lower.includes('spa')) &&
    !lower.includes('climate') &&
    !lower.includes('hvac') &&
    !lower.includes('house');
  const climateMatch = isPoolSpecific
    ? null
    : lower.match(
        /(?:climate|temp|temperature|hvac|heat|cool|ac|thermostat)[^0-9-]*(-?\d{1,3})/i
      );
  const degreeMatch =
    isPoolSpecific || climateMatch
      ? null
      : lower.match(/(-?\d{1,3})\s*(?:°|deg|degrees|f\b)/i);
  const tempToken = climateMatch?.[1] ?? degreeMatch?.[1];
  if (tempToken !== undefined) {
    const requestedTemp = Number(tempToken);
    const check = evaluateClimateRequest(requestedTemp);
    if (!check.allowed) {
      blockedReason = check.warning;
    } else {
      actions.push({ type: 'CLIMATE_SET', temp: check.clampedTemp });
      summaryParts.push(`Climate set to ${check.clampedTemp}°F`);
    }
  } else if (lower.includes('auto comfort') || lower.includes('auto climate')) {
    const enable = !lower.includes('off') && !lower.includes('disable');
    actions.push({ type: 'CLIMATE_AUTO', enabled: enable });
    summaryParts.push(`Auto-Comfort ${enable ? 'enabled' : 'disabled'}`);
  }

  // Shutters parsing
  const shutterPercentMatch = lower.match(
    /(?:shutter|shutters|blind|blinds)[^0-9]{0,20}(\d{1,3})\s*%?/i
  );
  if (shutterPercentMatch) {
    const pos = clampShutter(Number(shutterPercentMatch[1]));
    actions.push({ type: 'SHUTTERS_SET', position: pos });
    summaryParts.push(`Shutters set to ${pos}%`);
  } else if (lower.includes('shutter') || lower.includes('blind')) {
    if (lower.includes('close') || lower.includes('down')) {
      actions.push({ type: 'SHUTTERS_SET', position: 0 });
      summaryParts.push('Shutters closed (0%)');
    } else if (lower.includes('tilt') || lower.includes('half') || lower.includes('lower')) {
      actions.push({ type: 'SHUTTERS_SET', position: 50 });
      summaryParts.push('Shutters tilted (50%)');
    } else if (lower.includes('open') || lower.includes('raise') || lower.includes('up')) {
      actions.push({ type: 'SHUTTERS_SET', position: 100 });
      summaryParts.push('Shutters opened (100%)');
    }
  }

  // Surround Sound / TVs / Game Consoles parsing
  if (
    lower.includes('soundbar') ||
    lower.includes('surround') ||
    lower.includes('tv') ||
    lower.includes('ps5') ||
    lower.includes('playstation') ||
    lower.includes('xbox') ||
    lower.includes('switch') ||
    lower.includes('console') ||
    lower.includes('movie') ||
    lower.includes('hdmi') ||
    lower.includes('earc') ||
    lower.includes('optical') ||
    lower.includes('volume') ||
    lower.includes('mute')
  ) {
    const wantsNintendoSwitch =
      lower.includes('nintendo switch') ||
      lower.includes('switch console') ||
      (/\b(?:to|on|play)\s+switch\b/i.test(lower) &&
        !lower.includes('soundbar') &&
        !lower.includes('surround') &&
        !lower.includes('tv'));
    if (lower.includes('ps5') || lower.includes('playstation')) {
      actions.push({ type: 'MEDIA_DEVICE', device: 'PS5' });
      actions.push({ type: 'MEDIA_SOURCE', source: 'HDMI 2' });
      actions.push({ type: 'MEDIA_PROFILE', profile: 'Game' });
      actions.push({ type: 'MEDIA_POWER', enabled: true });
      summaryParts.push('Switched to PS5 (HDMI 2 · Game EQ)');
    } else if (lower.includes('xbox')) {
      actions.push({ type: 'MEDIA_DEVICE', device: 'Xbox' });
      actions.push({ type: 'MEDIA_SOURCE', source: 'HDMI 2' });
      actions.push({ type: 'MEDIA_PROFILE', profile: 'Game' });
      actions.push({ type: 'MEDIA_POWER', enabled: true });
      summaryParts.push('Switched to Xbox (HDMI 2 · Game EQ)');
    } else if (wantsNintendoSwitch) {
      actions.push({ type: 'MEDIA_DEVICE', device: 'Switch' });
      actions.push({ type: 'MEDIA_SOURCE', source: 'HDMI 1' });
      actions.push({ type: 'MEDIA_PROFILE', profile: 'Game' });
      actions.push({ type: 'MEDIA_POWER', enabled: true });
      summaryParts.push('Switched to Switch (Game EQ)');
    } else if (lower.includes('soundbar') || lower.includes('surround')) {
      actions.push({ type: 'MEDIA_DEVICE', device: 'Surround 5.1' });
      actions.push({ type: 'MEDIA_POWER', enabled: true });
      if (lower.includes('movie')) {
        actions.push({ type: 'MEDIA_PROFILE', profile: 'Movie' });
        summaryParts.push('Surround 5.1 switched to Movie');
      } else if (lower.includes('game')) {
        actions.push({ type: 'MEDIA_PROFILE', profile: 'Game' });
        summaryParts.push('Surround 5.1 switched to Game');
      } else if (lower.includes('music')) {
        actions.push({ type: 'MEDIA_PROFILE', profile: 'Music' });
        summaryParts.push('Surround 5.1 switched to Music');
      } else if (lower.includes('night')) {
        actions.push({ type: 'MEDIA_PROFILE', profile: 'Night' });
        summaryParts.push('Surround 5.1 switched to Night');
      } else {
        summaryParts.push('Surround 5.1 active');
      }
    } else if (lower.includes('bedroom tv')) {
      const off = lower.includes('off');
      actions.push({ type: 'MEDIA_DEVICE', device: 'Bedroom TV' });
      actions.push({ type: 'MEDIA_POWER', enabled: !off });
      summaryParts.push(off ? 'Bedroom TV powered off' : 'Bedroom TV powered on');
    } else if (lower.includes('tv')) {
      const off = lower.includes('turn off tv') || lower.includes('tv off');
      actions.push({ type: 'MEDIA_DEVICE', device: 'Livingroom TV' });
      actions.push({ type: 'MEDIA_POWER', enabled: !off });
      summaryParts.push(off ? 'Livingroom TV powered off' : 'Livingroom TV powered on');
    }

    if (lower.includes('hdmi 2') || lower.includes('hdmi2')) {
      actions.push({ type: 'MEDIA_SOURCE', source: 'HDMI 2' });
      summaryParts.push('Source HDMI 2');
    } else if (lower.includes('hdmi')) {
      actions.push({ type: 'MEDIA_SOURCE', source: 'HDMI 1' });
      summaryParts.push('Source HDMI 1');
    } else if (lower.includes('earc')) {
      actions.push({ type: 'MEDIA_SOURCE', source: 'eARC' });
      summaryParts.push('Source eARC');
    } else if (lower.includes('optical')) {
      actions.push({ type: 'MEDIA_SOURCE', source: 'Optical' });
      summaryParts.push('Source Optical');
    } else if (lower.includes('local source') || lower.includes('input local')) {
      actions.push({ type: 'MEDIA_SOURCE', source: 'Local' });
      summaryParts.push('Source Local');
    }

    const volMatch = lower.match(/volume[^0-9]{0,12}(\d{1,3})/i);
    if (volMatch) {
      const vol = clampVolume(Number(volMatch[1]));
      actions.push({ type: 'MEDIA_VOLUME', volume: vol });
      summaryParts.push(`Volume ${vol}%`);
    }

    if (lower.includes('unmute')) {
      actions.push({ type: 'MEDIA_MUTE', muted: false });
      summaryParts.push('Audio unmuted');
    } else if (lower.includes('mute')) {
      actions.push({ type: 'MEDIA_MUTE', muted: true });
      summaryParts.push('Audio muted');
    }
  }

  // Intercom paging
  if (
    lower.includes('page') ||
    lower.includes('intercom') ||
    lower.includes('announce')
  ) {
    if (options?.micMute) {
      blockedReason = 'Blocked: Hardware Mic Mute switch is active';
    } else {
      const target = extractIntercomTarget(lower);
      actions.push({
        type: 'INTERCOM_PAGE',
        target,
        note: cleaned,
      });
      summaryParts.push(`Intercom paged ${target}`);
    }
  }

  // Lighting scenes & brightness
  const lightPctMatch = lower.match(/(?:light|lights|lighting|lamp)[^0-9]{0,18}(\d{1,3})\s*%?/i);
  if (lower.includes('cooking')) {
    actions.push({ type: 'LIGHTING_SCENE', scene: 'Cooking', brightness: 95 });
    summaryParts.push('Lighting set to Cooking (95%)');
  } else if (lower.includes('evening') && !lower.includes('shutters')) {
    actions.push({ type: 'LIGHTING_SCENE', scene: 'Evening', brightness: 55 });
    summaryParts.push('Lighting set to Evening (55%)');
  } else if (lower.includes('night light') || lower.includes('night scene') || (lower.includes('light') && lower.includes('night'))) {
    actions.push({ type: 'LIGHTING_SCENE', scene: 'Night', brightness: 18 });
    summaryParts.push('Lighting set to Night (18%)');
  } else if (lightPctMatch) {
    const brightness = Math.max(0, Math.min(100, Number(lightPctMatch[1])));
    actions.push({ type: 'LIGHTING_BRIGHTNESS', brightness });
    summaryParts.push(`Lights set to ${brightness}%`);
  } else if (lower.includes('lights off') || lower.includes('turn off light')) {
    actions.push({ type: 'LIGHTING_POWER', enabled: false });
    summaryParts.push('Lights off');
  } else if (lower.includes('lights on') || lower.includes('turn on light')) {
    actions.push({ type: 'LIGHTING_POWER', enabled: true });
    summaryParts.push('Lights on');
  }

  // Fridge / Kitchen
  if (lower.includes('dismiss') || lower.includes('clear fridge') || lower.includes('resolved')) {
    actions.push({ type: 'FRIDGE_DISMISS_AJAR' });
    summaryParts.push('Fridge ajar alert resolved');
  } else if (lower.includes('fridge') && lower.includes('eco')) {
    actions.push({ type: 'FRIDGE_ECO', enabled: !lower.includes('off') });
    summaryParts.push(`Fridge Eco ${lower.includes('off') ? 'off' : 'enabled'}`);
  }

  // Locks, Valve, Perimeter, Fire Rule
  if (lower.includes('fire') || lower.includes('smoke')) {
    actions.push({ type: 'FIRE_RULE_SIMULATE' });
    summaryParts.push('Fail-Open Fire Rule triggered');
  } else if (lower.includes('unlock')) {
    actions.push({ type: 'LOCK_FRONT_DOOR', locked: false });
    summaryParts.push('Front door unlocked');
  } else if (lower.includes('lock')) {
    actions.push({ type: 'LOCK_FRONT_DOOR', locked: true });
    summaryParts.push('Front door locked');
  }

  // Philips Hue & Govee local LAN bridges
  if (lower.includes('hue') || lower.includes('govee')) {
    const brand =
      lower.includes('hue') && lower.includes('govee')
        ? 'both'
        : lower.includes('hue')
        ? 'hue'
        : 'govee';
    if (lower.includes('off')) {
      actions.push({ type: 'BRIDGE_POWER', brand, enabled: false });
      summaryParts.push(`${brand === 'both' ? 'Hue & Govee' : brand.toUpperCase()} lights off`);
    } else if (lower.includes('cobalt') || lower.includes('blue')) {
      actions.push({ type: 'BRIDGE_COLOR', preset: 'Cobalt', hex: '#2B59C3' });
      summaryParts.push('Hue/Govee preset: Cobalt');
    } else if (lower.includes('sunset') || lower.includes('orange')) {
      actions.push({ type: 'BRIDGE_COLOR', preset: 'Sunset', hex: '#E38B5A' });
      summaryParts.push('Hue/Govee preset: Sunset');
    } else if (lower.includes('pine') || lower.includes('green')) {
      actions.push({ type: 'BRIDGE_COLOR', preset: 'Pine', hex: '#2D6A4F' });
      summaryParts.push('Hue/Govee preset: Pine');
    } else {
      actions.push({ type: 'BRIDGE_POWER', brand, enabled: true });
      summaryParts.push(`${brand === 'both' ? 'Hue & Govee' : brand.toUpperCase()} lights on`);
    }
  }

  // Stove monitoring & emergency shutoff
  if (lower.includes('stove') && (lower.includes('off') || lower.includes('kill') || lower.includes('stop'))) {
    actions.push({ type: 'STOVE_ALL_OFF' });
    summaryParts.push('All stove burners set to OFF');
  }

  // Outlets cutoff
  if (lower.includes('outlet') && lower.includes('off')) {
    actions.push({ type: 'OUTLET_ALL_NONESSENTIAL', on: false });
    summaryParts.push('Non-essential outlets powered off');
  }

  // Doorbell NVR vs RAM-only
  if (lower.includes('doorbell') || lower.includes('nvr') || lower.includes('home server')) {
    if (lower.includes('ram')) {
      actions.push({ type: 'DOORBELL_STORAGE', mode: 'ram' });
      summaryParts.push('Doorbell set to RAM-Only (Zero Recording)');
    } else {
      actions.push({ type: 'DOORBELL_STORAGE', mode: 'nvr' });
      summaryParts.push('Doorbell saving to Closed Home Server (Local NVR)');
    }
  }

  // Water pressure & pipe clog diagnostics
  if (lower.includes('clog') || lower.includes('pressure') || lower.includes('pipe')) {
    actions.push({ type: 'WATER_DIAGNOSTIC_CHECK' });
    summaryParts.push('Water pressure & pipe flow diagnostic triggered');
  }

  if (lower.includes('water valve') || lower.includes('water main')) {
    const open = lower.includes('open') || lower.includes('on');
    actions.push({ type: 'WATER_MAIN', open });
    summaryParts.push(`Water main ${open ? 'opened' : 'closed'}`);
  }

  if (lower.includes('disarm')) {
    actions.push({ type: 'PERIMETER_ARM', armed: false });
    summaryParts.push('Exterior disarmed');
  } else if (lower.includes('arm exterior') || lower.includes('arm perimeter')) {
    actions.push({ type: 'PERIMETER_ARM', armed: true });
    summaryParts.push('Exterior armed');
  }

  if (lower.includes('isp outage') || lower.includes('go offline')) {
    actions.push({ type: 'ISP_OUTAGE', active: true });
    summaryParts.push('ISP outage simulated (100% local uptime)');
  } else if (lower.includes('restore isp') || lower.includes('isp back')) {
    actions.push({ type: 'ISP_OUTAGE', active: false });
    summaryParts.push('ISP status restored');
  }

  if (blockedReason && actions.length === 0) {
    return {
      rawText: cleaned,
      actions: [],
      blockedReason,
      summary: blockedReason,
      engine: 'local-rules',
      status: 'blocked',
    };
  }

  if (actions.length === 0) {
    return {
      rawText: cleaned,
      actions: [],
      blockedReason: null,
      summary: 'No matching local device action found — try "Shutters 50%" or "Set climate to 70°F".',
      engine: 'local-rules',
      status: 'unrecognized',
    };
  }

  return {
    rawText: cleaned,
    actions,
    blockedReason,
    summary: blockedReason
      ? `${summaryParts.join(' · ')} (${blockedReason})`
      : summaryParts.join(' · '),
    engine: 'local-rules',
    status: blockedReason ? 'blocked' : 'ok',
  };
}

export function createInitialActivityLog(): ActivityEntry[] {
  return [
    {
      id: 'act-fridge-ajar',
      timestamp: 'Today 10:04 AM',
      message: 'Fridge Door Ajar — Needs Attention',
      reason: 'Magnetic reed sensor open > 90s in Kitchen; interior temp rising gently.',
      severity: 'warning',
      room: 'Kitchen',
      category: 'kitchen',
      dismissible: true,
      dismissed: false,
    },
    {
      id: 'act-shutters-glare',
      timestamp: 'Today 10:00 AM',
      message: 'Livingroom shutters tilted 60%',
      reason: 'Afternoon sun glare detected on south lux sensor (680 lx).',
      severity: 'info',
      room: 'Livingroom',
      category: 'shutters',
    },
    {
      id: 'act-climate-hold',
      timestamp: 'Today 9:42 AM',
      message: 'Climate held at 71°F',
      reason: 'Within HCAI hard safety bounds (60°F–82°F); local eco schedule active.',
      severity: 'success',
      room: 'All Home',
      category: 'climate',
    },
    {
      id: 'act-airgap-check',
      timestamp: 'Today 9:00 AM',
      message: 'Air-gap firewall verified',
      reason: '0.00 KB outbound cloud egress over the last 24 hours.',
      severity: 'success',
      room: 'All Home',
      category: 'network',
    },
    {
      id: 'act-bath-privacy',
      timestamp: 'Today 8:45 AM',
      message: 'Bathroom privacy & hygiene check',
      reason: '0 cameras bound to Bathroom zone; ATP toilet sensor nominal (18 CFU/cm²).',
      severity: 'success',
      room: 'Bathroom',
      category: 'hygiene',
    },
    {
      id: 'act-stove-guard',
      timestamp: 'Today 8:20 AM',
      message: 'Stove Front L burner active (Simmer)',
      reason: 'Automatic 3.0h thermal cutoff guard armed; peak surface temp 185°F.',
      severity: 'info',
      room: 'Kitchen',
      category: 'kitchen',
    },
    {
      id: 'act-bedroom-cams',
      timestamp: 'Today 7:30 AM',
      message: 'Bedroom privacy shutters closed',
      reason: 'Primary Bed, Bedroom 2, and Bedroom 3 cameras toggled OFF locally.',
      severity: 'info',
      room: 'Bedroom',
      category: 'perimeter',
    },
    {
      id: 'act-pipe-watch',
      timestamp: 'Today 6:55 AM',
      message: 'Kitchen sink drain velocity watch',
      reason: 'Drain flow at 76% health trend; recommended routine trap inspection.',
      severity: 'warning',
      room: 'Kitchen',
      category: 'water',
      dismissible: true,
      dismissed: true,
    },
  ];
}

export type AuditEntryStatus = 'active-alert' | 'resolved' | 'recorded';

export interface AuditFilterOptions {
  search?: string;
  severity?: ActivityEntry['severity'] | 'all';
  room?: RoomId | 'all';
  category?: ActivityEntry['category'] | 'all';
  status?: AuditEntryStatus | 'all';
}

export interface AuditSummary {
  total: number;
  activeAlerts: number;
  resolved: number;
  critical: number;
  warnings: number;
  info: number;
  success: number;
}

export const AUDIT_CATEGORY_LABELS: Record<ActivityEntry['category'], string> = {
  shutters: 'Shutters',
  climate: 'Climate / HVAC',
  kitchen: 'Kitchen & Fridge',
  intercom: 'Intercom',
  perimeter: 'Security & Cameras',
  media: 'Media & Audio',
  lighting: 'Lighting',
  safety: 'Safety & Locks',
  ai: 'Local AI',
  network: 'Network & Air-Gap',
  fireplace: 'Fireplace',
  outlets: 'Outlets',
  appliance: 'Appliances',
  pool: 'Heated Pool',
  water: 'Water & Pipes',
  hygiene: 'Bathroom Hygiene',
};

export function getAuditEntryStatus(entry: ActivityEntry): AuditEntryStatus {
  if (entry.dismissed) return 'resolved';
  if (entry.severity === 'warning' && entry.dismissible) return 'active-alert';
  if (entry.severity === 'critical') return 'active-alert';
  return 'recorded';
}

export function filterAuditEntries(
  entries: ActivityEntry[],
  filters: AuditFilterOptions
): ActivityEntry[] {
  const query = (filters.search ?? '').trim().toLowerCase();
  const severity = filters.severity ?? 'all';
  const room = filters.room ?? 'all';
  const category = filters.category ?? 'all';
  const status = filters.status ?? 'all';

  return entries.filter((entry) => {
    if (severity !== 'all' && entry.severity !== severity) return false;
    if (room !== 'all' && entry.room !== room) return false;
    if (category !== 'all' && entry.category !== category) return false;
    if (status !== 'all' && getAuditEntryStatus(entry) !== status) return false;
    if (query) {
      const catLabel = AUDIT_CATEGORY_LABELS[entry.category] ?? entry.category;
      const haystack = `${entry.id} ${entry.timestamp} ${entry.message} ${entry.reason} ${entry.room} ${entry.category} ${catLabel}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function summarizeAuditEntries(entries: ActivityEntry[]): AuditSummary {
  return entries.reduce<AuditSummary>(
    (acc, entry) => {
      acc.total += 1;
      const status = getAuditEntryStatus(entry);
      if (status === 'active-alert') acc.activeAlerts += 1;
      if (status === 'resolved') acc.resolved += 1;
      if (entry.severity === 'critical') acc.critical += 1;
      else if (entry.severity === 'warning') acc.warnings += 1;
      else if (entry.severity === 'info') acc.info += 1;
      else if (entry.severity === 'success') acc.success += 1;
      return acc;
    },
    {
      total: 0,
      activeAlerts: 0,
      resolved: 0,
      critical: 0,
      warnings: 0,
      info: 0,
      success: 0,
    }
  );
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function formatAuditCsv(entries: ActivityEntry[]): string {
  const header = 'id,timestamp,severity,status,room,category,message,reason';
  const rows = entries.map((entry) => {
    const status = getAuditEntryStatus(entry);
    return [
      entry.id,
      entry.timestamp,
      entry.severity,
      status,
      entry.room,
      entry.category,
      entry.message,
      entry.reason,
    ]
      .map((cell) => escapeCsvCell(String(cell)))
      .join(',');
  });
  return [header, ...rows].join('\n');
}

export function getMediaDeviceLabel(device: MediaDevice): string {
  return device;
}

export function getMediaSourceLabel(source: MediaSource): string {
  return source;
}

export function getMediaProfileLabel(profile: MediaProfile): string {
  return profile;
}

export function createInitialSmallAppliances(): import('../types/hestia').SmallAppliance[] {
  return [
    { id: 'sa-toaster', name: 'Toaster', mode: 'Bagel · 2-slice', watts: 1150, on: false },
    { id: 'sa-coffee', name: 'Coffee Pot', mode: 'Keep Warm · 175°F', watts: 900, on: true },
    { id: 'sa-airfryer', name: 'Air Fryer', mode: '390°F · 12 min', watts: 1500, on: false },
    { id: 'sa-kettle', name: 'Electric Kettle', mode: '200°F · Tea', watts: 1200, on: false },
    { id: 'sa-blender', name: 'Blender', mode: 'Smoothie Preset', watts: 650, on: false },
    { id: 'sa-ricecooker', name: 'Rice Cooker', mode: 'Warm · Jasmine', watts: 450, on: false },
  ];
}

export function computeSmallAppliancesSummary(
  items: import('../types/hestia').SmallAppliance[]
): { activeCount: number; totalWatts: number } {
  let activeCount = 0;
  let totalWatts = 0;
  for (const item of items) {
    if (item.on) {
      activeCount += 1;
      totalWatts += item.watts;
    }
  }
  return { activeCount, totalWatts };
}

