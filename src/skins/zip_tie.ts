import type { SwipeSkin } from '../core/types';

export const zipTieSkin: SwipeSkin = {
  id: 'zip_tie',
  name: 'Nylon Cable Tie',
  zhName: '尼龙扎带棘轮锁',
  category: 'Bind',
  tagline: 'High-vis safety-orange serrated nylon strap ratcheting tooth-by-tooth through locking buckle',
  defaultLabel: 'Cinch to lock',
  defaultDoneLabel: 'LOCKED TIGHT',
  soundPreset: 'zip_tie',
  completionThreshold: 0.86,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.33,
    letterSpacing: 1.0,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.37,
    letterSpacing: 2.2,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.66);

  float cinch = max(u_progress, u_maxProgress);
  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.16;
  float pullX = mix(startX, endX, cinch);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Matte industrial dark slate harness housing
    vec3 housing = vec3(0.16, 0.175, 0.195) * (0.90 + 0.13 * p.y);
    housing *= mix(0.68, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed horizontal cable-tie channel
    float dChannel = sdRoundBox(p, vec2(halfLen - 0.10, 0.42), 0.12);
    housing = mix(housing, vec3(0.08, 0.09, 0.105), aaStep(dChannel) * 0.90);

    // ----- High-Vis Safety-Orange Serrated Nylon Cable-Tie Strap (Left of pullX) -----
    float strapMask = aaStep(abs(p.y) - 0.34) * aaStep(p.x - pullX) * step(0.015, cinch);
    if (strapMask > 0.001) {
      // Crisp molded transverse ratchet teeth scrolling with cinch progress!
      float toothPitch = 0.14;
      float tx = fract((p.x - pullX) / toothPitch);
      float ridge = smoothstep(0.18, 0.55, tx) * smoothstep(0.95, 0.65, tx);
      // Slight raised side rails flanking the serrated teeth
      float sideRail = smoothstep(0.22, 0.30, abs(p.y));
      float toothShade = mix(0.76 + 0.28 * ridge, 0.96, sideRail);

      vec3 safetyOrange = vec3(0.98, 0.41, 0.08) * toothShade * (0.92 + 0.10 * p.y);
      housing = mix(housing, safetyOrange, strapMask);
    }

    // Prompt text vs Locked Tight readout
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.25, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    housing = mix(housing, vec3(0.88, 0.90, 0.92), lbl * lblFade * 0.88);
    housing = mix(housing, vec3(0.11, 0.10, 0.09), doneTxt * doneFade * 0.94);

    // Chunky molded locking ratchet head anchored on the far left!
    vec2 headP = p - vec2(-halfLen - 0.02, 0.0);
    float dHead = sdRoundBox(headP, vec2(0.36, 0.56), 0.12);
    float headMask = aaStep(dHead);
    if (headMask > 0.001) {
      vec3 headCol = vec3(0.94, 0.38, 0.07) * (0.76 + 0.28 * smoothstep(-0.5, 0.5, headP.y));
      // Dark internal stainless steel pawl slot
      float slot = aaStep(sdRoundBox(headP, vec2(0.14, 0.26), 0.04));
      headCol = mix(headCol, vec3(0.14, 0.15, 0.17), slot * 0.88);
      housing = mix(housing, headCol, headMask);
    }

    outCol = over(outCol, vec4(housing, pillMask));
  }

  // ----- Molded Tapered Orange Zip-Tie Tail Pull Grip -----
  vec2 tp = p - vec2(pullX, 0.0);
  float dTail = sdRoundBox(tp, vec2(0.34, 0.42), 0.14);
  float dSh = sdRoundBox(tp - vec2(0.05, -0.08), vec2(0.34, 0.42), 0.14);
  outCol = over(outCol, vec4(0.03, 0.03, 0.04, smoothstep(0.18, -0.03, dSh) * 0.45));

  float tMask = aaStep(dTail);
  if (tMask > 0.001) {
    float bevel = smoothstep(0.0, 0.08, -dTail);
    float grip = 0.84 + 0.16 * sin(tp.x * 38.0);
    vec3 tipOrange = vec3(1.0, 0.45, 0.10) * grip * (0.78 + 0.24 * smoothstep(-0.4, 0.4, tp.y)) * mix(0.68, 1.0, bevel);
    outCol = over(outCol, vec4(tipOrange, tMask));
  }

  return outCol;
}
`,
};
