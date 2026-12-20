import type { SwipeSkin } from '../core/types';

export const spotlightBorderSkin: SwipeSkin = {
  id: 'spotlight_border',
  name: 'Raycast Neon Halo',
  zhName: 'Raycast 流光边框',
  category: 'Modern UI',
  tagline: 'Frosted obsidian pill ringed by a living iridescent neon aura border that charges on drag',
  defaultLabel: 'Swipe to run command',
  defaultDoneLabel: 'Executed ⌘',
  soundPreset: 'ui_crisp',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.33,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.36,
    letterSpacing: 0.6,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);

  float startX = -halfLen + 0.08;
  float endX = halfLen - 0.08;
  float thumbX = mix(startX, endX, u_progress);

  // Flowing iridescent Raycast/AI neon palette orbiting around the pill perimeter!
  float ang = atan(p.y, p.x * 0.45) - u_time * 1.6 - u_progress * 4.0;
  vec3 neon = 0.55 + 0.45 * cos(ang + vec3(0.0, 2.0, 4.1));

  // Soft outer ambient neon bloom spilling outside the pill!
  float outerGlow = exp(-max(0.0, dPill) * 6.5) * (0.18 + 0.34 * u_progress + 0.20 * u_done);
  vec4 outCol = over(pillDropShadow(p, halfLen, 1.0, 1.02, 0.62), vec4(neon, outerGlow));

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Deep obsidian frosted interior
    vec3 bg = vec3(0.068, 0.068, 0.088);
    // Subtle translucent neon wash trailing behind thumb
    float trail = smoothstep(thumbX + 0.15, thumbX - 0.35, p.x) * step(0.02, u_progress);
    bg += neon * trail * 0.16;

    // Razor-crisp glowing neon gradient perimeter stroke!
    float border = smoothstep(0.11, 0.02, edgeDist);
    bg = mix(bg, neon * (0.85 + 0.35 * u_progress), border * 0.92);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.06, 0.32, u_doneElapsed) * u_done;

    bg = mix(bg, vec3(0.92, 0.93, 0.98), lbl * lblFade * 0.92);
    bg = mix(bg, vec3(1.0, 0.99, 1.0), doneTxt * doneFade * 0.98);

    outCol = over(outCol, vec4(bg, pillMask));
  }

  // ----- Frosted Dark-Glass Glowing Pill Thumb -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float dThumb = sdRoundBox(tp, vec2(0.66, 0.72), 0.66);
  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float rim = smoothstep(0.10, 0.015, -dThumb);
    vec3 thumbCol = vec3(0.14, 0.14, 0.19) * (0.85 + 0.20 * smoothstep(-0.7, 0.7, tp.y));
    thumbCol = mix(thumbCol, neon * 1.15, rim * 0.90);
    // Crisp white command chevron
    float dArr = min(
      sdSegment(tp, vec2(-0.10, 0.18), vec2(0.12, 0.0)),
      sdSegment(tp, vec2(-0.10, -0.18), vec2(0.12, 0.0))
    ) - 0.048;
    thumbCol = mix(thumbCol, vec3(1.0), aaStep(dArr) * 0.95);
    outCol = over(outCol, vec4(thumbCol, tMask));
  }

  return outCol;
}
`,
};
