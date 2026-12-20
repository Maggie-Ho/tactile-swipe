import type { SwipeSkin } from '../core/types';

export const measureSkin: SwipeSkin = {
  id: 'measure',
  name: 'Steel Tape Measure',
  zhName: '黄色钢卷尺抽拉',
  category: 'Measure',
  tagline: 'Hi-vis yellow calibrated steel ruler blade pulling out of a rubberized contractor case',
  defaultLabel: 'Pull to measure',
  defaultDoneLabel: '100 CM · OK',
  soundPreset: 'measure',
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

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.12;
  float hookX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Rugged matte-black rubberized contractor housing bed
    float rubber = (vnoise(p * 90.0) - 0.5) * 0.035;
    vec3 caseCol = vec3(0.135, 0.14, 0.15) * (0.90 + 0.14 * p.y) + rubber;
    caseCol *= mix(0.68, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed track guide
    float lbl = sampleLabel(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.25, u_progress);
    caseCol = mix(caseCol, vec3(0.88, 0.88, 0.86), lbl * lblFade * 0.84);

    // ----- Extended Hi-Vis Yellow Calibrated Steel Tape Blade (Left of hookX) -----
    float bladeMask = aaStep(abs(p.y) - 0.72) * aaStep(p.x - hookX) * step(0.015, u_progress);
    if (bladeMask > 0.001) {
      // Concave curved spring-steel yellow enamel shading
      float curveLight = 0.86 + 0.18 * cos(p.y * 2.2);
      vec3 tapeYellow = vec3(0.98, 0.79, 0.10) * curveLight;

      // Crisp black millimeter & centimeter calibration tick marks along top & bottom edges!
      float bladeX = hookX - p.x; // ruler 0 starts at the steel hook tip!
      float mmCell = abs(fract(bladeX * 5.0) - 0.5);
      float isHalfCm = step(0.92, abs(cos(bladeX * 5.0 * PI / 5.0)));
      float isCm = step(0.96, abs(cos(bladeX * 5.0 * PI / 10.0)));
      float tickH = 0.13 + isHalfCm * 0.08 + isCm * 0.09;

      float tickX = smoothstep(0.14, 0.05, mmCell);
      float tickTop = smoothstep(0.72 - tickH - 0.02, 0.72 - tickH, p.y);
      float tickBot = smoothstep(0.72 - tickH - 0.02, 0.72 - tickH, -p.y);
      float ticks = tickX * max(tickTop, tickBot);
      // Red accent on major cm marks!
      vec3 tickCol = mix(vec3(0.10, 0.10, 0.10), vec3(0.82, 0.14, 0.12), isCm);
      tapeYellow = mix(tapeYellow, tickCol, ticks * 0.92);

      // Bold black measurement confirmed readout printed along the extended steel blade!
      float doneTxt = sampleDone(p);
      tapeYellow = mix(tapeYellow, vec3(0.10, 0.10, 0.11), doneTxt * smoothstep(0.35, 0.85, u_progress) * 0.94);

      caseCol = mix(caseCol, tapeYellow, bladeMask);
    }

    outCol = over(outCol, vec4(caseCol, pillMask));
  }

  // ----- Riveted Brushed-Steel End Hook Tip -----
  vec2 hp = p - vec2(hookX, 0.0);
  float dHook = sdRoundBox(hp, vec2(0.22, 0.74), 0.07);
  float dSh = sdRoundBox(hp - vec2(0.05, -0.09), vec2(0.22, 0.74), 0.07);
  outCol = over(outCol, vec4(0.03, 0.03, 0.03, smoothstep(0.18, -0.03, dSh) * 0.46));

  float hMask = aaStep(dHook);
  if (hMask > 0.001) {
    float brush = brushedMetal(hp * 2.5, 0.0);
    float bevel = smoothstep(0.0, 0.07, -dHook);
    vec3 steel = vec3(0.78, 0.81, 0.85) * (0.72 + 0.28 * smoothstep(-0.7, 0.7, hp.y) + (brush - 0.5) * 0.12) * mix(0.65, 1.0, bevel);
    // 2 brass rivets securing the steel hook to the yellow blade
    float rivets = max(aaStep(sdCircle(hp - vec2(-0.05, 0.34), 0.075)), aaStep(sdCircle(hp - vec2(-0.05, -0.34), 0.075)));
    steel = mix(steel, vec3(0.84, 0.68, 0.28), rivets);
    outCol = over(outCol, vec4(steel, hMask));
  }

  return outCol;
}
`,
};
