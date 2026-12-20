import type { SwipeSkin } from '../core/types';

export const dangerZoneSkin: SwipeSkin = {
  id: 'danger_zone',
  name: 'Destructive Confirm',
  zhName: '现代高危删除确认',
  category: 'Modern UI',
  tagline: 'Refined SaaS crimson glass track with subtle hazard micro-hatch replacing confirm modals',
  defaultLabel: 'Slide to delete project',
  defaultDoneLabel: 'Deleted',
  soundPreset: 'ui_danger',
  completionThreshold: 0.88,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.33,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.36,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.09, 0.56);

  float startX = -halfLen + 0.08;
  float endX = halfLen - 0.08;
  float thumbX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Refined muted rose-tinted dark SaaS container (escalates cleanly to crimson!)
    vec3 baseTrack = vec3(0.145, 0.085, 0.095);
    // Ultra-subtle diagonal caution micro-hatch pattern!
    float hatch = smoothstep(0.45, 0.55, sin((p.x + p.y) * 16.0));
    baseTrack += vec3(0.04, 0.015, 0.02) * hatch * (0.45 + 0.55 * u_progress);

    // Bold crimson fill expanding behind the sliding danger thumb!
    float fillMask = smoothstep(thumbX + 0.12, thumbX - 0.14, p.x) * step(0.015, u_progress);
    vec3 crimsonFill = mix(vec3(0.76, 0.16, 0.19), vec3(0.90, 0.22, 0.24), 0.5 + 0.5 * p.y);
    vec3 track = mix(baseTrack, crimsonFill, max(fillMask * 0.92, u_done));

    // Crisp 1px rose-red perimeter border intensifying as progress approaches 100%!
    float border = smoothstep(0.08, 0.015, edgeDist);
    track = mix(track, vec3(0.95, 0.34, 0.36), border * (0.38 + 0.52 * u_progress));

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.32, u_doneElapsed) * u_done;

    track = mix(track, vec3(0.98, 0.82, 0.83), lbl * lblFade * 0.92);
    track = mix(track, vec3(1.0, 0.96, 0.96), doneTxt * doneFade * 0.98);

    outCol = over(outCol, vec4(track, pillMask));
  }

  // ----- Tactile Coral-Crimson Elevated Pill Thumb with Warning Chevron -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float dThumb = sdRoundBox(tp, vec2(0.66, 0.74), 0.66);
  float dSh = sdRoundBox(tp - vec2(0.03, -0.07), vec2(0.66, 0.74), 0.66);
  outCol = over(outCol, vec4(0.14, 0.02, 0.03, smoothstep(0.18, -0.03, dSh) * 0.45));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float bevel = smoothstep(0.0, 0.08, -dThumb);
    vec3 redBtn = mix(vec3(0.84, 0.19, 0.22), vec3(0.96, 0.28, 0.29), 0.5 + 0.5 * smoothstep(-0.7, 0.7, tp.y)) * mix(0.78, 1.0, bevel);
    // Crisp white X / double-chevron danger icon
    float dX = min(
      sdSegment(tp, vec2(-0.16, 0.16), vec2(0.16, -0.16)),
      sdSegment(tp, vec2(-0.16, -0.16), vec2(0.16, 0.16))
    ) - 0.052;
    redBtn = mix(redBtn, vec3(1.0, 0.97, 0.97), aaStep(dX) * 0.92);
    outCol = over(outCol, vec4(redBtn, tMask));
  }

  return outCol;
}
`,
};
