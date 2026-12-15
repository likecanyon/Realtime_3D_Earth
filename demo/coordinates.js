// Lively sends strings on each keystroke, including partial input such as "-".
export function parseCoordinate(name, input) {
  const limit = name === 'longitude' ? 180 : 90;
  const text = String(input).trim().replace('−', '-').replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return null;
  const value = Number(text);
  return Math.abs(value) <= limit ? value : null;
}

// A link selects a view only if both axes are valid, including zero.
export function readView(params) {
  const longitude = parseCoordinate('longitude', params.get('longitude'));
  const latitude = parseCoordinate('latitude', params.get('latitude'));
  return longitude === null || latitude === null ? null : { longitude, latitude };
}
