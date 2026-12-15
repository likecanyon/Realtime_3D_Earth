import Earth from '../src/earth.js';
import { paintSky } from './stars.js';
import { bindEmbed } from './embed.js';
import { parseCoordinate, readView } from './coordinates.js';

const $ = selector => document.querySelector(selector);
const compact = matchMedia('(max-width: 1000px), (max-height: 640px)');

// Keep the opening camera independent of the Sun and shared with embeds.
const earth = new Earth('#earth', { wheelZoom: true });
const original = earth.getOptions();
const layers = ['clouds', 'cityLights', 'atmosphere'];
const coordinateForm = $('#coordinates');
let selectedView = readView(new URLSearchParams(location.search));

function showView(view) {
  for (const field of coordinateForm.querySelectorAll('input')) {
    field.value = view[field.name];
    field.setCustomValidity('');
  }
  const preview = $('.wallpaper-preview');
  const note = $('#wallpaper-coordinates');
  preview.href = selectedView ? './wallpaper/?' + new URLSearchParams(selectedView) : './wallpaper/';
  note.hidden = !selectedView;
  note.textContent = `To match the preview, enter longitude ${view.longitude}° and latitude ${view.latitude}°. The ZIP starts over China.`;
}

function saveView(view) {
  selectedView = view;
  const url = new URL(location.href);
  for (const axis of ['longitude', 'latitude']) {
    if (view) url.searchParams.set(axis, view[axis]);
    else url.searchParams.delete(axis);
  }
  history.replaceState(null, '', url);
  showView(view ?? original);
}

if (selectedView) earth.setOptions({ ...selectedView, autoRotate: false });
showView(selectedView ?? original);

coordinateForm.addEventListener('input', event => event.target.setCustomValidity(''));
coordinateForm.addEventListener('submit', event => {
  event.preventDefault();
  const view = {};
  for (const field of coordinateForm.querySelectorAll('input')) {
    const value = parseCoordinate(field.name, field.value);
    if (value === null) {
      const limit = field.name === 'longitude' ? 180 : 90;
      field.setCustomValidity(`Enter a number between −${limit} and ${limit}.`);
      field.reportValidity();
      return;
    }
    view[field.name] = value;
  }
  earth.setOptions({ ...view, autoRotate: false });
  saveView(view);
  if (compact.matches) {
    collapse(true);
    toggle.focus();
  }
});

// Fit the initial sphere to the UI while letting zoom fill the whole canvas.
function layout() {
  const rect = $('#bounds').getBoundingClientRect();
  const { clientWidth: width, clientHeight: height } = $('#earth');
  if (!width || !height || !rect.width || !rect.height) return;
  earth.setOptions({
    centerX: (rect.left + rect.width / 2) / width,
    centerY: (rect.top + rect.height / 2) / height,
    size: 0.88 * Math.min(rect.width, rect.height) / Math.min(width, height),
  });
}
const sizing = new ResizeObserver(layout);
sizing.observe($('#bounds'));
sizing.observe($('#earth'));

function icon(button, name, title) {
  button.querySelector('use').setAttribute('href', './demo/icons.svg#' + name);
  button.setAttribute('aria-label', title);
  button.title = title;
}

function showValue(name, value, text) {
  const input = $('#' + name);
  input.value = value;
  const fraction = (value - input.min) / (input.max - input.min);
  input.style.setProperty('--fill', (fraction * 100) + '%');
  input.setAttribute('aria-valuetext', text);
  $('#' + name + '-value').textContent = text;
}

