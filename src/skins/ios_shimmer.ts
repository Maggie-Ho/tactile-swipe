import type { SwipeSkin } from '../core/types';

export const iosShimmerSkin: SwipeSkin = {
  id: 'ios_shimmer',
  name: 'iOS Shimmer Slide',
  zhName: '苹果流光滑动解锁',
  category: 'Modern UI',
  tagline: 'Classic dark frosted glass pill with sweeping metallic text shimmer & circular thumb',
  defaultLabel: 'slide to unlock',
  defaultDoneLabel: 'Unlocked',
  soundPreset: 'ui_glass',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 500,
    fontSizeScale: 0.35,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 600,
    fontSizeScale: 0.36,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.62);

  float startX = -halfLen + 0.04;
  float endX = halfLen - 0.04;
  float thumbX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Deep translucent Apple frosted charcoal glass track
    vec3 track = mix(vec3(0.11, 0.12, 0.145), vec3(0.17, 0.185, 0.215), 0.5 + 0.5 * p.y);
    // Subtle inner top shadow + lower rim reflection
    track *= mix(0.76, 1.0, smoothstep(0.0, 0.16, edgeDist));
    float innerRim = smoothstep(0.07, 0.01, edgeDist);
    track += vec3(0.28, 0.30, 0.35) * innerRim * (0.4 + 0.4 * -p.y);

    // Silky Apple-green confirmation fill glow on completion
    float doneGlow = smoothstep(0.0, 0.30, u_doneElapsed) * u_done;
    track = mix(track, vec3(0.10, 0.56, 0.32) * (0.85 + 0.18 * p.y), doneGlow * 0.85);

    // Classic sweeping silver shimmer highlight across the prompt text!
    float sweepX = mix(-halfLen - 0.6, halfLen + 0.6, fract(u_time * 0.45 + 0.28));
    float shimmer = exp(-pow((p.x - sweepX) * 1.1, 2.0));
    float lbl = sampleLabel(p);
    // Text fades cleanly away as thumb slides across it (authentic iOS slide behavior!)
    float lblFade = smoothstep(0.45, 0.0, u_progress) * (1.0 - u_done);
    vec3 lblCol = mix(vec3(0.56, 0.59, 0.65), vec3(1.0, 1.0, 1.0), shimmer);
    track = mix(track, lblCol, lbl * lblFade * 0.94);

    float doneTxt = sampleDone(p);
    track = mix(track, vec3(0.96, 1.0, 0.97), doneTxt * doneGlow * 0.96);

    outCol = over(outCol, vec4(track, pillMask));
  }

  // ----- Crisp Elevated Pure-White Circular Apple Thumb with Precision Arrow -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float rThumb = 0.82;
  float dThumb = sdCircle(tp, rThumb);
  float dSh = sdCircle(tp - vec2(0.02, -0.07), rThumb);
  outCol = over(outCol, vec4(0.02, 0.03, 0.05, smoothstep(0.20, -0.03, dSh) * 0.42));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float dome = 0.92 + 0.08 * smoothstep(-rThumb, rThumb, tp.y) + u_hover * 0.03;
    vec3 white = vec3(0.985, 0.988, 0.995) * dome;
    // Crisp right chevron -> transforms cleanly into subtle green checkmark on done!
    float dChev = min(
      sdSegment(tp, vec2(-0.10, 0.22), vec2(0.14, 0.0)),
      sdSegment(tp, vec2(-0.10, -0.22), vec2(0.14, 0.0))
    ) - 0.055;
    float dCheck = min(
      sdSegment(tp, vec2(-0.22, -0.02), vec2(-0.04, -0.20)),
      sdSegment(tp, vec2(-0.04, -0.20), vec2(0.24, 0.18))
    ) - 0.055;
    vec3 iconCol = mix(vec3(0.14, 0.15, 0.18), vec3(0.10, 0.64, 0.35), u_done);
    float iconMask = mix(aaStep(dChev), aaStep(dCheck), u_done);
    white = mix(white, iconCol, iconMask * 0.92);

    outCol = over(outCol, vec4(white, tMask));
  }

  return outCol;
}
`,
};
