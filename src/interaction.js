import { clamp } from './options.js';

// Store input in CSS pixels. Velocity is in degrees per second and is integrated
// by the same clock as automatic rotation, independent of pointer event rate.
export function bindInteraction(canvas, earth, signal, motion, redraw) {
  const pointers = new Map();
  let vx = 0, vy = 0;
  const stop = () => { vx = vy = 0; };
  const distance = () => {
    const [a, b] = pointers.values();
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  };

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointers.size >= 2) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
    canvas.style.cursor = 'grabbing';
    stop();
    redraw();
  }, { signal });

  canvas.addEventListener('pointermove', event => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    const { longitude, latitude, zoom, size } = earth.getOptions();
    if (pointers.size === 2) {
      const previous = distance();
      pointers.set(event.pointerId, event);
      if (previous > 1) earth.setOptions({ zoom: zoom * distance() / previous });
      return;
    }

    pointers.set(event.pointerId, event);
    const diameter = size * zoom * Math.min(canvas.clientWidth, canvas.clientHeight);
    const scale = 125 / Math.max(1, diameter);
    const dx = (last.clientX - event.clientX) * scale;
    const dy = (event.clientY - last.clientY) * scale;
    const dt = Math.max(8, event.timeStamp - last.timeStamp) / 1000;
    earth.setOptions({ longitude: longitude + dx, latitude: latitude + dy });
    vx = clamp(dx / dt, -200, 200);
    vy = clamp(dy / dt, -200, 200);
  }, { signal });

  function release(event) {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    pointers.delete(event.pointerId);
    if (pointers.size) return;
    canvas.style.cursor = 'grab';
    if (event.type !== 'pointerup' || event.timeStamp - last.timeStamp > 80 ||
        !earth.getOptions().inertia || motion.matches) stop();
    redraw();
  }

  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, release, { signal });
  }
  canvas.addEventListener('wheel', event => {
    const { zoom, wheelZoom } = earth.getOptions();
    if (!wheelZoom || event.ctrlKey) return;
    event.preventDefault();
    const unit = event.deltaMode === 0 ? 1 : event.deltaMode === 1 ? 16 : canvas.clientHeight;
    earth.setOptions({ zoom: zoom * Math.exp(clamp(-event.deltaY * unit * 0.0015, -1, 1)) });
  }, { signal, passive: false });

  canvas.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const { longitude, latitude, zoom, autoRotate } = earth.getOptions();
    const step = event.shiftKey ? 1 : 10;
    switch (event.key) {
      case 'ArrowRight': earth.setOptions({ longitude: longitude - step }); break;
      case 'ArrowLeft': earth.setOptions({ longitude: longitude + step }); break;
      case 'ArrowDown': earth.setOptions({ latitude: latitude + step }); break;
      case 'ArrowUp': earth.setOptions({ latitude: latitude - step }); break;
      case ' ': if (!event.repeat) earth.setOptions({ autoRotate: !autoRotate }); break;
      case '+': case '=': earth.setOptions({ zoom: zoom + 0.1 }); break;
      case '-': earth.setOptions({ zoom: zoom - 0.1 }); break;
      case 'Home': earth.resetZoom(); break;
      default: return;
    }
    event.preventDefault();
  }, { signal });

  return {
    get dragging() { return pointers.size > 0; },
    get moving() { return !!(vx || vy) && !pointers.size; },
    stop,
    drift(dt) {
      const decay = Math.exp(-dt / 0.28);
      const factor = 0.28 * (1 - decay);
      const delta = { x: vx * factor, y: vy * factor };
      vx *= decay;
      vy *= decay;
      if (Math.abs(vx) + Math.abs(vy) < 0.25) stop();
      return delta;
    },
  };
}
