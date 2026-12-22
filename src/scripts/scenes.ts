// Fragment shaders that bring each game's flat key art to life.
// All positions are in image space: (0,0) is the top left of the artwork, (1,1) the bottom right.

const common = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uImg;
uniform vec2 uFocus;
uniform float uZoom;
uniform float uTime;
uniform vec2 uLook;
uniform vec3 uPtr;
uniform vec4 uWave[4];
uniform vec3 uJig;

vec2 cover(vec2 frag) {
  vec2 s = vec2(frag.x / uRes.x, 1.0 - frag.y / uRes.y);
  float ca = uRes.x / uRes.y;
  vec2 k = (ca > uImg ? vec2(1.0, uImg / ca) : vec2(ca / uImg, 1.0)) / uZoom;
  return (1.0 - k) * uFocus + s * k;
}
vec3 tex(vec2 p) { return texture2D(uTex, clamp(p, 0.001, 0.999)).rgb; }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.15; }
float blob(vec2 p, vec2 c, vec2 r) { return smoothstep(1.0, 0.5, length((p - c) / r)); }
float box(vec2 p, vec4 b, float s) {
  return smoothstep(b.x - s, b.x + s, p.x) * smoothstep(b.y - s, b.y + s, p.y)
    * (1.0 - smoothstep(b.z - s, b.z + s, p.x)) * (1.0 - smoothstep(b.w - s, b.w + s, p.y));
}
// Rings from clicks: returns the push in xy and the brightness of the ring in z
vec3 waves(vec2 p) {
  vec3 o = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 w = uWave[i];
    if (w.w <= 0.0) continue;
    vec2 d = (p - w.xy) * vec2(uImg, 1.0);
    float r = length(d) + 1e-4;
    float x = (r - w.z * 0.62) * 15.0;
    float e = exp(-x * x) * exp(-w.z * 1.7) * w.w;
    o.xy += d / r / vec2(uImg, 1.0) * e * 0.035;
    o.z += e;
  }
  return o;
}
`;

const biorogue = /* glsl */ `
float depth(vec2 p) {
  float d = 0.06 + 0.42 * smoothstep(0.42, 1.0, p.y);
  d = max(d, 0.72 * (1.0 - smoothstep(0.12, 0.25, p.x)));
  d = max(d, 0.95 * blob(p, vec2(0.30, 0.52), vec2(0.19, 0.56)));
  d = max(d, 0.9 * smoothstep(0.82, 0.88, p.x) * smoothstep(0.18, 0.28, p.y));
  d = max(d, 0.85 * smoothstep(0.73, 0.78, p.x) * smoothstep(0.64, 0.74, p.y));
  return d;
}
float embers(vec2 p, float s, float speed) {
  vec2 g = p * vec2(uImg, 1.0) * s;
  g.y += uTime * speed;
  g.x += sin(uTime * 0.5 + g.y * 0.7) * 0.35;
  vec2 id = floor(g), f = fract(g) - 0.5;
  float h = hash(id);
  float d = length(f - 0.6 * (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5));
  return step(0.82, h) * smoothstep(0.05, 0.0, d) * (0.5 + 0.5 * sin(uTime * 2.5 + h * 60.0));
}
void main() {
  vec2 p = cover(gl_FragCoord.xy);
  vec3 w = waves(p);
  float z = depth(p);
  vec2 q = p - uLook * (z - 0.35) * vec2(0.022, 0.014) - w.xy;

  // Smoke crawls across the sky, water ripples below the wall
  float sky = (1.0 - smoothstep(0.24, 0.4, q.y)) * (1.0 - smoothstep(0.3, 0.7, z));
  float smoke = fbm(vec2(q.x * 3.2 - uTime * 0.05, q.y * 5.0 + uTime * 0.02));
  q += sky * (smoke - 0.5) * vec2(0.012, 0.008);
  float water = smoothstep(0.5, 0.56, q.y) * smoothstep(0.42, 0.5, q.x) * (1.0 - smoothstep(0.45, 0.7, z));
  q.x += water * smoothstep(0.62, 0.9, q.y) * sin(q.y * 95.0 + uTime * 1.6 + sin(q.x * 22.0) * 2.0) * 0.0009;
  vec3 c = tex(q);

  // The runoff pours: two offset copies slide down and cross-fade, only where the paint is green
  float fall = box(q, vec4(0.843, 0.565, 0.934, 1.1), 0.006) + box(q, vec4(0.752, 0.868, 0.782, 1.1), 0.004);
  if (fall > 0.01) {
    float n = noise(vec2(q.x * 60.0, 1.0)) * 0.35;
    float a = fract(uTime * 0.42 + n), b = fract(a + 0.5);
    vec3 flow = mix(tex(q - vec2(0.0, a * 0.055)), tex(q - vec2(0.0, b * 0.055)), abs(a * 2.0 - 1.0));
    c = mix(c, flow * 1.15, fall * smoothstep(0.0, 0.08, max(c.g, flow.g) - max(c.r, flow.r) * 0.9));
  }

  // City lights flicker, the infected arm breathes
  float lamp = smoothstep(0.12, 0.3, c.r - c.b) * box(q, vec4(0.5, 0.05, 0.86, 0.6), 0.02);
  c += c * lamp * (noise(vec2(floor(q.x * 260.0), uTime * 3.0)) * 2.2 - 0.4);
  float pulse = 0.5 + 0.5 * sin(uTime * 1.9) * sin(uTime * 0.7 + 1.0);
  float toxic = smoothstep(0.12, 0.4, c.g - max(c.r, c.b)) * box(q, vec4(0.3, 0.38, 0.49, 0.75), 0.03);
  c += c * toxic * pulse * 1.1;
  vec2 g = (q - vec2(0.402, 0.655)) * vec2(uImg, 1.0);
  c += vec3(0.12, 0.42, 0.05) * exp(-dot(g, g) * 26.0) * (0.08 + pulse * 0.24);

  c += c * sky * (smoke - 0.42) * 1.4;
  c += vec3(0.5, 0.06, 0.04) * exp(-pow(abs(q.y - 0.33) * 7.0, 2.0)) * exp(-pow(abs(q.x - 0.5) * 4.0, 2.0)) * sky * (0.3 + 0.4 * smoke);
  c += vec3(1.0, 0.4, 0.12) * (embers(q, 7.0, 0.32) + embers(q + 4.0, 12.0, 0.5) * 0.6) * (1.0 - z * 0.5);

  // The cursor is a lamp
  vec2 l = (p - uPtr.xy) * vec2(uImg, 1.0);
  c *= 1.06 + uPtr.z * 0.75 * exp(-dot(l, l) * 13.0);
  c += vec3(0.38, 0.95, 0.12) * w.z * (0.18 + c * 1.6);
  gl_FragColor = vec4(c, 1.0);
}
`;

const jellinook = /* glsl */ `
// Each jelly is pinned at its base and sways from the top
vec2 wobble(vec2 p, vec4 area, float base, float phase, float jig) {
  float m = box(p, area, 0.022);
  float up = clamp((base - p.y) / (base - area.y), 0.0, 1.0);
  float idle = sin(uTime * 1.6 + phase) * 0.0035;
  float x = (idle + jig * 0.055) * up * up + jig * 0.02 * sin(up * 7.0 - uTime * 9.0) * up;
  float y = -abs(jig) * 0.05 * up + sin(uTime * 2.1 + phase) * 0.004 * up;
  return vec2(x, y) * m;
}
void main() {
  vec2 p = cover(gl_FragCoord.xy);
  vec3 w = waves(p);
  vec2 q = p - w.xy * 0.5;
  q -= wobble(p, vec4(-0.1, 0.31, 0.135, 0.8), 0.76, 0.0, uJig.x);
  q -= wobble(p, vec4(0.15, 0.20, 0.375, 0.9), 0.86, 1.7, uJig.y);
  q -= wobble(p, vec4(0.735, 0.17, 1.1, 1.1), 0.98, 3.1, uJig.z);
  vec3 c = tex(q);
  c += w.z * 0.12;
  gl_FragColor = vec4(c, 1.0);
}
`;

const everforest = /* glsl */ `
float rain(vec2 p, float s, float speed) {
  vec2 g = p * vec2(uImg * s, s * 0.16);
  g.x += g.y * 1.1;
  g.y -= uTime * speed;
  vec2 id = floor(g), f = fract(g);
  float h = hash(id);
  return step(0.8, h) * smoothstep(0.09, 0.0, abs(f.x - 0.5)) * smoothstep(0.0, 0.8, f.y) * smoothstep(1.0, 0.9, f.y);
}
void main() {
  vec2 p = cover(gl_FragCoord.xy);
  vec3 w = waves(p);
  float near = max(1.0 - smoothstep(0.03, 0.12, p.x), smoothstep(0.84, 0.97, p.x));
  near = max(near, smoothstep(0.8, 0.98, p.y) * 0.8);
  float crew = blob(p, vec2(0.62, 0.6), vec2(0.24, 0.42));
  float frog = blob(p, vec2(0.79, 0.69), vec2(0.11, 0.24));
  vec2 q = p - uLook * (0.2 + near * 0.9 + crew * 0.35 - 0.4) * vec2(0.016, 0.01) - w.xy;
  q.y -= crew * (1.0 - frog) * sin(uTime * 1.5) * 0.0045 + frog * sin(uTime * 1.5 + 1.4) * 0.0045;
  q.x += box(p, vec4(0.18, 0.72, 0.35, 0.86), 0.02) * sin(p.y * 160.0 - uTime * 2.6) * 0.002;
  vec3 c = tex(q);

  vec2 d = (q - vec2(0.265, 0.36)) * vec2(uImg, 1.0);
  float r = length(d) + 1e-4;
  vec2 dir = d / r; // noise over the direction itself has no seam, unlike an angle
  float ray = noise(dir * 3.2 + uTime * 0.13) * 0.6 + noise(dir * 7.0 - uTime * 0.09) * 0.4;
  c += c * vec3(1.0, 0.92, 0.55) * smoothstep(0.45, 0.8, ray) * smoothstep(0.12, 0.5, r) * exp(-r * 1.1) * 1.1 * (1.0 - near);
  c += vec3(0.75, 0.86, 1.0) * (rain(q, 26.0, 2.4) * 0.22 + rain(q + 2.0, 44.0, 2.0) * 0.12) * (1.0 - near * 0.7);
  c += vec3(0.7, 0.95, 0.4) * w.z * 0.3;
  gl_FragColor = vec4(c, 1.0);
}
`;

export const scenes: Record<string, string> = {
  biorogue: common + biorogue,
  jellinook: common + jellinook,
  everforest: common + everforest,
};
