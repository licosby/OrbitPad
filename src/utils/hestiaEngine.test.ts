import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLIMATE_MAX,
  CLIMATE_MIN,
  createInitialActivityLog,
  evaluateClimateRequest,
  filterActivityForRoom,
  getPowerSummary,
  getShutterDetentHit,
  isDeviceInRoom,
  parseLocalCommand,
  ROOM_METADATA,
  ROOM_TABS,
} from './hestiaEngine';

test('climate hard safety bounds enforce 60F to 82F', () => {
  const high = evaluateClimateRequest(95);
  assert.equal(high.allowed, false);
  assert.equal(high.clampedTemp, CLIMATE_MAX);
  assert.match(high.warning ?? '', /60°F–82°F/);

  const low = evaluateClimateRequest(48);
  assert.equal(low.allowed, false);
  assert.equal(low.clampedTemp, CLIMATE_MIN);

  const valid = evaluateClimateRequest(72);
  assert.equal(valid.allowed, true);
  assert.equal(valid.clampedTemp, 72);
  assert.equal(valid.warning, null);
});

test('local AI parser handles multi-device shutter and soundbar command', () => {
  const res = parseLocalCommand('Lower shutters to 50% and switch soundbar to Movie');
  assert.equal(res.status, 'ok');
  assert.equal(res.blockedReason, null);
  assert.ok(
    res.actions.some((a) => a.type === 'SHUTTERS_SET' && a.position === 50)
  );
  assert.ok(
    res.actions.some((a) => a.type === 'MEDIA_DEVICE' && a.device === 'Surround 5.1')
  );
  assert.ok(
    res.actions.some((a) => a.type === 'MEDIA_PROFILE' && a.profile === 'Movie')
  );
});

test('local AI parser blocks unsafe climate request in Warning Amber state', () => {
  const res = parseLocalCommand('Set climate to 95°F');
  assert.equal(res.status, 'blocked');
  assert.equal(res.actions.length, 0);
  assert.equal(res.blockedReason, 'Blocked: Climate locked between 60°F–82°F');
});

test('local AI parser routes intercom paging and respects mic mute', () => {
  const ok = parseLocalCommand('Page Kitchen on intercom');
  assert.equal(ok.status, 'ok');
  assert.deepEqual(ok.actions[0], {
    type: 'INTERCOM_PAGE',
    target: 'Kitchen',
    note: 'Page Kitchen on intercom',
  });

  const muted = parseLocalCommand('Page All Rooms on intercom', { micMute: true });
  assert.equal(muted.status, 'blocked');
  assert.match(muted.blockedReason ?? '', /Mic Mute/i);
});

test('quick presets and fail-open fire rule parse cleanly', () => {
  const movie = parseLocalCommand('Movie Mode');
  assert.equal(movie.status, 'ok');
  assert.ok(movie.actions.some((a) => a.type === 'MEDIA_PROFILE' && a.profile === 'Movie'));

  const fire = parseLocalCommand('Simulate smoke fire rule');
  assert.equal(fire.status, 'ok');
  assert.ok(fire.actions.some((a) => a.type === 'FIRE_RULE_SIMULATE'));
});

test('room filtering and power summaries behave deterministically', () => {
  assert.equal(isDeviceInRoom('fridge', 'Kitchen'), true);
  assert.equal(isDeviceInRoom('fridge', 'Bedroom'), false);
  assert.equal(isDeviceInRoom('media', 'All Home'), true);

  const week = getPowerSummary('week');
  assert.equal(week.points.length, 7);
  assert.equal(week.savedPct, 14);

  const year = getPowerSummary('year');
  assert.equal(year.points.length, 12);
  assert.equal(year.savedPct, 15);
});

test('shutter detent helper detects major and minor tactile ticks', () => {
  assert.equal(getShutterDetentHit(60, 60), null);
  assert.equal(getShutterDetentHit(61, 63), null);
  assert.deepEqual(getShutterDetentHit(58, 55), { level: 'major', value: 55 });
  assert.deepEqual(getShutterDetentHit(50, 60), { level: 'major', value: 55 });
  assert.deepEqual(getShutterDetentHit(5, 0), { level: 'major', value: 0 });
  assert.deepEqual(getShutterDetentHit(94, 100), { level: 'major', value: 100 });
  assert.deepEqual(getShutterDetentHit(28, 31), { level: 'minor', value: 30 });
});

test('room metadata covers every room tab and filters activity cleanly', () => {
  for (const room of ROOM_TABS) {
    if (room !== 'All Home') {
      assert.ok(ROOM_METADATA[room].title.length > 0);
      assert.ok(ROOM_METADATA[room].quickActionLabel.length > 0);
    }
  }

  const log = createInitialActivityLog();
  const kitchenLog = filterActivityForRoom(log, 'Kitchen');
  assert.ok(kitchenLog.some((e) => e.room === 'Kitchen'));
  assert.ok(kitchenLog.every((e) => e.room === 'Kitchen' || e.room === 'All Home'));

  const livingLog = filterActivityForRoom(log, 'Livingroom');
  assert.ok(livingLog.some((e) => e.room === 'Livingroom'));
  assert.ok(!livingLog.some((e) => e.room === 'Kitchen'));
});

