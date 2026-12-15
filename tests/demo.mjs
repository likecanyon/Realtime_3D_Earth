// Exercise the public demo, including both generated snippets on a different origin.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = (process.env.BASE_URL || 'http://localhost:8000/').replace(/\/?$/, '/');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--enable-unsafe-swiftshader'],
});

try {
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  const errors = [];
  context.on('weberror', error => errors.push(error.error().message));
  const response = await page.goto(base);
  assert.equal(response.status(), 200);
  await page.click('#wallpaper');
  const wallpaper = page.locator('#wallpaper-dialog');
  assert.ok(await wallpaper.isVisible());
  assert.equal(await wallpaper.locator('a[download]').count(), 2);
  assert.equal(await wallpaper.locator('.wallpaper-preview').getAttribute('href'), './wallpaper/');
  await page.click('#close-wallpaper');
  await page.click('#rotation');
  assert.equal(await page.getAttribute('#rotation', 'title'), 'Resume rotation');
  await page.fill('#zoom', '150');
  await page.fill('#light', '75');
  await page.fill('#speed', '2');
  await page.click('#cityLights');
  await page.click('#embed');
  for (const mode of ['globe', 'background']) {
    await page.check(`[value="${mode}"]`);
    const code = await page.textContent('#snippet');
    assert.match(code, /sunlight: 0\.75/);
    assert.match(code, /cityLights: 0/);
    assert.match(code, /zoom: 1\.5, rotationSpeed: 3,/);
    assert.match(code, /autoRotate: false/);
    await page.click('#copy');
    await page.getByText('Copied', { exact: true }).waitFor();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(copied.replaceAll('\r\n', '\n'), code);

    // Verify the published snippet across origins. Local servers need no CORS setup.
    const nested = await context.newPage();
    nested.on('console', msg => { if (msg.type() === 'error' || msg.type() === 'warning') console.log(msg.text()); });
    nested.on('pageerror', error => console.log(error.message));
    const host = base.startsWith('https://') ? 'https://example.org/host.html' : new URL('host.html', base).href;
    const html = base.startsWith('https://') ? code
      : code.replace('https://gaozq.tech/Realtime_3D_Earth/', base);
    await nested.route(host, route => route.fulfill({
      contentType: 'text/html', body: '<!doctype html>' + html,
    }));
    await nested.goto(host);
    const canvas = nested.locator('#earth canvas');
    await canvas.waitFor({ state: 'visible', timeout: 20_000 });
    assert.ok((await canvas.boundingBox()).height > 200);
    assert.equal(await canvas.getAttribute('tabindex'), mode === 'globe' ? '0' : '-1');
    assert.equal(await nested.locator('input[type=range]').count(), mode === 'globe' ? 1 : 0);
    await nested.close();
  }
  await page.keyboard.press('Escape');
  await page.click('#zoom-value');
  assert.equal(await page.textContent('#zoom-value'), '100%');
  await page.locator('#earth canvas').press('ArrowRight');
  await page.click('#reset-view');
  await page.click('#embed');
  assert.match(await page.textContent('#snippet'), /longitude: 105\.00, latitude: 35\.00/);
  await page.keyboard.press('Escape');
  await page.click('#reset');
  assert.equal(await page.textContent('#light-value'), '100%');
  assert.ok(await page.isChecked('#cityLights'));
  await page.click('#panel-toggle');
  assert.ok(await page.isHidden('#panel'));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#panel-toggle');
  assert.ok(await page.isVisible('#panel'));
  const bounds = await page.locator('#bounds').boundingBox();
  const settings = await page.locator('#settings').boundingBox();
  assert.ok(bounds.y + bounds.height <= settings.y);
  await page.click('#clouds');
  await page.click('#panel-toggle');
  await page.click('#embed');
  assert.match(await page.textContent('#snippet'), /clouds: 0/);
  await page.click('#close');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.locator('#rotation').waitFor();
  assert.equal(await page.getAttribute('#rotation', 'title'), 'Resume rotation');
  await page.click('#embed');
  assert.match(await page.textContent('#snippet'), /longitude: 105\.00, latitude: 35\.00/);
  await page.goto(new URL('wallpaper/', base).href);
  const globe = page.locator('#earth canvas');
  await globe.waitFor({ state: 'visible' });
  assert.equal(await globe.getAttribute('tabindex'), '-1');
  assert.equal(await page.locator('button, a, input').count(), 0);
  await page.evaluate(() => {
    window.livelyPropertyListener('stars', false);
    window.livelyPropertyListener('size', 50);
    window.livelyPropertyListener('speed', 6);
    window.livelyWallpaperPlaybackChanged('{"IsPaused":true}');
  });
  assert.ok(await page.isHidden('#stars'));
  const paused = await globe.screenshot();
  await page.evaluate(() => window.livelyWallpaperPlaybackChanged({ IsPaused: false }));
  await page.evaluate(() => window.livelyPropertyListener('size', 80));
  assert.ok(!paused.equals(await globe.screenshot()), 'Wallpaper size must update after resuming');
  assert.deepEqual(errors, []);
  console.log('Demo, clipboard, responsive settings, reduced motion, both embeds and wallpaper passed.');
} finally {
  await browser.close();
}
