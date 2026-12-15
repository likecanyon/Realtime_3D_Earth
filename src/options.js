// Angles and speeds use geographic degrees and seconds throughout the public API.
export const defaults = Object.freeze({
  longitude: 106,
  latitude: 26,
  autoRotate: true,
  rotationSpeed: 1.5,
  zoom: 1,
  size: 0.88,
  centerX: 0.5,
  centerY: 0.5,
  minZoom: 0.5,
  maxZoom: 3,
  sunlight: 1,
  clouds: 1,
  cityLights: 1,
  atmosphere: 1,
  time: null,
  interactive: true,
  wheelZoom: false,
  inertia: true,
  showControls: false,
  background: 'transparent',
  fps: 30,
  maxPixelRatio: 2,
});

export const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
export const wrap = degrees => ((degrees % 360 + 540) % 360) - 180;

// Validate the entire update before applying it so invalid patches are atomic.
export function configure(previous, patch) {
  const next = { ...previous };
  for (const [key, value] of Object.entries(patch)) {
    if (!Object.hasOwn(defaults, key)) throw new TypeError(`Unknown Earth option: ${key}`);
    const valid = key === 'time'
      ? value === null || (Number.isFinite(value) && Math.abs(value) <= 8.64e15)
      : typeof defaults[key] === 'number' ? Number.isFinite(value) : typeof defaults[key] === typeof value;
    if (!valid) throw new TypeError(`Invalid value for ${key}`);
    next[key] = value;
  }

  if (next.minZoom <= 0 || next.maxZoom <= next.minZoom) throw new RangeError('Expected 0 < minZoom < maxZoom');
  if (next.maxPixelRatio <= 0 || next.fps < 1 || next.fps > 120) throw new RangeError('Expected maxPixelRatio > 0 and fps between 1 and 120');
  if (next.size <= 0) throw new RangeError('Expected size > 0');
  next.longitude = wrap(next.longitude);
  next.latitude = clamp(next.latitude, -90, 90);
  next.zoom = clamp(next.zoom, next.minZoom, next.maxZoom);
  for (const key of ['clouds', 'cityLights', 'atmosphere', 'sunlight']) next[key] = clamp(next[key], 0, 2);
  return next;
}
