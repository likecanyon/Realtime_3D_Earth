import { sunPosition } from "./sun.js";

const radians = Math.PI / 180;

// A single triangle covers the canvas. Coordinates are measured in Earth radii.
const vertex = `#version 300 es
uniform vec2 extent, center;
out vec2 point;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  point = (p - center) * extent;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 point;
uniform mat3 camera;
uniform vec3 sun;
uniform sampler2D dayMap, nightMap, cloudMap;
uniform float clouds, atmosphere, cityLights, sunlight;
out vec4 color;

void main() {
  float r = length(point);
  float edge = fwidth(r);
  if (r > 1.15 + 2.0 * edge) discard;

  // Orthographic projection into Earth-fixed coordinates. The camera rotates
  // independently of the Sun so dragging never changes local time.
  float z = sqrt(max(0.0, 1.0 - dot(point, point)));
  vec3 normal = camera * vec3(point / max(r, 1.0), z);
  float light = dot(normal, sun);
  float day = smoothstep(-0.15, 0.16, light);
  float scatter = smoothstep(-0.40, 0.48, light);
  vec3 air = vec3(0.12, 0.48, 1.0) * (0.17 + 0.83 * scatter * sqrt(sunlight));
  float altitude = max(0.0, r - 1.0);
  float halo = 0.72 * exp(-altitude * 95.0) + 0.28 * exp(-altitude * 28.0);
  float alpha = min(1.0, halo * atmosphere);
  color = vec4(min(air, vec3(1.0)) * alpha, alpha);
  if (r > 1.0 + 2.0 * edge) return;

  vec2 uv = vec2(0.5 + atan(normal.x, normal.z) / 6.2831853,
                 0.5 - asin(clamp(normal.y, -1.0, 1.0)) / 3.14159265);
  // Wrap the gradients too, avoiding a blurred seam at the date line.
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  dx.x -= round(dx.x);
  dy.x -= round(dy.x);
  vec3 land = textureGrad(dayMap, uv, dx, dy).rgb;
  vec3 night = textureGrad(nightMap, uv, dx, dy).rgb;
  float cloud = textureGrad(cloudMap, uv, dx, dy).r;
  cloud = min(1.0, cloud * (0.74 + 0.40 * cloud) * clouds);

  // Blue Marble's bathymetry doubles as a mask for ocean reflections.
  float sea = smoothstep(0.02, 0.14, land.b - land.r);
  float reflection = clamp(2.0 * light * z - dot(sun, camera[2]), 0.0, 1.0);
  float glint = pow(reflection, 32.0) * 0.12 + pow(reflection, 220.0) * 0.32;
  land = land * vec3(1.17, 1.24, 1.24) + sea * (vec3(0.0, 0.085, 0.185) + glint);
  vec3 lit = mix(land, vec3(1.0), cloud);
  // Soften the terminator and compress highlights as exposure increases.
  float diffuse = sqrt(0.5 * (light + sqrt(light * light + 0.005)));
  lit *= 0.20 + 0.94 * diffuse;
  lit = lit * sunlight / (1.0 + max(0.0, sunlight - 1.0) * lit);

  // Extract warm highlights from Black Marble separately from the dark
  // surface. Turning lights off removes the cities, including their cores.
  float lights = max(0.0, night.r - 0.47 * night.b - 0.015);
  vec3 dark = vec3(0.010, 0.024, 0.058) + land * vec3(0.075, 0.11, 0.15);
  dark += cloud * vec3(0.048, 0.078, 0.115);
  dark += vec3(1.0, 0.63, 0.25) * lights * 3.4 * cityLights * (1.0 - 0.35 * cloud);

  float rim = pow(1.0 - z, 3.0);
  vec3 surface = mix(dark, lit, day) + air * (rim + 0.09 * day) * atmosphere;
  float coverage = 1.0 - smoothstep(1.0 - 0.5 * edge, 1.0 + 0.5 * edge, r);
  color = mix(color, vec4(surface, 1.0), coverage);
}`;

async function loadImage(url) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = url;
  await image.decode();
  return image;
}

function attachShader(gl, program, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  gl.attachShader(program, shader);
  gl.deleteShader(shader); // Released once the program is deleted.
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || "Earth shader compilation failed");
  }
}

/** Build one WebGL2 renderer per canvas. The caller owns sizing and scheduling. */
export async function createRenderer(canvas, textures) {
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false, premultipliedAlpha: true });
  if (!gl) throw new Error("WebGL2 unavailable");

  const program = gl.createProgram();
  const maps = [];
  const uniform = {};
  function dispose() {
    if (!gl.isProgram(program)) return;
    maps.forEach(texture => gl.deleteTexture(texture));
    gl.useProgram(null);
    gl.deleteProgram(program);
  }

  try {
    attachShader(gl, program, gl.VERTEX_SHADER, vertex);
    attachShader(gl, program, gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || "Earth shader linking failed");
    }
    gl.useProgram(program);
    const names = ["extent", "center", "camera", "sun", "clouds", "atmosphere", "cityLights", "sunlight"];
    for (const name of names) uniform[name] = gl.getUniformLocation(program, name);

    const images = await Promise.all([textures.day, textures.night, textures.clouds].map(loadImage));
    // A lost and restored context invalidates the original program during decode.
    if (!gl.isProgram(program)) throw new Error("WebGL context lost while loading Earth");
    const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    images.forEach((image, unit) => {
      if (image.width > maxSize || image.height > maxSize) throw new Error("Earth texture too large");
      const texture = gl.createTexture();
      maps.push(texture);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const [storage, format] = unit === 2 ? [gl.R8, gl.RED] : [gl.RGBA8, gl.RGBA];
      gl.texImage2D(gl.TEXTURE_2D, 0, storage, format, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      const name = ["dayMap", "nightMap", "cloudMap"][unit];
      gl.uniform1i(gl.getUniformLocation(program, name), unit);
    });
    if (gl.getError() !== gl.NO_ERROR) throw new Error("Earth texture upload failed");
  } catch (error) {
    dispose();
    throw error;
  }

  function draw({ longitude, latitude, zoom, size, centerX, centerY, clouds, atmosphere, cityLights, sunlight, time }) {
    const { width, height } = canvas;
    const diameter = size * zoom * Math.min(width, height);
    gl.viewport(0, 0, width, height);
    gl.uniform2f(uniform.extent, width / diameter, height / diameter);
    gl.uniform2f(uniform.center, 2 * centerX - 1, 1 - 2 * centerY);

    const lon = longitude * radians, lat = latitude * radians;
    const c = Math.cos(lon), s = Math.sin(lon);
    const a = Math.cos(lat), b = Math.sin(lat);
    gl.uniformMatrix3fv(uniform.camera, false, [
      c, 0, -s,
      -b * s, a, -b * c,
      a * s, b, a * c,
    ]);
    const sun = sunPosition(time ?? Date.now());
    const x = sun.longitude * radians, y = sun.latitude * radians;
    gl.uniform3f(uniform.sun, Math.cos(y) * Math.sin(x), Math.sin(y), Math.cos(y) * Math.cos(x));
    gl.uniform1f(uniform.clouds, clouds);
    gl.uniform1f(uniform.atmosphere, atmosphere);
    gl.uniform1f(uniform.cityLights, cityLights);
    gl.uniform1f(uniform.sunlight, sunlight);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // Restrict fragment work to the globe and its halo, including at low zoom.
    const radius = Math.ceil(diameter * 0.575) + 2;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.floor(width * centerX) - radius, Math.floor(height * (1 - centerY)) - radius,
      radius * 2, radius * 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
  }
  return { draw, dispose };
}
