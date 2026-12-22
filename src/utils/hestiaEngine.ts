import {
  ActivityEntry,
  CommandParseResult,
  DeviceCardId,
  IntercomRoom,
  LightingScene,
  MediaDevice,
  MediaProfile,
  MediaSource,
  MediaTrack,
  ParsedAction,
  PowerRange,
  RoomId,
} from '../types/hestia';

export const CLIMATE_MIN = 60;
export const CLIMATE_MAX = 82;

export const ROOM_TABS: RoomId[] = [
  'All Home',
  'Livingroom',
  'Bedroom',
  'Library',
  'Bathroom',
  'Kitchen',
];

export const INTERCOM_ROOMS: IntercomRoom[] = [
  'All Rooms',
  'Kitchen',
  'Bedroom',
  'Library',
  'Porch',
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
  ],
  Livingroom: ['shutters', 'climate', 'lighting', 'media', 'intercom', 'perimeter'],
  Bedroom: ['shutters', 'climate', 'lighting', 'intercom'],
  Library: ['shutters', 'climate', 'lighting', 'intercom'],
  Bathroom: ['climate', 'lighting', 'safety'],
  Kitchen: ['fridge', 'lighting', 'safety', 'intercom'],
};

export function isDeviceInRoom(device: DeviceCardId, room: RoomId): boolean {
  if (room === 'All Home') return true;
  return ROOM_DEVICES[room].includes(device);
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
  if (lower.includes('kitchen')) return 'Kitchen';
  if (lower.includes('bedroom')) return 'Bedroom';
  if (lower.includes('library')) return 'Library';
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
    actions.push({ type: 'MEDIA_DEVICE', device: 'Soundbar' });
    actions.push({ type: 'MEDIA_SOURCE', source: 'HDMI 1' });
    actions.push({ type: 'MEDIA_PROFILE', profile: 'Movie' });
    actions.push({ type: 'MEDIA_PLAYING', playing: true });
    summaryParts.push(
      'Shutters 10% · Lights Night · Soundbar Movie mode (HDMI 1)'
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

  // Climate parsing with HCAI hard safety bounds (60F - 82F)
  const climateMatch = lower.match(
    /(?:climate|temp|temperature|hvac|heat|cool|ac|thermostat)[^0-9-]*(-?\d{1,3})/i
  );
  const degreeMatch = climateMatch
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

  // Soundbar / TV / Media parsing
  if (
    lower.includes('soundbar') ||
    lower.includes('tv') ||
    lower.includes('streaming') ||
    lower.includes('movie') ||
    lower.includes('hdmi') ||
    lower.includes('optical') ||
    lower.includes('volume') ||
    lower.includes('mute')
  ) {
    if (lower.includes('soundbar')) {
      actions.push({ type: 'MEDIA_DEVICE', device: 'Soundbar' });
      actions.push({ type: 'MEDIA_POWER', enabled: true });
      if (lower.includes('movie')) {
        actions.push({ type: 'MEDIA_PROFILE', profile: 'Movie' });
        summaryParts.push('Soundbar switched to Movie');
      } else if (lower.includes('music')) {
        actions.push({ type: 'MEDIA_PROFILE', profile: 'Music' });
        summaryParts.push('Soundbar switched to Music');
      } else if (lower.includes('night')) {
        actions.push({ type: 'MEDIA_PROFILE', profile: 'Night' });
        summaryParts.push('Soundbar switched to Night');
      } else {
        summaryParts.push('Soundbar active');
      }
    } else if (lower.includes('streaming')) {
      actions.push({ type: 'MEDIA_DEVICE', device: 'Streaming' });
      actions.push({ type: 'MEDIA_POWER', enabled: true });
      summaryParts.push('Switched to Streaming');
    } else if (lower.includes('tv')) {
      const off = lower.includes('turn off tv') || lower.includes('tv off');
      actions.push({ type: 'MEDIA_DEVICE', device: 'TV' });
      actions.push({ type: 'MEDIA_POWER', enabled: !off });
      summaryParts.push(off ? 'TV powered off' : 'TV powered on');
    }

    if (lower.includes('hdmi')) {
      actions.push({ type: 'MEDIA_SOURCE', source: 'HDMI 1' });
      summaryParts.push('Source HDMI 1');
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
  ];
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
