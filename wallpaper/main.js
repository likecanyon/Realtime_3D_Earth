import Earth from '../src/earth.js';
import { paintSky } from '../demo/stars.js';

const host = document.querySelector('#earth');
const stars = document.querySelector('#stars');
const earth = new Earth(host, {
  autoRotate: false,
  interactive: false,
  size: 0.8,
  fps: 20,
  maxPixelRatio: 1,
});
const home = earth.getOptions();
let speed = 0;
let paused = false;
let resizeTimer;

function resize() {
  if (!stars.hidden) paintSky(stars);
}
resize();
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(resize, 150);
});

function updateMotion() {
  earth.setOptions({
    autoRotate: !paused && speed !== 0,
    rotationSpeed: speed / 60,
    // Freeze sunlight too when the wallpaper host suspends playback.
    time: paused ? Date.now() : null,
  });
}

// Lively delivers the saved values once on load and again after each edit.
window.livelyPropertyListener = (name, value) => {
  switch (name) {
    case 'speed':
      speed = Number(value);
      if (!speed) earth.setOptions({ longitude: home.longitude, latitude: home.latitude });
      updateMotion();
      break;
    case 'size':
      earth.setOptions({ size: value / 100 });
      break;
    case 'position':
      host.style.left = value + '%';
      break;
    case 'stars':
      stars.hidden = !value;
      resize();
      break;
    case 'clouds':
    case 'cityLights':
    case 'atmosphere':
      earth.setOptions({ [name]: Number(value) });
      break;
  }
};

window.livelyWallpaperPlaybackChanged = state => {
  const playback = typeof state === 'string' ? JSON.parse(state) : state;
  paused = playback.IsPaused;
  updateMotion();
};

// The hosted preview also accepts a rotation speed in degrees per minute.
const previewSpeed = Number(new URLSearchParams(location.search).get('speed'));
if (previewSpeed > 0 && previewSpeed <= 60) window.livelyPropertyListener('speed', previewSpeed);
