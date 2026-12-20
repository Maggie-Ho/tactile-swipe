import type { SwipeSkin } from '../core/types';

export const shoePolishSkin: SwipeSkin = {
  id: 'shoe_polish',
  name: 'Leather Brush Buff',
  zhName: '马毛刷皮革抛光',
  category: 'Buff',
  tagline: 'Dusty matte rawhide brushed into a mirror-shined cognac Italian oxford leather patina',
  defaultLabel: 'Brush to polish',
  defaultDoneLabel: 'MIRROR SHINE',
  soundPreset: 'shoe_polish',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.6,
    uppercase: true,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.66);

  float startX = -halfLen + 0.16;
  float endX = halfLen + 0.22;
  float buffProg = max(u_progress, u_maxProgress);
  float brushX = mix(startX, endX, u_progress);
  float buffFront = mix(startX - 0.1, endX + 0.45, buffProg);
  float parkOff = smoothstep(0.08, 0.50, u_doneElapsed) * u_done;
  float drawX = brushX + parkOff * 1.3;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float pebble = vnoise(p * 42.0) * 0.6 + vnoise(p * 95.0) * 0.4;

    // 1. Dusty dull matte unpolished leather (Right)
    vec3 dullLeather = mix(vec3(0.46, 0.33, 0.24), vec3(0.55, 0.42, 0.32), pebble);
    dullLeather *= mix(0.78, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // 2. Deep mirror-shined cognac Italian leather patina (Left of buffFront!)
    vec3 richCognac = mix(vec3(0.32, 0.13, 0.05), vec3(0.58, 0.25, 0.09), 0.45 + 0.35 * p.y + 0.20 * pebble);
    // Gleaming curved mirror-wax reflection band sweeping across polished leather!
    float waxGloss = exp(-pow((p.y - 0.34) * 4.5, 2.0)) * 0.42
                   + exp(-pow((p.x * 0.35 + p.y * 0.85 - 0.15) * 4.0, 2.0)) * 0.26;
    richCognac += vec3(1.0, 0.82, 0.60) * waxGloss;
    richCognac *= mix(0.68, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Fine saddle-stitched leather welt dashes along top & bottom borders!
    float stitch = smoothstep(0.025, 0.006, abs(abs(p.y) - 0.78)) * step(0.42, fract(p.x * 5.0));
    dullLeather = mix(dullLeather, vec3(0.82, 0.74, 0.62), stitch * 0.65);
    richCognac  = mix(richCognac, vec3(0.95, 0.78, 0.45), stitch * 0.78);

    float buffed = smoothstep(buffFront + 0.12, buffFront - 0.18, p.x) * step(0.02, buffProg);
    vec3 surface = mix(dullLeather, richCognac, buffed);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.02, 0.24, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.10, 0.36, u_doneElapsed) * u_done;

    surface = mix(surface, vec3(0.96, 0.92, 0.86), lbl * lblFade * 0.88);
    surface = mix(surface, vec3(1.0, 0.92, 0.70), doneTxt * doneFade * 0.96);

    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- Sculpted Walnut & Horsehair Cobbler's Polishing Brush -----
  float bVis = 1.0 - smoothstep(0.22, 0.74, parkOff);
  if (bVis > 0.001) {
    vec2 bp = p - vec2(drawX, 0.0);
    float dBrush = sdRoundBox(bp, vec2(0.30, 0.76), 0.14);
    float dSh = sdRoundBox(bp - vec2(0.06, -0.09), vec2(0.30, 0.76), 0.14);
    outCol = over(outCol, vec4(0.08, 0.04, 0.02, smoothstep(0.18, -0.03, dSh) * 0.44 * bVis));

    float bMask = aaStep(dBrush) * bVis;
    if (bMask > 0.001) {
      float wood = vnoise(vec2(bp.x * 16.0, bp.y * 6.0));
      vec3 walnut = mix(vec3(0.28, 0.15, 0.08), vec3(0.48, 0.28, 0.14), wood * 0.5 + 0.5 * smoothstep(-0.6, 0.6, bp.y));
      // Subtle dark horsehair bristle fringe peeking around the wooden back
      float bristleRim = smoothstep(0.08, 0.0, -dBrush);
      walnut = mix(walnut, vec3(0.12, 0.10, 0.09) * (0.7 + 0.3 * sin(bp.y * 55.0)), bristleRim * 0.85);
      outCol = over(outCol, vec4(walnut, bMask));
    }
  }

  return outCol;
}
`,
};
