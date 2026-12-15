const moduleUrl = 'https://gaozq.tech/Realtime_3D_Earth/src/earth.js';

function snippet(options, background) {
  const { longitude, latitude, zoom, rotationSpeed, autoRotate, sunlight, clouds, atmosphere, cityLights } = options;
  const style = background
    ? 'position:absolute;inset:0;pointer-events:none'
    : 'width:100%;height:min(80vw, 540px)';
  const settings = [
    `longitude: ${longitude.toFixed(2)}, latitude: ${latitude.toFixed(2)},`,
    `zoom: ${+zoom.toFixed(3)}, rotationSpeed: ${+rotationSpeed.toFixed(2)},`,
    `autoRotate: ${autoRotate}, sunlight: ${sunlight},`,
    `clouds: ${clouds}, cityLights: ${cityLights}, atmosphere: ${atmosphere},`,
    background ? 'interactive: false' : 'showControls: true',
  ];
  const div = `<div id="earth" style="${style}"></div>`;
  const layout = background ? `<section style="position:relative;min-height:80vh;background:#030610">
  ${div}
  <div style="position:relative"><!-- Your content --></div>
</section>` : div;

  return `${layout}
<script type="module">
  import Earth from "${moduleUrl}";
  const earth = new Earth("#earth", {
    ${settings.join('\n    ')}
  });
</script>`;
}

export function bindEmbed(earth) {
  const dialog = document.querySelector('#embed-dialog');
  const code = dialog.querySelector('code');
  const copy = dialog.querySelector('#copy');
  const label = copy.querySelector('span');
  let snapshot, timeout;

  function feedback(text, icon) {
    label.textContent = text;
    copy.querySelector('use').setAttribute('href', './demo/icons.svg#' + icon);
  }
  function update() {
    const layout = dialog.querySelector('[name=layout]:checked').value;
    code.textContent = snippet(snapshot, layout === 'background');
    feedback('Copy code', 'copy');
    clearTimeout(timeout);
  }
  document.querySelector('#embed').addEventListener('click', () => {
    snapshot = earth.getOptions();
    update();
    dialog.showModal();
  });
  dialog.querySelector('fieldset').addEventListener('change', update);
  dialog.querySelector('#close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      feedback('Copied', 'check');
    } catch {
      window.getSelection().selectAllChildren(code);
      feedback('Selected · copy manually', 'copy');
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => feedback('Copy code', 'copy'), 2600);
  });
}
