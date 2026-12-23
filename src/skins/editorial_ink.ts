import type { SwipeSkin } from '../core/types';

export const editorialInkSkin: SwipeSkin = {
  id: 'editorial_ink',
  name: 'Swiss Editorial Ink',
  zhName: '瑞士纸墨极简',
  category: 'Modern UI',
  tagline: 'Archival cotton-rag paper with pixel-accurate negative ink inversion, registration ticks & vermilion thread',
  defaultLabel: 'Slide to publish',
  defaultDoneLabel: 'PUBLISHED',
  soundPreset: 'ui_soft',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 550,
    fontSizeScale: 0.34,
    letterSpacing: 0.35,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 650,
    fontSizeScale: 0.35,
    letterSpacing: 1.6,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.06, 0.44);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.14;
  float thumbX = mix(startX, endX, u_progress);
  float doneT = smoothstep(0.0, 0.26, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float fiber = paperGrain(p * 1.15) * 0.022;

    // Archival warm cotton rag stock (#F6F3EC) vs deep letterpress carbon black (#111110)
    vec3 paper = vec3(0.965, 0.953, 0.925) + fiber;
    vec3 ink   = vec3(0.072, 0.070, 0.068) + fiber * 0.35;

    float fillMask = aaStep(p.x - thumbX) * step(0.012, u_progress);
    float filled = max(fillMask, u_done);
    vec3 surface = mix(paper, ink, filled);

    // Architectural top & bottom editorial registration micro-ticks that invert cleanly across ink wipe!
    if (p.x > startX + 0.25 && p.x < endX - 0.25) {
      float u = (p.x - startX) / max(0.01, endX - startX);
      float idx = floor(u * 16.0 + 0.5);
      float dx = abs(u * 16.0 - idx);
      bool major = mod(idx, 4.0) < 0.5;
      float tickW = major ? 0.036 : 0.024;
      float topTick = step(major ? 0.68 : 0.78, p.y) * step(p.y, 0.90);
      float botTick = step(-0.90, p.y) * step(p.y, major ? -0.68 : -0.78);
      if (dx < tickW && (topTick > 0.5 || botTick > 0.5)) {
        vec3 tickCol = mix(vec3(0.68, 0.66, 0.62), vec3(0.40, 0.39, 0.37), filled);
        surface = mix(surface, tickCol, 0.78);
      }
    }

    // Subtle editorial right-side registration crosshair (+) fading out cleanly on completion
    float crossVis = smoothstep(0.82, 0.45, u_progress);
    if (crossVis > 0.01) {
      vec2 cp = p - vec2(halfLen - 0.36, 0.0);
      float dCross = min(
        sdSegment(cp, vec2(-0.11, 0.0), vec2(0.11, 0.0)),
        sdSegment(cp, vec2(0.0, -0.11), vec2(0.0, 0.11))
      ) - px * 0.85;
      surface = mix(surface, vec3(0.55, 0.53, 0.50), aaStep(dCross) * crossVis * 0.72);
    }

    // Razor-sharp 1.5px vermilion editorial thread right along the ink curtain boundary during drag!
    float curtainEdge = smoothstep(px * 2.8, px * 0.35, abs(p.x - thumbX)) * step(0.02, u_progress) * (1.0 - doneT);
    surface = mix(surface, vec3(0.86, 0.24, 0.16), curtainEdge * 0.92);

    // Razor-sharp 1.5px archival hairline border (charcoal on paper, warm silver-stone on ink for dark-mode legibility)
    float hairline = smoothstep(px * 2.8, px * 0.35, edgeDist);
    vec3 borderCol = mix(vec3(0.18, 0.175, 0.165), vec3(0.44, 0.43, 0.40), filled);
    surface = mix(surface, borderCol, hairline * 0.92);

    // Pixel-accurate photographic negative typography inversion across the ink boundary!
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.18, u_doneElapsed) * u_done;

    vec3 lblCol = mix(ink, paper, filled);
    surface = mix(surface, lblCol, lbl * lblFade * 0.94);
    surface = mix(surface, paper, doneTxt * doneT * 0.98);

    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- Sculpted Architectural Lacquer Capsule Thumb (inverts cleanly to warm paper on done!) -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float pressScale = 1.0 - u_press * 0.03;
  vec2 tSize = vec2(0.68, 0.74) * pressScale;
  float tR = min(tSize.x, tSize.y) * 0.96;
  float dThumb = sdRoundBox(tp, tSize, tR);
  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float tEdge = clamp(-dThumb, 0.0, 1.0);
    vec3 thumbBg = mix(vec3(0.085, 0.082, 0.080), vec3(0.965, 0.953, 0.925), doneT);
    vec3 thumbRim = mix(vec3(0.30, 0.29, 0.28), vec3(0.72, 0.70, 0.66), doneT);
    vec3 iconCol = mix(vec3(0.965, 0.953, 0.925), vec3(0.085, 0.082, 0.080), doneT);

    // Crisp 1px architectural bevel on the capsule thumb
    thumbBg = mix(thumbBg, thumbRim, smoothstep(px * 2.6, px * 0.35, tEdge) * 0.75);

    // Ultra-clean Swiss thin-stroke arrow -> crisp vermilion-accented check on publish
    float dShaft = sdSegment(tp, vec2(-0.18, 0.0), vec2(0.16, 0.0)) - 0.026;
    float dHead = min(
      sdSegment(tp, vec2(0.04, 0.13), vec2(0.17, 0.0)),
      sdSegment(tp, vec2(0.04, -0.13), vec2(0.17, 0.0))
    ) - 0.026;
    float dCheck = min(
      sdSegment(tp, vec2(-0.18, -0.02), vec2(-0.04, -0.16)),
      sdSegment(tp, vec2(-0.04, -0.16), vec2(0.20, 0.15))
    ) - 0.032;
    float icon = mix(aaStep(min(dShaft, dHead)), aaStep(dCheck), doneT);
    vec3 finalIconCol = mix(iconCol, vec3(0.84, 0.24, 0.16), doneT * 0.88);
    thumbBg = mix(thumbBg, finalIconCol, icon * 0.96);

    outCol = over(outCol, vec4(thumbBg, tMask));
  }

  return outCol;
}
`,
};
