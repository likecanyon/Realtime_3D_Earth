# Realtime_3D_Earth

An interactive WebGL2 globe for websites and a live wallpaper for Windows. Earth opens with **China facing the viewer at 105°E, 35°N**. Watch the day–night boundary move across NASA imagery or drag to a different hemisphere. The JavaScript library has **zero runtime dependencies** and needs no build step or API key.

**[Explore the live demo](https://gaozq.tech/Realtime_3D_Earth/)** · [Windows wallpaper](#windows-wallpaper) · [Installation](#installation) · [Configuration](#configuration) · [API](#api) · [Contributing](CONTRIBUTING.md)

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

## Windows wallpaper

**[Download the live ZIP](https://gaozq.tech/Realtime_3D_Earth/downloads/Realtime-3D-Earth-Lively.zip)** · [Download the 4K still](https://gaozq.tech/Realtime_3D_Earth/downloads/Realtime-3D-Earth-4K.jpg) · [Live preview](https://gaozq.tech/Realtime_3D_Earth/wallpaper/)

[![A clean desktop wallpaper showing China at dusk against a field of stars](docs/wallpaper.jpg)](https://gaozq.tech/Realtime_3D_Earth/wallpaper/)

### Live sunlight with Lively Wallpaper

1. Install the free, open-source [Lively Wallpaper](https://www.rocksdanister.com/lively/) for Windows 10 or 11. Use the current version with its WebView2 player.
2. Download **Realtime-3D-Earth-Lively.zip** above. Drag the ZIP directly into Lively and select **Realtime 3D Earth** in the library. Keep the ZIP compressed.
3. Right-click the wallpaper and choose **Customize**. Enter your **Longitude** and **Latitude** using the [same signed coordinates](#choose-a-view) as the demo. Lively saves these values. Leave **Rotation speed** at **0** to keep your location facing you.
4. Adjust globe size, horizontal position, clouds, city lights, atmosphere or stars as desired.

If you imported an older ZIP without coordinate fields, download and import the updated ZIP. The archive starts at 105°E, 35°N. To match a custom website view, enter the same two numbers in Lively.

The ZIP includes the renderer and all four images. It works offline without a local server. At speed **0**, sunlight updates every 30 seconds. At **6 degrees per minute**, the globe completes one rotation per hour. Setting the speed back to 0 restores your chosen coordinates. Try a [fixed view over Sydney](https://gaozq.tech/Realtime_3D_Earth/wallpaper/?longitude=151.2093&latitude=-33.8688) or [rotate from New York](https://gaozq.tech/Realtime_3D_Earth/wallpaper/?longitude=-74.006&latitude=40.7128&speed=6).

### Static background without an app

Save the **3840 × 2160 JPG** above. In File Explorer, right-click the image and choose **Set as desktop background**. The still captures dusk over China. Both downloads are also available from **Wallpaper** in the demo.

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
| [tests/](tests/) and [docs/](docs/) | Tests and browser screenshots, including the [embed dialog](docs/embed.jpg) |

## Development and deployment

Run `node --test tests/*.test.js` with Node.js 22 or newer. See [CONTRIBUTING.md](CONTRIBUTING.md) for browser checks and contribution guidelines. GitHub Pages publishes the repository root on each push to `main`. The site is static and uses relative asset paths.

## License and credits

Original code is available under the [MIT license](LICENSE). Imagery by **NASA Earth Observatory**. See [CREDITS.md](CREDITS.md) for the original globe, image authors, third-party terms and attribution guidance.
