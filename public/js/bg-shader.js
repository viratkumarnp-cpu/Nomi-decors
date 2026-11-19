(function() {
  console.log('bg-shader.js running');
  // Respect reduced motion
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;

  // Cap render resolution for performance
  const MAX_W = 960;
  const MAX_H = 540;

  function syncSize() {
    try {
      const rect = canvas.getBoundingClientRect();
      const w = Math.min(rect.width || window.innerWidth || 1280, MAX_W);
      const h = Math.min(rect.height || window.innerHeight || 720, MAX_H);
      console.log('syncSize', rect.width, rect.height, window.innerWidth, window.innerHeight, '->', w, h);
      if (w > 0 && h > 0) {
        canvas.width = w;
        canvas.height = h;
      }
    } catch (e) {
      console.error('syncSize error', e);
    }
  }
  // Sync multiple times to ensure layout is ready
  syncSize();
  setTimeout(syncSize, 50);
  setTimeout(syncSize, 250);
  setTimeout(syncSize, 1000);
  window.addEventListener('load', syncSize);
  window.addEventListener('resize', syncSize);

  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) return;

  const vs = `attribute vec2 a_position;
varying vec2 v_texCoord;
void main() {
  v_texCoord = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

  const fs = `precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
varying vec2 v_texCoord;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float total = 0.0;
  float amp = 0.55;
  float freq = 1.0;
  for (int i = 0; i < 3; i++) {
    total += amp * snoise(p * freq);
    freq *= 2.05;
    amp *= 0.48;
  }
  return total;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = uv;
  p.x *= aspect;
  float t = u_time * 0.16;
  vec2 mouseNorm = (u_mouse.xy / u_resolution.xy);
  vec2 mouseDist = (uv - mouseNorm);
  float mouseWave = sin(length(mouseDist) * 12.0 - u_time * 1.5) * exp(-length(mouseDist) * 3.5) * 0.035;

  vec2 q = vec2(
    fbm(p * 0.85 + vec2(t * 0.35, t * 0.2) + mouseWave),
    fbm(p * 0.95 - vec2(t * 0.25, t * 0.4) - mouseWave)
  );

  float ribbon1 = sin(p.y * 3.0 + q.x * 2.8 + sin(p.x * 1.8 + t * 0.6) * 1.5);
  float ribbon2 = cos(p.y * 4.2 - q.y * 2.4 + cos(p.x * 2.2 - t * 0.5) * 1.2);
  float ribbon3 = sin((p.x * 1.2 + p.y * 2.0) * 1.6 + q.x * 1.8 + t * 0.4);

  float curveMain = smoothstep(-0.35, 0.45, ribbon1 * 0.5 + ribbon2 * 0.5);
  float curveSub = smoothstep(-0.5, 0.6, ribbon2 * 0.6 + ribbon3 * 0.4);

  vec3 cWhite = vec3(0.965, 0.976, 0.965);
  vec3 cGleam = vec3(0.995, 1.0, 0.995);
  vec3 cPaleMint = vec3(0.89, 0.925, 0.90);
  vec3 cSage = vec3(0.478, 0.561, 0.478);
  vec3 cDeepSage = vec3(0.36, 0.44, 0.37);

  vec3 col = mix(cWhite, cPaleMint, uv.y * 0.45 + q.y * 0.25);
  float lightGlow = smoothstep(1.2, 0.1, length(uv - vec2(0.2, 0.85)));
  col += cGleam * lightGlow * 0.18;

  float ribbonMask = smoothstep(0.25, 0.85, curveMain * 0.65 + curveSub * 0.35);
  vec3 ribbonColor = mix(cSage, cDeepSage, clamp(q.x * 0.6 + 0.4, 0.0, 1.0));
  float edge = smoothstep(0.04, 0.0, abs(ribbon1 - 0.15)) * 0.28
             + smoothstep(0.05, 0.0, abs(ribbon2 - 0.2)) * 0.22;

  col = mix(col, ribbonColor, ribbonMask * 0.72);
  col = mix(col, cGleam, edge * (1.0 - ribbonMask * 0.5));

  float secondaryWisp = smoothstep(0.65, 0.92, ribbon3 * 0.5 + 0.5);
  col = mix(col, cPaleMint * 0.92 + cSage * 0.08, secondaryWisp * 0.35);

  float vignette = smoothstep(1.6, 0.35, length(uv - 0.5));
  col = mix(col * 0.97, col, vignette);

  gl_FragColor = vec4(col, 1.0);
}`;

  function cs(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, cs(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, cs(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'a_position');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uRes = gl.getUniformLocation(prog, 'u_resolution');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');

  let mouse = { x: canvas.width / 2, y: canvas.height / 2 };
  window.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width && rect.height) {
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = 1.0 - (event.clientY - rect.top) / rect.height;
      mouse.x = nx * canvas.width;
      mouse.y = ny * canvas.height;
    }
  });

  let running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });

  function render(t) {
    if (!running) { requestAnimationFrame(render); return; }
    syncSize();
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (uTime) gl.uniform1f(uTime, t * 0.001);
    if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
    if (uMouse) gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
})();