import test from 'node:test';
import assert from 'node:assert/strict';
import { configure, defaults } from '../src/options.js';

test('the default camera faces China', () => {
  assert.equal(defaults.longitude, 105);
  assert.equal(defaults.latitude, 35);
});

test('preserves unrelated values and normalizes geographic bounds', () => {
  const options = configure(defaults, { longitude: -541, latitude: 94, rotationSpeed: -3 });
  assert.equal(options.longitude, 179);
  assert.equal(options.latitude, 90);
  assert.equal(options.rotationSpeed, -3);
  assert.equal(options.zoom, 1);
  assert.equal(configure(options, { longitude: 180 }).longitude, -180);
});

test('clamps appearance and respects updated zoom limits', () => {
  const options = configure(defaults, { minZoom: 1.5, cityLights: 3, clouds: -1 });
  assert.equal(options.zoom, 1.5);
  assert.equal(options.cityLights, 2);
  assert.equal(options.clouds, 0);
  assert.equal(configure(options, { zoom: 5 }).zoom, 3);
});

test('accepts UTC timestamps, including zero, and null for live light', () => {
  const epoch = configure(defaults, { time: 0 });
  assert.equal(epoch.time, 0);
  assert.equal(configure(epoch, { time: null }).time, null);
});

test('rejects invalid updates without changing existing options', () => {
  const previous = { ...defaults };
  for (const patch of [
    { zoom: NaN }, { time: '2026' }, { time: Infinity }, { interactive: 0 }, { size: 0 },
    { minZoom: 0 }, { minZoom: 2, maxZoom: 2 }, { fps: 0 }, { maxPixelRatio: -1 }, { typo: 2 },
  ]) assert.throws(() => configure(previous, { longitude: 48, ...patch }));
  assert.deepEqual(previous, defaults);
});
