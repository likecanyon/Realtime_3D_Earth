import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCoordinate, readView } from '../demo/coordinates.js';
import { defaults } from '../src/options.js';
import { readFileSync } from 'node:fs';

test('accepts signed decimal degrees, local decimal commas and zero', () => {
  assert.equal(parseCoordinate('latitude', ' −33,8688 '), -33.8688);
  assert.equal(parseCoordinate('longitude', '+151.2093'), 151.2093);
  assert.equal(parseCoordinate('longitude', 0), 0);
  assert.equal(parseCoordinate('latitude', '0'), 0);
  for (const sign of [-1, 1]) {
    assert.equal(parseCoordinate('latitude', sign * 90), sign * 90);
    assert.equal(parseCoordinate('longitude', sign * 180), sign * 180);
  }
});

test('ignores incomplete, non-decimal and out-of-bounds input', () => {
  for (const value of [null, undefined, NaN, true, '', ' ', '-', '.', '0x12', '4e1', '99°', '180.01', -181]) {
    assert.equal(parseCoordinate('longitude', value), null);
  }
  assert.equal(parseCoordinate('latitude', 90.1), null);
  assert.equal(parseCoordinate('latitude', '-90.1'), null);
});

test('view links require both coordinates, with zero as a valid location', () => {
  const view = query => readView(new URLSearchParams(query));
  assert.equal(view('latitude=30'), null);
  assert.equal(view('longitude=&latitude=0'), null);
  assert.equal(view('longitude=20&latitude=-91'), null);
  assert.deepEqual(view('longitude=0&latitude=0'), { longitude: 0, latitude: 0 });
  assert.deepEqual(view('longitude=-74.006&latitude=40.7128'), { longitude: -74.006, latitude: 40.7128 });
});

test('Lively exposes editable coordinates matching the library defaults', () => {
  const properties = JSON.parse(readFileSync(new URL('../wallpaper/LivelyProperties.json', import.meta.url)));
  for (const axis of ['longitude', 'latitude']) {
    assert.equal(properties[axis].type, 'textbox');
    assert.equal(parseCoordinate(axis, properties[axis].value), defaults[axis]);
  }
});
