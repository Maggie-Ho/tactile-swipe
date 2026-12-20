/**
 * Shared GLSL ES 3.00 library prepended to every skin fragment shader.
 * Provides resolution-independent pill coordinates (pill radius R = 1.0),
 * 2D SDFs, procedural materials (woven fabric, paper grain, brushed metal),
 * dynamic text/emblem sampling, and studio lighting helpers.
 */
export const GLSL_HEADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_resolution;
uniform float u_halfLen;     // Half straight length of pill (pill radius R = 1.0)
uniform float u_pxSize;      // Size of 1 physical pixel in pill-radius units
uniform float u_progress;    // 0..1 current physical slider position
uniform float u_maxProgress; // 0..1 peak progress reached during drag
uniform float u_velocity;    // Signed normalized velocity
uniform float u_inertia;     // Smoothed secondary swing/lag
uniform float u_done;        // 0.0 or 1.0
uniform float u_doneElapsed; // Seconds since completion
uniform float u_time;        // Elapsed clock seconds
uniform float u_hover;       // 0..1 hover state
uniform float u_press;       // 0..1 press state
uniform float u_pointerY;    // -1..1 vertical pointer offset

uniform sampler2D u_labelTex;
uniform sampler2D u_doneTex;
uniform sampler2D u_emblemTex;

const float PI = 3.14159265359;
const float TAU = 6.28318530718;

// ---------- Coordinate & Compositing Helpers ----------

vec2 pillUV(vec2 p) {
  float halfW = u_halfLen + 1.0;
  return vec2((p.x / halfW) * 0.5 + 0.5, 0.5 - p.y * 0.5);
}

float sampleLabel(vec2 p) {
  vec2 uv = pillUV(p);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  return texture(u_labelTex, uv).a;
}

float sampleDone(vec2 p) {
  vec2 uv = pillUV(p);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  return texture(u_doneTex, uv).a;
}

float sampleEmblem(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  return texture(u_emblemTex, uv).r;
}

vec2 sampleEmblemGrad(vec2 uv, float eps) {
  float r = sampleEmblem(uv + vec2(eps, 0.0));
  float l = sampleEmblem(uv - vec2(eps, 0.0));
  float u = sampleEmblem(uv - vec2(0.0, eps));
  float d = sampleEmblem(uv + vec2(0.0, eps));
  return vec2(r - l, u - d) / (2.0 * eps);
}

// Straight-alpha Porter-Duff "src over dst"
vec4 over(vec4 dst, vec4 src) {
  float outA = src.a + dst.a * (1.0 - src.a);
  if (outA < 1e-5) return vec4(0.0);
  vec3 outRGB = (src.rgb * src.a + dst.rgb * dst.a * (1.0 - src.a)) / outA;
  return vec4(outRGB, outA);
}

float aaStep(float d) {
  return smoothstep(u_pxSize * 1.15, -u_pxSize * 1.15, d);
}

float aaStepSoft(float d, float softness) {
  float w = max(u_pxSize * 1.15, softness);
  return smoothstep(w, -w, d);
}

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// ---------- 2D Signed Distance Primitives ----------

float sdCircle(vec2 p, float r) {
  return length(p) - r;
}

float sdBox(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float sdPill(vec2 p, float halfLen, float r) {
  p.x = abs(p.x) - halfLen;
  return length(vec2(max(p.x, 0.0), p.y)) + min(max(p.x, abs(p.y) - r), 0.0) - r;
}

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// ---------- Procedural Noise & Tactile Materials ----------

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += amp * vnoise(p);
    p = m * p * 2.03 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return v;
}

// Fine woven nylon / twill texture (0..1)
float fabricWeave(vec2 p, float freq) {
  vec2 g = p * freq;
  float warp = sin(g.x * PI) * 0.5 + 0.5;
  float weft = sin(g.y * PI) * 0.5 + 0.5;
  float checker = sin((g.x + g.y) * PI * 0.5);
  return mix(warp, weft, step(0.0, checker)) * 0.65 + vnoise(p * freq * 0.35) * 0.35;
}

// Organic cotton paper fiber grain (-1..1)
float paperGrain(vec2 p) {
  float fine = vnoise(p * 75.0) - 0.5;
  float med = vnoise(p * 24.0 + 4.3) - 0.5;
  float fiber = vnoise(vec2(p.x * 90.0, p.y * 18.0)) - 0.5;
  return fine * 0.45 + med * 0.35 + fiber * 0.2;
}

// Anisotropic brushed metal sheen
float brushedMetal(vec2 p, float angle) {
  vec2 q = rot2(angle) * p;
  return vnoise(vec2(q.x * 6.0, q.y * 110.0)) * 0.6 + vnoise(vec2(q.x * 16.0, q.y * 210.0)) * 0.4;
}

// Soft studio contact + elevation drop shadow for a pill
vec4 pillDropShadow(vec2 p, float halfLen, float r, float lift, float opacity) {
  float dNear = sdPill(p - vec2(0.0, -0.075 * lift), halfLen, r * 0.985);
  float dFar  = sdPill(p - vec2(0.0, -0.19 * lift), halfLen, r * 0.96);
  float sNear = smoothstep(0.22 * lift, -0.05, dNear) * 0.34;
  float sFar  = smoothstep(0.58 * lift, -0.08, dFar) * 0.22;
  float a = clamp((sNear + sFar) * opacity, 0.0, 0.48);
  return vec4(0.14, 0.12, 0.10, a);
}
`;

export const GLSL_FOOTER = `
void main() {
  // Convert pixel coordinate to pill-radius space (pill height = 2.0, center = 0,0)
  vec2 px = (v_uv - 0.5) * u_resolution;
  // Pill radius is derived so vertical padding is generous for shadows/particles
  float pillRadiusPx = u_resolution.y * 0.305;
  vec2 p = px / pillRadiusPx;

  vec4 col = renderSwipe(p);
  col.a = clamp(col.a, 0.0, 1.0);
  // Premultiplied alpha output for zero dark-fringe blending on any backdrop
  fragColor = vec4(col.rgb * col.a, col.a);
}
`;

export const VERTEX_SHADER = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;

void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;
