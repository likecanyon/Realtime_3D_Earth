const radians = Math.PI / 180;

/**
 * Geographic point directly below the Sun, in degrees east and north.
 * @param {number} time UTC milliseconds since the Unix epoch.
 * @see https://aa.usno.navy.mil/faq/sun_approx
 */
export function sunPosition(time = Date.now()) {
  const days = time / 86400000;
  const d = days - 10957.5; // Days since 2000-01-01 12:00 UTC (J2000)
  const anomaly = radians * (357.529 + 0.98560028 * d);
  const mean = 280.459 + 0.98564736 * d;
  const ecliptic = radians * (mean + 1.915 * Math.sin(anomaly) + 0.020 * Math.sin(2 * anomaly));
  const tilt = radians * (23.439 - 0.00000036 * d);
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic));

  // Correct mean solar noon for the equation of time, then wrap to [-180, 180).
  const lon = 180 - 360 * (days % 1) + ascension / radians - mean;
  return {
    longitude: lon - 360 * Math.floor((lon + 180) / 360),
    latitude: Math.asin(Math.sin(tilt) * Math.sin(ecliptic)) / radians,
  };
}
