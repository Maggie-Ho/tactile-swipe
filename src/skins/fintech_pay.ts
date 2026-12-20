import type { SwipeSkin } from '../core/types';

export const fintechPaySkin: SwipeSkin = {
  id: 'fintech_pay',
  name: 'Fintech Pay Pill',
  zhName: '现代金融支付确认',
  category: 'Modern UI',
  tagline: 'Stripe-inspired elevated indigo pill with silky emerald settlement sweep & check morph',
  defaultLabel: 'Slide to pay $29.00',
  defaultDoneLabel: 'Paid · $29.00',
  soundPreset: 'ui_crisp',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.36,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.56);

  float startX = -halfLen + 0.06;
  float endX = halfLen - 0.06;
  float thumbX = mix(startX, endX, u_progress);
  float settled = smoothstep(0.0, 0.28, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Rich Stripe-indigo base track transitioning smoothly to crisp emerald settlement green!
    vec3 indigo = mix(vec3(0.24, 0.25, 0.72), vec3(0.36, 0.34, 0.88), 0.5 + 0.5 * p.y);
    vec3 emerald = mix(vec3(0.05, 0.54, 0.42), vec3(0.09, 0.72, 0.54), 0.5 + 0.5 * p.y);

    // Silky luminous fill sweeping behind the thumb!
    float fillMask = smoothstep(thumbX + 0.14, thumbX - 0.12, p.x) * step(0.015, u_progress);
    vec3 track = mix(indigo, emerald, max(fillMask * 0.88, settled));

    // Subtle diagonal silk sheen sweeping cleanly on completion
    float sheenPos = -halfLen - 1.0 + u_doneElapsed * 9.0;
    float sheen = exp(-pow((p.x - p.y * 0.5 - sheenPos) * 1.2, 2.0)) * 0.28 * u_done;
    track += vec3(0.85, 1.0, 0.95) * sheen;

    // Crisp subtle top inner catchlight
    track += vec3(0.25, 0.28, 0.42) * smoothstep(0.09, 0.01, edgeDist) * smoothstep(-0.2, 0.8, p.y) * 0.55;

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;

    track = mix(track, vec3(0.97, 0.98, 1.0), lbl * lblFade * 0.94);
    track = mix(track, vec3(0.98, 1.0, 0.99), doneTxt * settled * 0.98);

    outCol = over(outCol, vec4(track, pillMask));
  }

  // ----- Elevated Crisp White Circular Thumb with Indigo -> Emerald Check Morph -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float rT = 0.80;
  float dThumb = sdCircle(tp, rT);
  float dSh = sdCircle(tp - vec2(0.02, -0.07), rT);
  outCol = over(outCol, vec4(0.06, 0.08, 0.24, smoothstep(0.20, -0.03, dSh) * 0.36));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    vec3 white = vec3(0.99, 0.992, 1.0) * (0.94 + 0.06 * smoothstep(-rT, rT, tp.y));
    float dChev = min(
      sdSegment(tp, vec2(-0.08, 0.20), vec2(0.14, 0.0)),
      sdSegment(tp, vec2(-0.08, -0.20), vec2(0.14, 0.0))
    ) - 0.055;
    float dCheck = min(
      sdSegment(tp, vec2(-0.20, -0.02), vec2(-0.04, -0.18)),
      sdSegment(tp, vec2(-0.04, -0.18), vec2(0.22, 0.18))
    ) - 0.055;
    vec3 iconCol = mix(vec3(0.28, 0.28, 0.78), vec3(0.06, 0.62, 0.46), u_done);
    white = mix(white, iconCol, mix(aaStep(dChev), aaStep(dCheck), u_done) * 0.95);
    outCol = over(outCol, vec4(white, tMask));
  }

  return outCol;
}
`,
};