test('heated pool bounds, outlet wattage, pipe diagnostics, and whole-home commands work', async () => {
  const engine = await import('./hestiaEngine');

  assert.equal(engine.evaluatePoolTempRequest(112).allowed, false);
  assert.equal(engine.evaluatePoolTempRequest(112).clampedTemp, engine.POOL_MAX);
  assert.equal(engine.evaluatePoolTempRequest(65).allowed, false);
  assert.equal(engine.evaluatePoolTempRequest(86).allowed, true);

  const outlets = engine.createInitialOutlets();
  assert.ok(engine.computeTotalOutletWatts(outlets) > 0);

  const pipes = engine.computePipeHealthSummary(engine.createInitialPipeBranches());
  assert.equal(pipes.worstRisk, 'Watch');
  assert.equal(pipes.watchCount, 1);

  assert.ok(
    parseLocalCommand('Turn on fireplace high').actions.some(
      (a) => a.type === 'FIREPLACE_SET' && a.enabled && a.level === 'High'
    )
  );
  assert.ok(
    parseLocalCommand('Switch to PS5').actions.some(
      (a) => a.type === 'MEDIA_DEVICE' && a.device === 'PS5'
    )
  );
  assert.ok(
    parseLocalCommand('Heat pool to 88').actions.some(
      (a) => a.type === 'POOL_TEMP' && a.temp === 88
    )
  );
  assert.equal(parseLocalCommand('Set pool to 120').status, 'blocked');
  assert.ok(
    parseLocalCommand('Turn Hue lights cobalt').actions.some(
      (a) => a.type === 'BRIDGE_COLOR' && a.preset === 'Cobalt'
    )
  );
  assert.ok(
    parseLocalCommand('Stove off').actions.some((a) => a.type === 'STOVE_ALL_OFF')
  );
  assert.ok(
    parseLocalCommand('Save doorbell to home server').actions.some(
      (a) => a.type === 'DOORBELL_STORAGE' && a.mode === 'nvr'
    )
  );
  assert.ok(
    parseLocalCommand('Check pipe clog pressure').actions.some(
      (a) => a.type === 'WATER_DIAGNOSTIC_CHECK'
    )
  );
});

test('bathroom bacteria sensor evaluates CFU thresholds accurately', async () => {
  const engine = await import('./hestiaEngine');

  assert.equal(engine.evaluateBacteriaStatus(4).level, 'Optimal');
  assert.equal(engine.evaluateBacteriaStatus(18).level, 'Low');
  assert.equal(engine.evaluateBacteriaStatus(62).level, 'Elevated');
  assert.equal(engine.evaluateBacteriaStatus(112).level, 'High');

  const log = engine.createInitialBathroomCleaningLog();
  assert.equal(log.length, 4);
  assert.ok(log.some((item) => item.id === 'clean-toilet'));
});

test('bedroom air quality and closet moisture evaluate thresholds accurately', async () => {
  const engine = await import('./hestiaEngine');

  assert.equal(engine.evaluateAirQuality(4, 580).label, 'Good');
  assert.equal(engine.evaluateAirQuality(22, 950).label, 'Moderate');
  assert.equal(engine.evaluateAirQuality(48, 1450).label, 'Poor');

  assert.equal(engine.evaluateClosetMoisture(44).label, 'Fresh');
  assert.equal(engine.evaluateClosetMoisture(56).label, 'Watch');
  assert.equal(engine.evaluateClosetMoisture(68).label, 'Musty Risk');
});

test('multi-room support provides 3 built-in bedrooms, custom room creation, and full intercom targets', async () => {
  const engine = await import('./hestiaEngine');

  assert.ok(engine.ROOM_TABS.includes('Bedroom'));
  assert.ok(engine.ROOM_TABS.includes('Bedroom 2'));
  assert.ok(engine.ROOM_TABS.includes('Bedroom 3'));

  const bed4 = engine.createCustomRoom('Bedroom 4', 'bedroom');
  assert.ok(bed4 && bed4.bedroom);
  assert.equal(bed4.name, 'Bedroom 4');

  const dup = engine.createCustomRoom('Bedroom 4', 'bedroom', [bed4.id]);
  assert.ok(dup && dup.id !== bed4.id);

  const guestBath = engine.createCustomRoom('Guest Bath', 'bathroom', [bed4.id]);
  assert.ok(guestBath && guestBath.bathroom);
  assert.equal(guestBath.bathroom.toiletSensor.bacteriaCfu, 14);

  assert.equal(engine.createCustomRoom('   ', 'living'), null);

  const targets = engine.buildAllIntercomTargets([bed4, guestBath]);
  assert.ok(targets.includes('Livingroom'));
  assert.ok(targets.includes('Bedroom 2'));
  assert.ok(targets.includes('Bedroom 3'));
  assert.ok(targets.includes('Bathroom'));
  assert.ok(targets.includes('Bedroom 4'));
  assert.ok(targets.includes('Guest Bath'));

  assert.equal(engine.extractIntercomTarget('Page Bedroom 2 on intercom'), 'Bedroom 2');
  assert.equal(engine.extractIntercomTarget('Page Bedroom 3 on intercom'), 'Bedroom 3');
  assert.equal(engine.extractIntercomTarget('Page Livingroom'), 'Livingroom');
  assert.equal(engine.extractIntercomTarget('Page Bathroom'), 'Bathroom');
});

