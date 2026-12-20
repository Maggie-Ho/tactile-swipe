import type { SwipeSkin } from '../core/types';

export const cardsSkin: SwipeSkin = {
  id: 'cards',
  name: 'Casino Card Fan',
  zhName: '扑克牌扇形发牌',
  category: 'Deal',
  tagline: 'Emerald casino poker felt with gold-trimmed playing cards fanning into a Royal hand',
  defaultLabel: 'Fan to deal hand',
  defaultDoneLabel: 'ROYAL FLUSH ♠',
  soundPreset: 'cards',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.33,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.35,
    letterSpacing: 2.0,
    uppercase: true,
    offsetX: -0.14,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.68);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Classic casino emerald poker table baize felt + gold trim oval!
    float feltNoise = (vnoise(p * 110.0) - 0.5) * 0.055;
    vec3 felt = mix(vec3(0.06, 0.24, 0.15), vec3(0.11, 0.36, 0.22), 1.0 - length(p * vec2(0.18, 0.72))) + feltNoise;
    felt *= mix(0.70, 1.0, smoothstep(0.0, 0.14, edgeDist));

    float goldOval = smoothstep(0.025, 0.005, abs(edgeDist - 0.16));
    felt = mix(felt, vec3(0.88, 0.72, 0.32), goldOval * 0.78);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.08, 0.40, u_progress);
    float doneFade = smoothstep(0.45, 0.92, u_progress);

    felt = mix(felt, vec3(0.95, 0.92, 0.80), lbl * lblFade * 0.88);
    felt = mix(felt, vec3(1.0, 0.88, 0.46), doneTxt * doneFade * 0.96);

    outCol = over(outCol, vec4(felt, pillMask));
  }

  // ----- 5 Crisp Layered Playing Cards Fanning into a Compact Winning Hand on Right! -----
  float startX = -halfLen + 0.12;
  float fanCenter = halfLen - 0.52;

  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    // Cards travel together across the felt and fan gracefully into a crisp poker hand on the right!
    float handX = fanCenter + (fi - 2.0) * 0.24;
    float cx = mix(startX + fi * 0.035, handX, u_progress);
    float cy = -abs(fi - 2.0) * 0.035 * u_progress;
    float angle = (fi - 2.0) * 0.11 * u_progress;

    vec2 cp = rot2(-angle) * (p - vec2(cx, cy));
    float dCard = sdRoundBox(cp, vec2(0.36, 0.58), 0.075);
    float dSh = sdRoundBox(cp - vec2(0.05, -0.08), vec2(0.36, 0.58), 0.075);
    outCol = over(outCol, vec4(0.02, 0.08, 0.04, smoothstep(0.14, -0.02, dSh) * 0.30));

    float cMask = aaStep(dCard);
    if (cMask > 0.001) {
      vec3 ivory = vec3(0.985, 0.978, 0.955) * (0.94 + 0.06 * smoothstep(-0.6, 0.6, cp.y));
      // Crimson or charcoal decorative card back / face pips
      float border = smoothstep(0.022, 0.006, abs(sdRoundBox(cp, vec2(0.32, 0.54), 0.05)));
      vec3 suitCol = (mod(fi, 2.0) < 0.5) ? vec3(0.78, 0.13, 0.16) : vec3(0.12, 0.13, 0.16);
      ivory = mix(ivory, suitCol, border * 0.65);

      // Center geometric diamond/spade emblem on each card!
      float pip = aaStep((abs(cp.x) * 1.3 + abs(cp.y)) - 0.16);
      ivory = mix(ivory, suitCol, pip * 0.90);

      outCol = over(outCol, vec4(ivory, cMask));
    }
  }

  return outCol;
}
`,
};
