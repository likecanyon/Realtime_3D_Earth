// Seeded stars and diffuse dust, drawn once for each viewport size.
export function paintSky(canvas) {
  let seed = 2604;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const dust = document.createElement('canvas');
  dust.width = Math.ceil(width / 3);
  dust.height = Math.ceil(height / 3);
  let ctx = dust.getContext('2d');
  ctx.scale(1 / 3, 1 / 3);
  ctx.globalCompositeOperation = 'lighter';
  function haze(x, y, radius, color) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  haze(width * .4, height * .46, Math.max(width * .44, height * .7), '#184986fd');
  const band = x => height * (.84 - .7 * x / width + .06 * Math.cos(x / width * 6));
  for (let i = 0; i < 1300; i++) {
    const x = random() * width;
    const spread = random() + random() - 1;
    const y = band(x) + height * .28 * spread;
    const radius = (8 + random() ** 3 * 88) * Math.min(width / 1100, 1.5);
    haze(x, y, radius, random() > .4 ? '#265f923c' : '#554e922b');
  }

  ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.globalAlpha = .19;
  ctx.filter = 'blur(5px)';
  ctx.drawImage(dust, 0, 0, width, height);
  ctx.filter = 'none';
  const count = Math.min(12000, width * height / 245);
  for (let i = 0; i < count; i++) {
    const x = random() * width;
    const dust = random() < .42;
    const y = dust ? band(x) + height * .22 * (random() + random() - 1) : random() * height;
    const power = random() ** 5 * (dust ? .5 : 1);
    const radius = .25 + power * .86;
    ctx.globalAlpha = .22 + power * .78;
    if (power > .82) haze(x, y, radius * 5, '#78bfff50');
    ctx.fillStyle = random() < .75 ? '#b9d6ff' : '#fff6e8';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
