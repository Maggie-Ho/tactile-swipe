import type { SwipeSkin } from '../core/types';

export const linearDarkSkin: SwipeSkin = {
  id: 'linear_dark',
  name: 'Linear Dark Chrome',
  zhName: 'Linear 极简暗黑',
  category: 'Modern UI',
  tagline: 'Obsidian SaaS surface, reactive 1px luminous border spotlight & indigo completion glow',
  defaultLabel: 'Slide to ship',
  defaultDoneLabel: 'Shipped',
  soundPreset: 'ui_crisp',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 500,
    fontSizeScale: 0.34,
    letterSpacing: 0.4,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 650,
    fontSizeScale: 0.36,
    letterSpacing: 0.6,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.64);

  float startX = -halfLen + 0.08;
  float endX = halfLen - 0.08;
  float thumbX = mix(startX, endX, u_progress);
  float doneT = smoothstep(0.0, 0.30, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Ultra-refined obsidian dark SaaS surface (#0F1014)
    vec3 bg = vec3(0.062, 0.066, 0.082) + vec3(0.015, 0.018, 0.025) * smoothstep(-0.8, 0.9, p.y);

    // Subtle reactive indigo radial spotlight tracking the thumb!
    float spot = exp(-length((p - vec2(thumbX, 0.0)) * vec2(0.55, 0.9)) * 1.25);
    bg += vec3(0.36, 0.38, 0.96) * spot * (0.22 + 0.18 * u_progress);

    // Subtle progress veil behind thumb
    float progFill = smoothstep(thumbX + 0.1, thumbX - 0.25, p.x) * step(0.02, u_progress);
    bg = mix(bg, bg + vec3(0.22, 0.24, 0.62) * 0.32, progFill);

    // Razor-sharp 1px luminous Linear-style perimeter border brightening near thumb!
    float border = smoothstep(0.075, 0.015, edgeDist);
    vec3 borderCol = mix(vec3(0.24, 0.26, 0.32), vec3(0.55, 0.58, 1.0), clamp(spot * 1.1 + doneT * 0.85, 0.0, 1.0));
    bg = mix(bg, borderCol, border * 0.82);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;

    bg = mix(bg, vec3(0.84, 0.86, 0.92), lbl * lblFade * 0.90);
    bg = mix(bg, vec3(0.82, 0.86, 1.0), doneTxt * doneT * 0.98);

    outCol = over(outCol, vec4(bg, pillMask));
  }

  // ----- Sleek Dark-Chrome Elevated Pill Thumb with Indigo Inner Rim -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float dThumb = sdRoundBox(tp, vec2(0.68, 0.74), 0.68);
  float dSh = sdRoundBox(tp - vec2(0.03, -0.07), vec2(0.68, 0.74), 0.68);
  outCol = over(outCol, vec4(0.0, 0.0, 0.02, smoothstep(0.18, -0.03, dSh) * 0.55));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float rim = smoothstep(0.08, 0.01, -dThumb);
    vec3 chrome = mix(vec3(0.14, 0.15, 0.19), vec3(0.24, 0.26, 0.33), 0.5 + 0.5 * smoothstep(-0.7, 0.7, tp.y));
    chrome = mix(chrome, mix(vec3(0.46, 0.49, 0.62), vec3(0.56, 0.60, 1.0), 0.35 + 0.65 * doneT), rim * 0.85);

    // Crisp minimal right arrow icon
    float dShaft = sdSegment(tp, vec2(-0.18, 0.0), vec2(0.16, 0.0)) - 0.036;
    float dHead = min(
      sdSegment(tp, vec2(0.03, 0.14), vec2(0.17, 0.0)),
      sdSegment(tp, vec2(0.03, -0.14), vec2(0.17, 0.0))
    ) - 0.036;
    chrome = mix(chrome, vec3(0.95, 0.96, 1.0), aaStep(min(dShaft, dHead)) * 0.92);

    outCol = over(outCol, vec4(chrome, tMask));
  }

  return outCol;
}
`,
};