let previous;
function sync() {
  const o = earth.getOptions();
  // Camera-only changes during a drag or resize need no updates to the dock.
  const fields = ['autoRotate', 'rotationSpeed', 'sunlight', 'zoom', ...layers];
  if (previous && fields.every(name => previous[name] === o[name])) return;
  previous = o;
  $('main').classList.toggle('zoomed', o.zoom > 1.12);
  const speed = o.rotationSpeed / original.rotationSpeed;
  showValue('speed', speed, speed.toFixed(1) + '×');
  showValue('light', o.sunlight * 100, Math.round(o.sunlight * 100) + '%');
  showValue('zoom', o.zoom * 100, Math.round(o.zoom * 100) + '%');
  for (const name of layers) $('#' + name).checked = o[name] > 0;
  $('#minus').disabled = o.zoom <= o.minZoom;
  $('#plus').disabled = o.zoom >= o.maxZoom;
  if (o.autoRotate) icon($('#rotation'), 'pause', 'Pause rotation');
  else icon($('#rotation'), 'play', 'Resume rotation');
}
earth.addEventListener('change', sync);
earth.addEventListener('statuschange', () => {
  $('#settings').hidden = $('.view').hidden = earth.status !== 'ready';
  $('.fallback').hidden = earth.status !== 'fallback';
});
sync();

$('#rotation').onclick = () => earth.getOptions().autoRotate ? earth.pause() : earth.resume();
$('#speed').oninput = event => earth.setOptions({ rotationSpeed: event.target.valueAsNumber * original.rotationSpeed });
$('#light').oninput = event => earth.setOptions({ sunlight: event.target.valueAsNumber / 100 });
for (const name of layers) {
  $('#' + name).onchange = event => earth.setOptions({ [name]: Number(event.target.checked) });
}
$('#zoom').oninput = event => earth.setOptions({ zoom: event.target.valueAsNumber / 100 });
$('#zoom-value').onclick = () => earth.resetZoom();
$('#minus').onclick = () => earth.setOptions({ zoom: Math.round(earth.getOptions().zoom * 100 - 10) / 100 });
$('#plus').onclick = () => earth.setOptions({ zoom: Math.round(earth.getOptions().zoom * 100 + 10) / 100 });
$('#reset-view').onclick = () => {
  const { longitude, latitude, zoom } = original;
  earth.setOptions(selectedView
    ? { ...selectedView, zoom, autoRotate: false }
    : { longitude, latitude, zoom });
  showView(selectedView ?? original);
};
$('#reset').onclick = () => {
  earth.setOptions(original);
  saveView(null);
  layout();
};

const toggle = $('#panel-toggle');
function collapse(closed) {
  $('main').classList.toggle('collapsed', closed);
  $('#panel').hidden = closed;
  toggle.setAttribute('aria-expanded', String(!closed));
  toggle.setAttribute('aria-label', (closed ? 'Show' : 'Hide') + ' globe settings');
  layout();
}
collapse(compact.matches);
compact.addEventListener('change', () => collapse(compact.matches));
toggle.onclick = () => collapse(!$('#panel').hidden);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('dialog[open]') && !$('#panel').hidden) {
    collapse(true);
    toggle.focus();
  }
});
$('#earth').addEventListener('pointerdown', () => { if (compact.matches) collapse(true); });
if (matchMedia('(pointer: coarse)').matches) $('#zoom-hint').textContent = 'Pinch to zoom';

const full = $('#fullscreen');
full.hidden = !document.fullscreenEnabled;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    full.hidden = true;
  }
};
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement) icon(full, 'shrink', 'Exit fullscreen');
  else icon(full, 'expand', 'Enter fullscreen');
});

const date = new Intl.DateTimeFormat('en-US', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});
function showUTC() {
  const now = new Date();
  $('#clock').textContent = now.toISOString().slice(11, 19);
  $('#date').textContent = date.format(now);
  $('#date').dateTime = now.toISOString().slice(0, 10);
}
showUTC();
setInterval(showUTC, 1000);
bindEmbed(earth);
const wallpaper = $('#wallpaper-dialog');
$('#wallpaper').onclick = () => wallpaper.showModal();
$('#close-wallpaper').onclick = () => wallpaper.close();
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

let timer;
paintSky($('#stars'));
window.addEventListener('resize', () => {
  clearTimeout(timer);
  timer = setTimeout(() => paintSky($('#stars')), 120);
});
