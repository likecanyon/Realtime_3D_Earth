# Realtime_3D_Earth

An interactive WebGL2 globe for websites and a live wallpaper for Windows. Earth opens with **China facing the viewer at 105°E, 35°N**. Watch the day–night boundary move across NASA imagery or drag to a different hemisphere. The JavaScript library has **zero runtime dependencies** and needs no build step or API key.

**[Explore the live demo](https://gaozq.tech/Realtime_3D_Earth/)** · [Windows Live Wallpaper](#windows-live-wallpaper) · [Installation](#installation) · [Configuration](#configuration) · [API](#api) · [Contributing](CONTRIBUTING.md)

[![China at dusk with city lights across East Asia and the globe settings open](docs/earth.jpg)](https://gaozq.tech/Realtime_3D_Earth/)

The Sun follows the device's UTC clock. Daytime color, cloud cover and city lights come from historical [NASA Earth Observatory composites](CREDITS.md). Dragging moves the camera independently of the Sun. Pausing rotation keeps sunrise and sunset moving.

## Choose a view

Open **Globe settings**, enter **Longitude** and **Latitude** in decimal degrees, then select **Go**. The camera centers on that location and stops rotating. Sunlight continues to follow UTC. Copy the page URL to bookmark or share the view, or select **Embed** to use it on your website.

| Location | Longitude (−180 to 180) | Latitude (−90 to 90) |
| --- | ---: | ---: |
| [China · default](https://gaozq.tech/Realtime_3D_Earth/?longitude=105&latitude=35) | 105 | 35 |
| [New York City](https://gaozq.tech/Realtime_3D_Earth/?longitude=-74.006&latitude=40.7128) | −74.006 | 40.7128 |
| [Sydney](https://gaozq.tech/Realtime_3D_Earth/?longitude=151.2093&latitude=-33.8688) | 151.2093 | −33.8688 |

Use negative longitude for west and negative latitude for south. **Reset view** returns to your selected coordinates at 100% zoom. **Reset settings** clears the selection and restores the default view over China. A fresh visit without coordinates starts rotating from China unless reduced motion is enabled.

<a name="windows-wallpaper"></a>

## Windows Live Wallpaper

**[Download the Lively ZIP](https://gaozq.tech/Realtime_3D_Earth/downloads/Realtime-3D-Earth-Lively.zip)** · [Live preview](https://gaozq.tech/Realtime_3D_Earth/wallpaper/) · [4K still image](https://gaozq.tech/Realtime_3D_Earth/downloads/Realtime-3D-Earth-4K.jpg)

<a href="https://gaozq.tech/Realtime_3D_Earth/wallpaper/?speed=60">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/wallpaper.jpg">
    <img src="docs/wallpaper-rotation.webp" width="960" alt="Earth rotating from dusk over China past the Pacific, the Americas, Europe and Africa, with city lights on the night side">
  </picture>
</a>

*Accelerated preview · One rotation in 11 seconds.* [Try the fastest wallpaper setting](https://gaozq.tech/Realtime_3D_Earth/wallpaper/?speed=60) for one rotation every six minutes.

<a href="https://gaozq.tech/Realtime_3D_Earth/docs/wallpaper-sunlight.webp">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/wallpaper.jpg">
    <img src="docs/wallpaper-sunlight.webp" width="960" alt="A day over China with the globe held still as city lights appear at dusk and fade at sunrise">
  </picture>
</a>

*Accelerated preview · 24 hours of sunlight in 10 seconds.* The [default wallpaper](https://gaozq.tech/Realtime_3D_Earth/wallpaper/) keeps China in view while sunlight follows your PC's clock.

<a name="live-sunlight-with-lively-wallpaper"></a>

### Install Lively and import Earth

1. Install [Lively Wallpaper](https://livelywallpaper.net/) for Windows 10 or 11 from the Microsoft Store or download the `.exe` under **Assets** on the [official release page](https://github.com/lively-community/lively/releases/latest). Open Lively from the Start menu.
2. Download [Realtime-3D-Earth-Lively.zip](https://gaozq.tech/Realtime_3D_Earth/downloads/Realtime-3D-Earth-Lively.zip) and drag it directly into Lively's **Library**. **Keep the ZIP compressed.**
3. Select **Realtime 3D Earth** in the library to apply it. The wallpaper opens over China. Lively's WebView2 player loads the renderer and imagery from the package, so it works offline.

### Choose one or more monitors

With one monitor, you can [skip to customization](#customize-your-view). For multiple monitors, click the **numbered monitor icon** next to **+** in Lively's top bar and open **Placement Method**.

| Placement | Result |
| --- | --- |
| **Screen** | Select a numbered display, then apply Earth from the library to that screen alone. |
| **Span** | One wide scene stretches across the desktop. The globe can cross the gap between monitors. |
| **Duplicate** | Each screen gets a complete globe. Choose this if Earth only appears on your laptop. Windows can keep the desktop extended. |

### Customize your view

Right-click **Realtime 3D Earth** in the library and choose **Customise**. You can also click the **palette icon** below the monitor previews to [open the controls for the active wallpaper](docs/lively-palette.jpg).

<p align="center">
  <a href="docs/lively-displays.jpg"><img src="docs/lively-displays.jpg" width="400" alt="Lively showing three numbered screens with Duplicate selected on the right"></a>
  <a href="docs/lively-customise.jpg"><img src="docs/lively-customise.jpg" width="400" alt="Earth’s customization panel with coordinates, three sliders and four visual effects"></a>
</p>

*[Lively Wallpaper 2.2.1.0](https://github.com/lively-community/lively/releases/tag/v2.2.1.0) with Chinese menus. The first screenshot shows **Duplicate** (复制) on three screens. The second shows **Customise** (自定义) with a smaller globe shifted to the right.*

To keep a city facing you, set **Rotation speed** to **0** and enter its [coordinates](#choose-a-view) as decimal numbers. For [Sydney](https://gaozq.tech/Realtime_3D_Earth/wallpaper/?longitude=151.2093&latitude=-33.8688), enter `151.2093` for longitude and `-33.8688` for latitude. Lively saves your settings.

| Control (default) | How to use it |
| --- | --- |
| Longitude (105) | Enter −180 to 180. Use negative numbers for west. |
| Latitude (35) | Enter −90 to 90. Use negative numbers for south. |
| Rotation speed (0°/min) | Choose 0–60° per minute. At 6°/min, one turn takes an hour. Return to 0 to restore your chosen view. |
| Globe size (80%) | Set the diameter to 35–90% of the shorter screen dimension. |
| Horizontal position (50%) | Move the globe from 20% to 80% across the screen. Try 70% to leave room for icons on the left. |
| Visual effects (all on) | Toggle **Clouds**, **City lights**, **Atmosphere** (the blue glow) and **Stars** independently. |

If the coordinate fields are missing, import the latest wallpaper ZIP and select the new library entry.

### Live sunlight and performance

The Sun follows your PC's UTC clock. Sunrise and sunset follow the current time, while cloud cover and city lights come from [historical NASA imagery](CREDITS.md).

- **Fixed view** — At speed **0**, the wallpaper refreshes sunlight every **30 seconds** while active. This saves GPU work and keeps sunrise and sunset moving.
- **Rotating view** — At any speed above zero, the wallpaper targets **20 frames per second** and recalculates sunlight on each frame. [Preview rotation from New York at 6°/min](https://gaozq.tech/Realtime_3D_Earth/wallpaper/?longitude=-74.006&latitude=40.7128&speed=6).
- **Paused in Lively** — Both rotation and sunlight stop. On resume, lighting catches up to the current time. In **Settings → Performance**, you can [pause playback](https://github.com/lively-community/lively/wiki/Performance) during full-screen games or while on battery power.

### Static background without an app

Save the [3840 × 2160 JPG of China at dusk](https://gaozq.tech/Realtime_3D_Earth/downloads/Realtime-3D-Earth-4K.jpg). In File Explorer, right-click the image and choose **Set as desktop background**. Both downloads are also available from **Wallpaper** in the demo.

## Installation

### Use the hosted module

Paste this into an HTML page served over HTTP or HTTPS. Give the host a height and the globe will follow its size.

```html
<div id="earth" style="width:100%;height:min(80vw, 540px)"></div>
<script type="module">
  import Earth from "https://gaozq.tech/Realtime_3D_Earth/src/earth.js";
  const earth = new Earth("#earth", { showControls: true });
</script>
```

For a custom starting view, open the [demo](https://gaozq.tech/Realtime_3D_Earth/), adjust the camera and settings, and choose **Embed**. The snippet captures the current camera angles and appearance. The star field and site navigation belong to the demo.

### Self-host the library

The hosted URL follows `main`. For a pinned version or an offline installation, download a specific commit or clone the repository and keep `src/` and `assets/` together.

```sh
git clone https://github.com/likecanyon/Realtime_3D_Earth.git
cd Realtime_3D_Earth
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8000/). For your own site, copy both directories under `vendor/earth/` and change the import to `./vendor/earth/src/earth.js`. Textures resolve relative to the module, so the same files work under a project subdirectory. Keep the [license](LICENSE) and [credits](CREDITS.md) with your distribution.

## Usage

### Center on a location

Use `longitude` and `latitude` to select a geographic location. The separate `centerX` and `centerY` options position the globe within its container.

```js
import Earth from "./src/earth.js";

const earth = new Earth("#earth", {
  longitude: -74.006,
  latitude: 40.7128,
  autoRotate: false
});

// Move the same globe to Sydney.
earth.setOptions({ longitude: 151.2093, latitude: -33.8688 });
```

### Full-width background

Position the globe independently of the text. The host lets clicks and scroll gestures pass through to the page.

```html
<section style="position:relative;min-height:75vh;background:#040915;color:white">
  <div id="sky" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none"></div>
  <h1 style="position:relative;padding:8vw">Our planet</h1>
</section>
<script type="module">
  import Earth from "./src/earth.js";

  new Earth("#sky", {
    interactive: false,
    centerX: 0.78,
    size: 1.2,
    rotationSpeed: 0.6,
    maxPixelRatio: 1.5
  });
</script>
```

### Reproduce a moment in time

```js
import Earth, { sunPosition } from "./src/earth.js";

const time = Date.UTC(2026, 5, 21, 12);
const earth = new Earth("#earth", {
  ...sunPosition(time),
  time,
  autoRotate: false,
  clouds: 0.6
});

await earth.ready;
console.log(earth.status);
earth.setOptions({ time: null }); // Return to the live Sun.
earth.resume();
```

### Interact with the globe

| Input | Action |
| --- | --- |
| Drag with a mouse or one finger | Move the camera, then release to coast |
| Pinch with two fingers | Zoom |
| Mouse wheel | Zoom when `wheelZoom` is enabled |
| Arrow keys with the canvas focused | Rotate by 10°, or 1° with Shift |
| Space | Pause or resume automatic rotation |
| + / − / Home | Zoom in, zoom out or restore the initial zoom |

The optional toolbar includes pause, a zoom slider and a percentage button that resets zoom. The demo adds a view reset, fullscreen where available, a UTC clock and layer settings. **1.0×** in the demo means one orbit in four minutes.

<p align="center">
  <img src="docs/mobile.jpg" width="29%" alt="Touch view with zoom and rotation controls">
  <img src="docs/settings.jpg" width="29%" alt="Mobile settings sheet with the globe visible above it">
</p>

## Configuration

Pass any of the following options to the constructor or `earth.setOptions()`. Unknown names and invalid types throw before the update takes effect.

| Option | Default | Meaning |
| --- | --- | --- |
| `longitude`, `latitude` | `105`, `35` | Geographic center in degrees east and north, initially over China. Longitude wraps and latitude is clamped to ±90°. |
| `centerX`, `centerY` | `0.5`, `0.5` | Screen position as fractions of host width and height from the top left. |
| `size` | `0.88` | Positive diameter as a fraction of the shorter host side at zoom 1. |
| `zoom` | `1` | Magnification, clamped to the zoom limits. |
| `minZoom`, `maxZoom` | `0.5`, `3` | Positive lower and upper limits, with the maximum greater than the minimum. |
| `autoRotate` | `true`* | Move the camera automatically. |
| `rotationSpeed` | `1.5` | Degrees per second. A negative value reverses the direction. |
| `time` | `null` | UTC Unix timestamp in milliseconds, or `null` for the system clock. |
| `sunlight` | `1` | Sunlit surface brightness from 0 to 2. |
| `clouds` | `1` | Cloud strength from 0 to 2. |
| `cityLights` | `1` | Nighttime light intensity from 0 to 2. |
| `atmosphere` | `1` | Atmospheric glow from 0 to 2. |
| `background` | `"transparent"` | CSS background for the internal wrapper. |
| `interactive` | `true` | Enable drag, pinch and keyboard input on the canvas. |
| `inertia` | `true`* | Allow motion to decay after a drag. |
| `wheelZoom` | `false` | Capture scrolling over an interactive canvas for zoom. |
| `showControls` | `false` | Display the built-in toolbar. |
| `fps` | `30` | Target frame rate during rotation and coasting, from 1 to 120. |
| `maxPixelRatio` | `2` | Positive limit on rendering resolution relative to CSS pixels. |

\* Reduced-motion preferences disable inertia and default to paused rotation. Explicit rotation options and the play button override the rotation preference.

## API

`Earth` is both the default export and a named export. Each instance is an independent `EventTarget`.

| Member | Behavior |
| --- | --- |
| `new Earth(target, options?)` | Append a globe to an element or the first element matching a CSS selector. |
| `earth.ready` | Promise that settles after initialization. Check `status` for the result. |
| `earth.status` | `"loading"`, `"ready"`, `"fallback"` or `"destroyed"`. |
| `earth.getOptions()` | Snapshot including the current camera orientation. |
| `earth.setOptions(patch)` | Apply a partial update and request a redraw. |
| `earth.pause()` / `earth.resume()` | Stop rotation and coasting, or resume at the current speed. |
| `earth.resetZoom()` | Restore the initial magnification within the current limits. |
| `earth.destroy()` | Remove the globe and release GPU resources, observers and timers. Safe to call twice. |
| `sunPosition(time?)` | Named export returning the subsolar point as `{ longitude, latitude }` in degrees. Defaults to now. |

Listen for `change` to synchronize external controls after input or explicit updates. Automatic animation frames do not emit this event. Listen for `statuschange` when the renderer starts, falls back or recovers.

```js
earth.addEventListener("change", () => {
  const { zoom } = earth.getOptions();
  document.querySelector("#zoom-label").textContent = Math.round(zoom * 100) + "%";
});
```

## Rendering and compatibility

The fragment shader projects three 2048 × 1024 WebP maps onto an orthographic sphere. It blends daylight with city lights through twilight, adds ocean reflections and draws an atmospheric rim. The [solar calculation](src/sun.js) uses the U.S. Naval Observatory approximation.

- The renderer skips offscreen and hidden instances. A stationary camera refreshes live sunlight every 30 seconds. A stationary globe with fixed time redraws only when needed.
- The drawing buffer is limited to 4,194,304 pixels and 4,096 pixels on either side. Zoom changes shader parameters without reallocating the buffer.
- Modern browsers need ES modules, WebP, ResizeObserver and IntersectionObserver. Without WebGL2 or if a map fails to load, a static poster replaces the interactive globe. Context restoration automatically rebuilds the renderer.
- If you host the module on another origin, enable CORS for both JavaScript and imagery. Load modules through a web server because browsers can block imports from `file://`.

## Project structure

| Path | Purpose |
| --- | --- |
| [src/earth.js](src/earth.js) | Public API, lifecycle and frame scheduling |
| [src/renderer.js](src/renderer.js) and [src/sun.js](src/sun.js) | Shaders, GPU resources and solar coordinates |
| [src/options.js](src/options.js), [src/interaction.js](src/interaction.js), [src/toolbar.js](src/toolbar.js) | Validation, input and optional controls |
| [assets/](assets/) | Local NASA maps and fallback poster |
| [index.html](index.html) and [demo/](demo/) | Full-screen demo, star field and embed generator |
| [wallpaper/](wallpaper/) and [downloads/](downloads/) | Desktop view, Lively settings, offline ZIP and 4K image |
| [tools/package_wallpaper.py](tools/package_wallpaper.py) | Rebuild the Lively ZIP using the Python standard library |
| [tests/](tests/) and [docs/](docs/) | Tests and screenshots of the browser demo, [embed dialog](docs/embed.jpg) and Windows wallpaper controls |

## Development and deployment

Run `node --test tests/*.test.js` with Node.js 22 or newer. See [CONTRIBUTING.md](CONTRIBUTING.md) for browser checks and contribution guidelines. GitHub Pages publishes the repository root on each push to `main`. The site is static and uses relative asset paths.

## License and credits

Original code is available under the [MIT license](LICENSE). Imagery by **NASA Earth Observatory**. See [CREDITS.md](CREDITS.md) for the original globe, image authors, third-party terms and attribution guidance.
