import type { SwipeSkin } from '../core/types';

export const braunRamsSkin: SwipeSkin = {
  id: 'braun_rams',
  name: 'Braun Rams Minimal',
  zhName: '博朗工业极简',
  category: 'Modern UI',
  tagline: 'Warm matte polycarbonate, recessed acoustic dots & iconic Dieter Rams orange thumb',
  defaultLabel: 'Slide to engage',
  defaultDoneLabel: 'ENGAGED',
  soundPreset: 'ui_soft',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.33,
    letterSpacing: 0.8,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.36,
    letterSpacing: 2.0,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.50);

  float startX = -halfLen + 0.08;
  float endX = halfLen - 0.08;
  float thumbX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float matte = (vnoise(p * 125.0) - 0.5) * 0.018;

    // Signature Dieter Rams warm off-white matte ABS polycarbonate
    vec3 poly = vec3(0.935, 0.928, 0.908) + matte;
    poly *= mix(0.91, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed inner channel track with delicate top cast shadow
    float dRecess = sdPill(p, halfLen - 0.02, 0.80);
    float recMask = aaStep(dRecess);
    if (recMask > 0.001) {
      vec3 well = vec3(0.875, 0.868, 0.848) * (0.93 + 0.07 * smoothstep(0.8, -0.8, p.y));
      // Minimalist Braun micro-dot calibration row along lower edge
      if (p.x > startX + 0.4 && p.x < endX - 0.2) {
        float u = (p.x - startX) / max(0.01, endX - startX);
        float dotCell = length(vec2((fract(u * 14.0) - 0.5) * 0.42, p.y + 0.56));
        float dots = aaStep(dotCell - 0.045);
        vec3 dotCol = mix(vec3(0.68, 0.67, 0.64), vec3(0.92, 0.37, 0.11), step(p.x, thumbX));
        well = mix(well, dotCol, dots * 0.85);
      }
      poly = mix(poly, well, recMask);
    }

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    poly = mix(poly, vec3(0.22, 0.22, 0.21), lbl * lblFade * 0.88);
    poly = mix(poly, vec3(0.88, 0.33, 0.09), doneTxt * doneFade * 0.96);

    outCol = over(outCol, vec4(poly, pillMask));
  }

  // ----- Iconic Concave Braun-Orange Matte Tactile Circular Thumb -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float rT = 0.72;
  float dThumb = sdCircle(tp, rT);
  float dSh = sdCircle(tp - vec2(0.03, -0.07), rT);
  outCol = over(outCol, vec4(0.18, 0.14, 0.10, smoothstep(0.18, -0.03, dSh) * 0.30));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float r = length(tp) / rT;
    // Concave finger-dish lighting (bottom-inside catches light, top-inside shaded!)
    float dish = smoothstep(0.85, 0.15, r) * (-tp.y / rT) * 0.16;
    float rim = smoothstep(0.76, 0.96, r) * (tp.y / rT) * 0.14;
    vec3 braunOrange = vec3(0.93, 0.37, 0.11) * (0.94 + dish + rim + u_hover * 0.03);
    // Tiny white precision center dot
    braunOrange = mix(braunOrange, vec3(0.98, 0.97, 0.95), aaStep(sdCircle(tp, 0.11)) * 0.90);
    outCol = over(outCol, vec4(braunOrange, tMask));
  }

  return outCol;
}
`,
};
