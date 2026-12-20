import type { SwipeSkin } from '../core/types';

export const editorialInkSkin: SwipeSkin = {
  id: 'editorial_ink',
  name: 'Editorial Paper Ink',
  zhName: 'Notion 纸墨极简',
  category: 'Modern UI',
  tagline: 'Warm editorial stone pill with razor-sharp 1px charcoal border & inverting ink fill',
  defaultLabel: 'Slide to publish',
  defaultDoneLabel: 'Published',
  soundPreset: 'ui_soft',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.34,
    letterSpacing: 0.3,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 650,
    fontSizeScale: 0.36,
    letterSpacing: 0.4,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.01 + u_hover * 0.06, 0.36);

  float startX = -halfLen + 0.06;
  float endX = halfLen - 0.06;
  float thumbX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Crisp warm editorial stone card (#FAF9F5) vs rich archival charcoal ink (#191816)!
    vec3 paper = vec3(0.98, 0.976, 0.962);
    vec3 ink   = vec3(0.105, 0.102, 0.096);

    float fillMask = aaStep(p.x - thumbX) * step(0.015, u_progress);
    float filled = max(fillMask, u_done);
    vec3 surface = mix(paper, ink, filled);

    // Razor-sharp 1.5px archival hairline border (adapts subtly on ink side for dark-mode clarity)
    float hairline = smoothstep(0.065, 0.015, edgeDist);
    vec3 borderCol = mix(ink, vec3(0.42, 0.41, 0.39), filled);
    surface = mix(surface, borderCol, hairline * 0.92);

    // Editorial high-contrast inverting typography (charcoal on paper -> warm white on ink!)
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.06, 0.30, u_doneElapsed) * u_done;

    vec3 lblCol = mix(ink, paper, filled);
    surface = mix(surface, lblCol, lbl * lblFade * 0.92);
    surface = mix(surface, paper, doneTxt * doneFade * 0.96);

    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- Minimalist Solid Ink Circular Thumb with Crisp White Arrow -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float rT = 0.78;
  float dThumb = sdCircle(tp, rT);
  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    // When fully published on dark ink track, thumb inverts cleanly to crisp paper white!
    vec3 thumbBg = mix(vec3(0.11, 0.105, 0.10), vec3(0.98, 0.976, 0.962), u_done);
    vec3 arrowCol = mix(vec3(0.98, 0.976, 0.962), vec3(0.11, 0.105, 0.10), u_done);

    float dShaft = sdSegment(tp, vec2(-0.18, 0.0), vec2(0.16, 0.0)) - 0.042;
    float dHead = min(
      sdSegment(tp, vec2(0.02, 0.16), vec2(0.17, 0.0)),
      sdSegment(tp, vec2(0.02, -0.16), vec2(0.17, 0.0))
    ) - 0.042;
    float dCheck = min(
      sdSegment(tp, vec2(-0.20, -0.02), vec2(-0.04, -0.18)),
      sdSegment(tp, vec2(-0.04, -0.18), vec2(0.22, 0.18))
    ) - 0.052;
    float icon = mix(aaStep(min(dShaft, dHead)), aaStep(dCheck), u_done);

    outCol = over(outCol, vec4(mix(thumbBg, arrowCol, icon * 0.95), tMask));
  }

  return outCol;
}
`,
};
