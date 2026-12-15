import test from "node:test";
import assert from "node:assert/strict";
import { sunPosition } from "../src/sun.js";

function near(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} should be near ${expected}`);
}

test("the subsolar point crosses the equator in March and September", () => {
  near(sunPosition(Date.UTC(2024, 2, 20, 3)).latitude, 0, 0.05);
  near(sunPosition(Date.UTC(2024, 8, 22, 13)).latitude, 0, 0.05);
});

test("the subsolar point reaches opposite tropics at the solstices", () => {
  near(sunPosition(Date.UTC(2024, 5, 20, 21)).latitude, 23.44, 0.02);
  near(sunPosition(Date.UTC(2024, 11, 21, 9)).latitude, -23.44, 0.02);
});

test("solar noon includes the equation of time and moves west with UTC", () => {
  const noon = Date.UTC(2024, 1, 11, 12);
  near(sunPosition(noon).longitude, 3.55, 0.05);
  near(sunPosition(noon + 6 * 3600000).longitude, -86.45, 0.05);
  near(sunPosition(Date.UTC(2024, 10, 3, 12)).longitude, -4.1, 0.05);
});

test("longitude wraps across the date line before and after the Unix epoch", () => {
  for (const year of [1950, 2024]) {
    const midnight = Date.UTC(year, 2, 20);
    near(sunPosition(midnight).longitude, -178, 0.5);
    near(sunPosition(midnight + 15 * 60000).longitude, 178, 0.5);
  }
});
