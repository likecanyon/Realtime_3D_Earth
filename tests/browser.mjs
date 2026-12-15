// Run against a static server, optionally at a GitHub Pages project path.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const base = (process.env.BASE_URL || "http://localhost:8000/").replace(/\/?$/, "/");
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--enable-unsafe-swiftshader"],
});

try {
  const page = await browser.newPage({ hasTouch: true, reducedMotion: "no-preference" });
  page.setDefaultTimeout(15_000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  // Intercept only the host document. All modules and images use the actual server.
  const url = new URL("earth-test.html", base).href;
  await page.route(url, route => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html><link rel="icon" href="data:,">
      <style>body{display:flex} section{width:360px;height:320px}</style>
      <section id="a"></section><section id="b"></section>`,
  }));
  await page.goto(url);
  const statuses = await page.evaluate(async () => {
    const { default: Earth } = await import("./src/earth.js");
    window.earth = new Earth("#a", {
      autoRotate: false, wheelZoom: true, inertia: false, zoom: 1.1,
      time: Date.UTC(2026, 2, 20, 5),
    });
    window.other = new Earth(document.querySelector("#b"), {
      autoRotate: false, showControls: true,
    });
    await Promise.all([earth.ready, other.ready]);
    window.changes = 0;
    earth.addEventListener("change", () => window.changes++);
    return [earth.status, other.status];
  });
  assert.deepEqual(statuses, ["ready", "ready"]);
  const options = () => page.evaluate(() => earth.getOptions());
  const canvas = page.locator("#a canvas");
  const frame = await canvas.screenshot();
  await page.evaluate(() => earth.setOptions({ time: Date.UTC(2026, 2, 20, 17) }));
  assert.ok(!frame.equals(await canvas.screenshot()), "Paused globe did not redraw after 12 hours");
  assert.ok(await page.evaluate(() => window.changes > 0));

  const initial = await options();
  await canvas.press("ArrowRight");
  assert.notEqual((await options()).longitude, initial.longitude);
  await canvas.press("+");
  assert.ok((await options()).zoom > initial.zoom);
  await canvas.press("Home");
  assert.equal((await options()).zoom, 1.1);
  await canvas.hover();
  await page.mouse.wheel(0, -100);
  await page.waitForFunction(() => earth.getOptions().zoom > 1.1);
  await page.evaluate(() => earth.resetZoom());
  assert.equal((await options()).zoom, 1.1);

  const beforeDrag = await options();
  const box = await canvas.boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y + 30, { steps: 4 });
  await page.mouse.up();
  const dragged = await options();
  assert.notEqual(dragged.longitude, beforeDrag.longitude);
  assert.notEqual(dragged.latitude, beforeDrag.latitude);

  const client = await page.context().newCDPSession(page);
  const touch = (type, touchPoints) => client.send("Input.dispatchTouchEvent", { type, touchPoints });
  await touch("touchStart", [{ x, y }]);
  await touch("touchMove", [{ x: x - 60, y }]);
  await touch("touchEnd", []);
  assert.notEqual((await options()).longitude, dragged.longitude);

  const stopped = await options();
  await page.evaluate(() => earth.resume());
  await page.waitForFunction(lon => earth.getOptions().longitude !== lon, stopped.longitude);
  await page.evaluate(() => earth.pause());
  assert.equal((await options()).autoRotate, false);
  await canvas.press("Space");
  assert.equal((await options()).autoRotate, true);
  await canvas.press("Space");
  assert.equal((await options()).autoRotate, false);

  await page.locator("#b input[type=range]").press("End");
  assert.equal(await page.evaluate(() => other.getOptions().zoom), 3);
  assert.equal((await options()).zoom, 1.1, "Globe controls leaked across instances");

  const supportsLoss = await canvas.evaluate(node => {
    const ext = node.getContext("webgl2").getExtension("WEBGL_lose_context");
    if (!ext) return false;
    window.loss = ext;
    ext.loseContext();
    return true;
  });
  if (supportsLoss) {
    await page.waitForFunction(() => earth.status !== "ready");
    await page.evaluate(() => window.loss.restoreContext());
    await page.waitForFunction(() => earth.status === "ready");
    assert.equal((await options()).zoom, 1.1);
  }

  await page.evaluate(() => { earth.destroy(); other.destroy(); });
  assert.equal(await page.locator("section canvas, section img, section button").count(), 0);

  // A new document ensures no previously created WebGL context is reused.
  await page.reload();
  const fallback = await page.evaluate(async () => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : getContext.call(this, type, ...args);
    };
    const { default: Earth } = await import("./src/earth.js");
    window.earth = new Earth("#a");
    await earth.ready;
    return earth.status;
  });
  assert.equal(fallback, "fallback");
  const poster = page.locator("#a img");
  await poster.waitFor({ state: "visible" });
  await poster.evaluate(image => image.decode());
  await page.evaluate(() => earth.destroy());
  assert.deepEqual(errors, []);
  console.log("Browser checks passed", supportsLoss ? "(including context recovery)" : "(loss extension unavailable)");
} finally {
  await browser.close();
}
