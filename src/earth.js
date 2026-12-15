import { createRenderer } from './renderer.js';
import { defaults, configure, clamp, wrap } from './options.js';
import { bindInteraction } from './interaction.js';
import { createToolbar } from './toolbar.js';

export { sunPosition } from './sun.js';

const maps = {
  day: new URL('../assets/day.webp', import.meta.url).href,
  night: new URL('../assets/night.webp', import.meta.url).href,
  clouds: new URL('../assets/clouds.webp', import.meta.url).href,
  poster: new URL('../assets/poster.webp', import.meta.url).href,
};

/**
 * A transparent globe that fills its host. Give the host a nonzero height.
 * @example
 * const globe = new Earth('#globe', { showControls: true });
 * await globe.ready;
 * globe.setOptions({ clouds: 0.5 });
 */
export class Earth extends EventTarget {
  #root = document.createElement('div');
  #canvas = document.createElement('canvas');
  #poster = new Image();
  #motion = matchMedia('(prefers-reduced-motion: reduce)');
  #events = new AbortController();
  #input;
  #interaction;
  #toolbar;
  #renderer;
  #options;
  #initialZoom;
  #followMotion;
  #resize;
  #observer;
  #visible = true;
  #frame = 0;
  #timer = 0;
  #last = 0;
  #generation = 0;
  #status = 'loading';

  constructor(target, options = {}) {
    super();
    const host = typeof target === 'string' ? document.querySelector(target) : target;
    if (!(host instanceof Element)) throw new TypeError('Expected an Earth host element or selector');
    this.#followMotion = !Object.hasOwn(options, 'autoRotate');
    this.#options = configure(defaults, { autoRotate: !this.#motion.matches, ...options });
    this.#initialZoom = this.#options.zoom;

    const canvas = this.#canvas;
    this.#root.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate';
    this.#poster.src = maps.poster;
    this.#poster.alt = 'Earth seen from space. Imagery by NASA Earth Observatory.';
    this.#poster.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none';
    canvas.style.cssText = 'display:block;width:100%;height:100%;outline-offset:-3px';

    this.#root.append(this.#poster, canvas);
    host.append(this.#root);
    this.#syncUI();

    const { signal } = this.#events;
    this.#motion.addEventListener('change', () => {
      this.#interaction?.stop();
      if (this.#followMotion) {
        this.#options.autoRotate = !this.#motion.matches;
        this.#syncUI();
        this.dispatchEvent(new Event('change'));
      }
      this.#redraw();
    }, { signal });

