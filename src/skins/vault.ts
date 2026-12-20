import type { SwipeSkin } from '../core/types';

export const vaultSkin: SwipeSkin = {
  id: 'vault',
  name: 'Bank Vault Tumbler',
  zhName: '银行金库齿轮锁',
  category: 'Vault',
  tagline: 'Riveted gunmetal steel vault door, rotating brass spoke wheel & solid chrome deadbolts',
  defaultLabel: 'Turn wheel to vault',
  defaultDoneLabel: 'VAULT SEALED',
  soundPreset: 'vault',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.31,
    letterSpacing: 1.2,
    uppercase: true,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.37,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.09, 0.74);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.18;
  float wheelX = mix(startX, endX, u_progress);
  float sealed = smoothstep(0.0, 0.25, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float brush = brushedMetal(p * 1.4, 0.0);

    // Heavy armored cast-steel bank vault plate
    vec3 armor = vec3(0.21, 0.23, 0.26) * (0.88 + 0.15 * p.y + (brush - 0.5) * 0.10);
    armor *= mix(0.62, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Machined steel rivets running along top & bottom vault perimeter
    if (abs(p.x) < halfLen - 0.2) {
      float rx = (fract((p.x + 0.35) / 0.70) - 0.5) * 0.70;
      float dRiv = sdCircle(vec2(rx, abs(p.y) - 0.78), 0.085);
      float rivM = aaStep(dRiv);
      armor = mix(armor, vec3(0.56, 0.60, 0.65) * (0.75 + 0.3 * smoothstep(-0.08, 0.08, p.y)), rivM);
    }

    // Twin solid chrome steel locking deadbolts extending rightward from left as wheel turns!
    float boltReach = mix(-halfLen + 0.1, halfLen - 0.2, u_progress);
    float dTwinBolts = abs(abs(p.y) - 0.34) - 0.13;
    float boltMask = aaStep(dTwinBolts) * aaStep(p.x - boltReach) * step(0.02, u_progress);
    if (boltMask > 0.001) {
      float cyl = 0.65 + 0.38 * smoothstep(-0.13, 0.13, abs(p.y) - 0.34);
      vec3 chromeBolt = vec3(0.80, 0.83, 0.87) * cyl;
      armor = mix(armor, chromeBolt, boltMask * 0.82);
    }

    // Center dark steel combination plate behind text
    float dCenter = sdPill(p, halfLen - 0.22, 0.44);
    armor = mix(armor, vec3(0.11, 0.125, 0.145), aaStep(dCenter) * 0.82);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    armor = mix(armor, vec3(0.86, 0.88, 0.90), lbl * lblFade * 0.90);
    armor = mix(armor, vec3(0.98, 0.82, 0.38), doneTxt * doneFade * 0.98);

    outCol = over(outCol, vec4(armor, pillMask));
  }

  // ----- Rotating 5-Spoke Solid Brass Bank Vault Combination Wheel -----
  vec2 wp = p - vec2(wheelX, 0.0);
  float wR = 0.64;
  float spin = -u_progress * 10.0;
  vec2 wpr = rot2(spin) * wp;

  float r = length(wp);
  float dRim = abs(r - 0.48) - 0.11;
  float dHub = r - 0.21;
  float a = atan(wpr.y, wpr.x);
  float spokeAng = mod(a + PI / 5.0, TAU / 5.0) - PI / 5.0;
  float dSpokes = max(abs(spokeAng) * r - 0.065, r - 0.50);
  float dWheel = min(min(dRim, dHub), dSpokes);

  float dSh = length(wp - vec2(0.05, -0.09)) - wR;
  outCol = over(outCol, vec4(0.02, 0.03, 0.04, smoothstep(0.18, -0.03, dSh) * 0.48));

  float wMask = aaStep(dWheel);
  if (wMask > 0.001) {
    float light = 0.68 + 0.34 * smoothstep(-wR, wR, wp.y) + u_hover * 0.06;
    vec3 brass = vec3(0.88, 0.73, 0.34) * light;
    outCol = over(outCol, vec4(brass, wMask));
  }

  return outCol;
}
`,
};
