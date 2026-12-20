import type { SwipeSkin } from '../core/types';

export const softClaySkin: SwipeSkin = {
  id: 'soft_clay',
  name: 'Neumorphic Soft Clay',
  zhName: '新拟态柔光黏土',
  category: 'Modern UI',
  tagline: 'Sculpted warm-stone soft UI groove with dual studio shadows & silicone cushion thumb',
  defaultLabel: 'Slide gently',
  defaultDoneLabel: 'Completed',
  soundPreset: 'ui_soft',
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

  // Classic soft neumorphic dual outer shadow (warm highlight top-left, soft cool shadow bottom-right)
  float dOutSh = sdPill(p - vec2(0.08, -0.10), halfLen, 0.98);
  vec4 outCol = vec4(0.70, 0.72, 0.76, smoothstep(0.32, -0.04, dOutSh) * 0.45);

  float startX = -halfLen + 0.06;
  float endX = halfLen - 0.06;
  float thumbX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    vec3 clay = vec3(0.922, 0.928, 0.942);

    // Smooth recessed inner groove with top-left inner shadow & bottom-right bounce highlight!
    float dInnerTopSh = sdPill(p - vec2(0.07, -0.09), halfLen - 0.02, 0.84);
    float dInnerBotHi = sdPill(p - vec2(-0.07, 0.09), halfLen - 0.02, 0.84);
    float inDark = smoothstep(-0.05, 0.25, dInnerTopSh) * smoothstep(0.28, 0.0, edgeDist);
    float inLight = smoothstep(-0.05, 0.25, dInnerBotHi) * smoothstep(0.28, 0.0, edgeDist);
    clay -= vec3(0.11, 0.115, 0.125) * inDark;
    clay += vec3(0.07, 0.07, 0.07) * inLight;

    // Soft pastel lavender-sky pillow fill sweeping inside groove
    float fillM = smoothstep(thumbX + 0.15, thumbX - 0.20, p.x) * step(0.02, u_progress);
    vec3 pastel = mix(vec3(0.76, 0.84, 0.98), vec3(0.70, 0.92, 0.84), u_done);
    clay = mix(clay, pastel, fillM * 0.55);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    clay = mix(clay, vec3(0.36, 0.39, 0.46), lbl * lblFade * 0.86);
    clay = mix(clay, vec3(0.12, 0.44, 0.38), doneTxt * doneFade * 0.92);

    outCol = over(outCol, vec4(clay, pillMask));
  }

  // ----- Pillowy Soft-Clay Elevated Silicone Thumb -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float rT = 0.78;
  float dThumb = sdCircle(tp, rT);
  float dSh = sdCircle(tp - vec2(0.06, -0.09), rT);
  outCol = over(outCol, vec4(0.58, 0.62, 0.69, smoothstep(0.26, -0.04, dSh) * 0.52));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float r = length(tp) / rT;
    float dome = sqrt(max(0.0, 1.0 - r * r));
    vec3 knob = vec3(0.935, 0.942, 0.955) + vec3(0.06) * smoothstep(-rT, rT, tp.y - tp.x * 0.5) * dome;
    // Soft glowing status center bead
    vec3 beadCol = mix(vec3(0.45, 0.58, 0.92), vec3(0.16, 0.78, 0.60), u_done);
    knob = mix(knob, beadCol, aaStep(sdCircle(tp, 0.16)) * 0.88);
    outCol = over(outCol, vec4(knob, tMask));
  }

  return outCol;
}
`,
};