    this.#resize = new ResizeObserver(this.#size);
    this.#resize.observe(this.#root);
    this.#observer = new IntersectionObserver(([entry]) => {
      this.#visible = entry.isIntersecting;
      this.#redraw();
    });
    this.#observer.observe(this.#root);
    document.addEventListener('visibilitychange', this.#redraw, { signal });
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      this.#generation++;
      this.#renderer = null;
      this.#setStatus('fallback');
    }, { signal });
    canvas.addEventListener('webglcontextrestored', () => {
      this.ready = this.#init();
    }, { signal });
    this.ready = this.#init();
  }

  get status() { return this.#status; }
  getOptions() { return { ...this.#options }; }

  /** Patch the current view without recompiling shaders or reloading textures. */
  setOptions(patch) {
    if (this.#status === 'destroyed') throw new Error('Earth has been destroyed');
    const old = this.#options;
    this.#options = configure(old, patch);
    if ('autoRotate' in patch) this.#followMotion = false;
    if ('longitude' in patch || 'latitude' in patch || 'autoRotate' in patch || !this.#options.inertia) {
      this.#interaction?.stop();
    }
    if (Object.keys(patch).some(key => key !== 'longitude' && key !== 'latitude')) this.#syncUI();
    if (this.#options.maxPixelRatio !== old.maxPixelRatio) this.#size();
    this.#redraw();
    this.dispatchEvent(new Event('change'));
  }

  pause() { this.setOptions({ autoRotate: false }); }
  resume() { this.setOptions({ autoRotate: true }); }
  resetZoom() { this.setOptions({ zoom: this.#initialZoom }); }

  /** Release GPU objects, observers, timers and listeners, leaving the host intact. */
  destroy() {
    if (this.#status === 'destroyed') return;
    this.#generation++;
    this.#events.abort();
    this.#input?.abort();
    this.#observer.disconnect();
    this.#resize.disconnect();
    this.#cancel();
    this.#renderer?.dispose();
    this.#renderer = null;
    this.#root.remove();
    this.#status = 'destroyed';
  }

  async #init() {
    const generation = ++this.#generation;
    try {
      const renderer = await createRenderer(this.#canvas, maps);
      if (generation !== this.#generation) {
        renderer.dispose();
        return;
      }
      this.#renderer = renderer;
      this.#size();
      this.#setStatus('ready');
    } catch (error) {
      if (generation !== this.#generation) return;
      console.warn('Displaying the static Earth.', error);
      this.#setStatus('fallback');
    }
  }

  #setStatus(status) {
    this.#status = status;
    this.#syncUI();
    this.#redraw();
    this.dispatchEvent(new Event('statuschange'));
  }

  #syncUI() {
    const options = this.#options;
    const ready = this.#status === 'ready';
    const enabled = ready && options.interactive;
    const canvas = this.#canvas;
    this.#root.style.background = options.background;
    const dx = (options.centerX - 0.5) * 100;
    const dy = (options.centerY - 0.5) * 100;
    this.#poster.style.transform = `translate(${dx}%, ${dy}%) scale(${options.zoom * options.size / 0.91})`;
    this.#poster.style.visibility = ready ? 'hidden' : 'visible';
    canvas.style.visibility = ready ? 'visible' : 'hidden';
    canvas.tabIndex = enabled ? 0 : -1;
    canvas.setAttribute('aria-label', enabled
      ? 'Earth. Drag or use arrow keys to rotate, plus and minus to zoom, space to pause.'
      : 'Earth seen from space');
    canvas.style.pointerEvents = enabled ? 'auto' : 'none';
    canvas.style.touchAction = enabled ? 'none' : 'auto';
    if (enabled && !this.#input) {
      canvas.style.cursor = 'grab';
      this.#input = new AbortController();
      this.#interaction = bindInteraction(canvas, this, this.#input.signal, this.#motion, this.#redraw);
    } else if (!enabled && this.#input) {
      this.#input.abort();
      this.#input = this.#interaction = null;
    }
    if (ready && options.showControls) {
      this.#toolbar ??= createToolbar(this.#root, this);
      this.#toolbar.update(options);
    } else {
      this.#toolbar?.remove();
      this.#toolbar = null;
    }
  }

  #size = () => {
    const canvas = this.#canvas;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    // Cap the longest side and total area on high-density and ultra-wide screens.
    const ratio = Math.min(devicePixelRatio, this.#options.maxPixelRatio,
      4096 / Math.max(w, h), Math.sqrt(4194304 / (w * h)));
    const width = Math.max(1, Math.round(w * ratio));
    const height = Math.max(1, Math.round(h * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      this.#redraw();
    }
  };

  #cancel() {
    cancelAnimationFrame(this.#frame);
    clearTimeout(this.#timer);
    this.#frame = this.#timer = 0;
  }

  #redraw = () => {
    this.#cancel();
    if (!this.#renderer || !this.#visible || document.hidden) return;
    this.#last = 0;
    this.#frame = requestAnimationFrame(this.#tick);
  };

  #tick = now => {
    const options = this.#options;
    const input = this.#interaction;
    const rotating = options.autoRotate && options.rotationSpeed !== 0;
    if (!input?.dragging && (rotating || input?.moving)) {
      this.#frame = requestAnimationFrame(this.#tick);
    } else if (options.time === null) {
      // With a stationary camera only the solar direction changes.
      this.#timer = setTimeout(this.#redraw, 30000);
    }
    const elapsed = this.#last ? (now - this.#last) / 1000 : 0;
    const interval = 1 / options.fps;
    if (this.#last && elapsed < interval - 0.0005) return;
    const dt = Math.min(Math.max(0.25, interval), elapsed);
    this.#last = now;
    if (input?.moving) {
      const { x, y } = input.drift(dt);
      options.longitude = wrap(options.longitude + x);
      options.latitude = clamp(options.latitude + y, -90, 90);
    } else if (!input?.dragging && rotating) {
      options.longitude = wrap(options.longitude + options.rotationSpeed * dt);
    }
    this.#renderer.draw({ ...options, time: options.time ?? Date.now() });
  };
}

export default Earth;