test('room cameras exclude bathrooms strictly and aggregate custom non-bathroom cameras', async () => {
  const engine = await import('./hestiaEngine');

  assert.equal(engine.isCameraAllowedForRoom('Bathroom'), false);
  assert.equal(engine.isCameraAllowedForRoom('Livingroom'), true);
  assert.equal(engine.isCameraAllowedForRoom('Bedroom 2'), true);
  assert.equal(engine.isCameraAllowedForRoom({ type: 'bathroom' }), false);
  assert.equal(engine.isCameraAllowedForRoom({ type: 'living' }), true);

  const cams = engine.createInitialRoomCameras();
  assert.equal(cams.Livingroom.enabled, true);
  assert.equal(cams.Kitchen.enabled, true);
  assert.equal(cams.Library.enabled, true);
  assert.equal(cams.Bedroom.enabled, false);
  assert.equal(cams['Bedroom 2'].enabled, false);
  assert.equal(cams['Bedroom 3'].enabled, false);

  const guestBath = engine.createCustomRoom('Guest Bath', 'bathroom');
  const dining = engine.createCustomRoom('Dining Room', 'living');
  assert.ok(guestBath && dining);

  const list = engine.buildSystemCameras({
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
    roomCameras: cams,
    customRooms: [guestBath, dining],
  });

  // 1 porch + 6 built-in non-bathroom + 1 Dining Room (Guest Bath excluded!)
  assert.equal(list.length, 8);
  assert.ok(!list.some((c) => c.label.toLowerCase().includes('bath')));
  assert.ok(list.some((c) => c.label === 'Dining Room'));
  assert.deepEqual(engine.countActiveCameras(list), { active: 5, total: 8 });
});

test('HearthNote audit log filtering, summary counts, and CSV export work cleanly', async () => {
  const engine = await import('./hestiaEngine');
  const log = engine.createInitialActivityLog();

  const summary = engine.summarizeAuditEntries(log);
  assert.equal(summary.total, 8);
  assert.equal(summary.activeAlerts, 1);
  assert.equal(summary.resolved, 1);

  assert.equal(engine.getAuditEntryStatus(log[0]), 'active-alert');
  assert.equal(
    engine.getAuditEntryStatus(log.find((e) => e.id === 'act-pipe-watch')!),
    'resolved'
  );

  const kitchenWarnings = engine.filterAuditEntries(log, {
    room: 'Kitchen',
    severity: 'warning',
  });
  assert.equal(kitchenWarnings.length, 2);

  const searchHits = engine.filterAuditEntries(log, { search: 'ATP toilet' });
  assert.equal(searchHits.length, 1);
  assert.equal(searchHits[0].room, 'Bathroom');

  const resolvedOnly = engine.filterAuditEntries(log, { status: 'resolved' });
  assert.equal(resolvedOnly.length, 1);
  assert.equal(resolvedOnly[0].id, 'act-pipe-watch');

  const csv = engine.formatAuditCsv([
    {
      id: 'csv-1',
      timestamp: 'Today 11:00 AM',
      message: 'Alert, "Door" open',
      reason: 'Check seal',
      severity: 'warning',
      room: 'Kitchen',
      category: 'kitchen',
      dismissible: true,
      dismissed: false,
    },
  ]);
  const lines = csv.split('\n');
  assert.equal(lines[0], 'id,timestamp,severity,status,room,category,message,reason');
  assert.ok(lines[1].includes('"Alert, ""Door"" open"'));
});

test('small kitchen appliances seed and summarize wattage accurately', async () => {
  const engine = await import('./hestiaEngine');
  const items = engine.createInitialSmallAppliances();
  assert.equal(items.length, 6);
  assert.ok(items.some((i) => i.name === 'Toaster'));
  assert.ok(items.some((i) => i.name === 'Coffee Pot'));
  assert.ok(items.some((i) => i.name === 'Air Fryer'));

  const initial = engine.computeSmallAppliancesSummary(items);
  assert.equal(initial.activeCount, 1);
  assert.equal(initial.totalWatts, 900);

  const toggled = items.map((i) =>
    i.id === 'sa-airfryer' ? { ...i, on: true } : i
  );
  const updated = engine.computeSmallAppliancesSummary(toggled);
  assert.equal(updated.activeCount, 2);
  assert.equal(updated.totalWatts, 2400);
});



