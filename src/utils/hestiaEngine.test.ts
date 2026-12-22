import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLIMATE_MAX,
  CLIMATE_MIN,
  evaluateClimateRequest,
  getPowerSummary,
  isDeviceInRoom,
  parseLocalCommand,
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
    res.actions.some((a) => a.type === 'MEDIA_DEVICE' && a.device === 'Soundbar')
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
