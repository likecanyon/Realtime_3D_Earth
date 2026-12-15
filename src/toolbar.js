// Optional controls live inside the host and require no external stylesheet.
export function createToolbar(host, earth) {
  const bar = document.createElement('div');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Globe controls');
  bar.style.cssText = 'position:absolute;bottom:10px;left:50%;transform:translateX(-50%);display:flex;align-items:center;width:min(300px,95%);background:#09121fe6;border:1px solid #ffffff30;border-radius:24px;color:white;font:14px system-ui,sans-serif;padding:3px;box-sizing:border-box';
  host.append(bar);

  function button(label, text, run) {
    const el = document.createElement('button');
    el.type = 'button';
    el.title = label;
    el.setAttribute('aria-label', label);
    el.textContent = text;
    el.style.cssText = 'background:none;color:inherit;cursor:pointer;border:none;min-width:0;padding:0 4px;width:40px;height:38px;font:inherit';
    el.addEventListener('click', run);
    bar.append(el);
    return el;
  }

  const toggle = button('Pause rotation', '', () => earth.getOptions().autoRotate ? earth.pause() : earth.resume());
  const out = button('Zoom out', '−', () => earth.setOptions({ zoom: earth.getOptions().zoom - 0.1 }));
  const range = document.createElement('input');
  range.type = 'range';
  range.step = 'any';
  range.setAttribute('aria-label', 'Zoom');
  range.style.cssText = 'min-width:0;flex:1;accent-color:#66dafe;cursor:pointer';
  range.addEventListener('input', () => earth.setOptions({ zoom: range.valueAsNumber }));
  bar.append(range);
  const plus = button('Zoom in', '+', () => earth.setOptions({ zoom: earth.getOptions().zoom + 0.1 }));
  const reset = button('Reset zoom', '', () => earth.resetZoom());
  reset.style.width = '56px';
  return {
    remove: () => bar.remove(),
    update({ autoRotate, zoom, minZoom, maxZoom }) {
      toggle.textContent = autoRotate ? 'Ⅱ' : '▶';
      toggle.title = autoRotate ? 'Pause rotation' : 'Resume rotation';
      toggle.setAttribute('aria-label', toggle.title);
      range.min = minZoom;
      range.max = maxZoom;
      range.value = zoom;
      out.disabled = zoom <= minZoom;
      plus.disabled = zoom >= maxZoom;
      reset.textContent = Math.round(zoom * 100) + '%';
      range.setAttribute('aria-valuetext', reset.textContent);
    },
  };
}
