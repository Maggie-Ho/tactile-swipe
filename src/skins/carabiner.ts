import type { SwipeSkin } from '../core/types';

export const carabinerSkin: SwipeSkin = {
  id: 'carabiner',
  name: 'Climbing Carabiner',
  zhName: '攀岩登山扣锁门',
  category: 'Clip',
  tagline: 'Forged cobalt anodized carabiner & spring wire-gate clipping onto braided climbing rope',
  defaultLabel: 'Clip to secure',
  defaultDoneLabel: 'CLIPPED IN ✓',
  soundPreset: 'carabiner',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.33,
    letterSpacing: 1.0,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.4,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.09, 0.68);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float gateX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- Forged Matte-Anodized Cobalt-Blue Climbing Carabiner Outer Spine! -----
    float dInner = sdPill(p, halfLen - 0.04, 0.68);
    float spineMask = aaStep(-dInner);

    float beadBlast = (vnoise(p * 115.0) - 0.5) * 0.04;
    vec3 cobalt = mix(vec3(0.08, 0.28, 0.62), vec3(0.18, 0.52, 0.92), 0.45 + 0.35 * p.y + 0.2 * smoothstep(0.0, 0.25, edgeDist)) + beadBlast;
    cobalt *= mix(0.68, 1.0, smoothstep(0.0, 0.12, edgeDist));

    // ----- Inner Matte Granite Climbing Wall Bed + Braided Dynamic Climbing Rope! -----
    float granite = fbm(p * 7.5) * 0.55 + vnoise(p * 48.0) * 0.45;
    vec3 rock = mix(vec3(0.16, 0.17, 0.19), vec3(0.24, 0.26, 0.29), granite);
    rock *= mix(0.70, 1.0, smoothstep(0.0, 0.18, -dInner));

    // Vibrant orange-and-gold braided Kernmantle climbing rope feeding across behind gateX!
    float dRope = abs(p.y) - 0.24;
    float ropeMask = aaStep(dRope) * aaStep(p.x - gateX) * step(0.02, u_progress);
    if (ropeMask > 0.001) {
      float braid1 = sin((p.x * 16.0 + p.y * 18.0)) * 0.5 + 0.5;
      float braid2 = sin((p.x * 16.0 - p.y * 18.0)) * 0.5 + 0.5;
      float weave = braid1 * 0.55 + braid2 * 0.45;
      float fleck = step(0.75, braid1 * braid2);
      vec3 ropeCol = mix(vec3(0.92, 0.32, 0.12), vec3(0.98, 0.80, 0.18), fleck * 0.75);
      ropeCol *= (0.72 + 0.38 * weave) * (0.80 + 0.24 * cos(clamp(p.y / 0.24, -1.0, 1.0) * 1.4));
      rock = mix(rock, ropeCol, ropeMask);
    }

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.06, 0.32, u_doneElapsed) * u_done;

    rock = mix(rock, vec3(0.92, 0.95, 0.98), lbl * lblFade * 0.90);
    rock = mix(rock, vec3(0.99, 0.98, 0.95), doneTxt * doneFade * 0.98);

    vec3 bodyCol = mix(rock, cobalt, spineMask);
    outCol = over(outCol, vec4(bodyCol, pillMask));
  }

  // ----- Knurled Anodized Gold-Titanium Locking Screwgate Sleeve Slider -----
  vec2 gp = p - vec2(gateX, 0.0);
  float dGate = sdRoundBox(gp, vec2(0.28, 0.74), 0.12);
  float dSh = sdRoundBox(gp - vec2(0.05, -0.09), vec2(0.28, 0.74), 0.12);
  outCol = over(outCol, vec4(0.02, 0.04, 0.08, smoothstep(0.18, -0.03, dSh) * 0.48));

  float gMask = aaStep(dGate);
  if (gMask > 0.001) {
    float knurl = 0.74 + 0.26 * sin((gp.x + gp.y) * 28.0) * sin((gp.x - gp.y) * 28.0);
    float bevel = smoothstep(0.0, 0.08, -dGate);
    vec3 sleeveCol = mix(vec3(0.84, 0.66, 0.18), vec3(0.22, 0.92, 0.56), u_done * 0.85) * knurl * (0.76 + 0.26 * smoothstep(-0.6, 0.6, gp.y)) * mix(0.65, 1.0, bevel);
    outCol = over(outCol, vec4(sleeveCol, gMask));
  }

  return outCol;
}
`,
};
