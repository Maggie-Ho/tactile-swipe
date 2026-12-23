import type { SwipeSkin } from '../core/types';

export const spotlightBorderSkin: SwipeSkin = {
  id: 'spotlight_border',
  name: 'Prismatic Halo Glass',
  zhName: '流光棱镜边框',
  category: 'Modern UI',
  tagline: 'Apple Intelligence / Raycast smoky glass pill ringed by a razor-thin 2px orbiting silk-prism comet',
  defaultLabel: 'Slide to launch AI',
  defaultDoneLabel: 'ACTIVATED ✦',
  soundPreset: 'ui_crisp',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousIdleAnimation: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 550,
    fontSizeScale: 0.33,
    letterSpacing: 0.4,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 650,
    fontSizeScale: 0.35,
    letterSpacing: 0.9,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
// Curated Apple-Intelligence luxury iridescent palette (amethyst -> ice cyan -> rose gold -> pearl)
vec3 silkPrism(float t) {
  vec3 a = vec3(0.62, 0.58, 0.78);
  vec3 b = vec3(0.36, 0.34, 0.24);
  vec3 c = vec3(1.0, 1.0, 1.0);
  vec3 d = vec3(0.05, 0.22, 0.52);
  return clamp(a + b * cos(TAU * (c * t + d)), 0.0, 1.0);
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);

  float startX = -halfLen + 0.12;
  float endX = halfLen - 0.12;
  float thumbX = mix(startX, endX, u_progress);
  float doneT = smoothstep(0.0, 0.30, u_doneElapsed) * u_done;

  // Perimeter angle & two opposing graceful orbiting comet-tail hotspots (NOT a uniform thick rainbow tube!)
  float ang = atan(p.y, p.x * 0.38);
  float orbit = u_time * 0.85 + u_progress * 3.8;
  float comet1 = pow(0.5 + 0.5 * cos(ang - orbit), 4.5);
  float comet2 = pow(0.5 + 0.5 * cos(ang - orbit + PI), 5.5) * 0.75;
  float comet = clamp(comet1 + comet2, 0.0, 1.0);
  vec3 prismCol = silkPrism(ang / TAU + u_time * 0.14 + u_progress * 0.35);

  // Tightly feathered, luxury ambient outer halo concentrated ONLY near the moving comet hotspots
  float haloFalloff = exp(-max(0.0, dPill) * 9.5);
  float haloStrength = (0.10 + 0.36 * comet) * (0.55 + 0.45 * u_progress + 0.25 * doneT);
  vec4 outCol = over(
    pillDropShadow(p, halfLen, 1.0, 1.03, 0.70),
    vec4(prismCol, haloFalloff * haloStrength)
  );

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Deep smoky obsidian glass interior (#090A10) with subtle angled internal glass reflection
    vec3 bg = vec3(0.045, 0.048, 0.068) + vec3(0.022, 0.024, 0.036) * smoothstep(-0.9, 0.9, p.y);
    float sheen = exp(-pow((p.x * 0.32 - p.y * 0.45 + 0.15) * 3.4, 2.0));
    bg += vec3(0.75, 0.80, 1.0) * sheen * 0.045;

    // Soft internal iridescent refraction bleeding inward just from the comet rim
    float innerBleed = exp(-edgeDist * 5.2) * (0.08 + 0.22 * comet);
    bg += prismCol * innerBleed * (0.45 + 0.55 * u_progress);

    // Subtle frosted luminous wake trailing behind the crystal thumb
    float wake = smoothstep(thumbX + 0.14, thumbX - 0.36, p.x) * step(0.015, u_progress);
    bg += prismCol * wake * (0.14 + 0.10 * doneT);

    // RAZOR-THIN 2px optical prism border (bright pearl-white core at comet peaks, quiet smoked glass elsewhere!)
    float rimLine = smoothstep(px * 3.6, px * 0.4, edgeDist);
    vec3 quietRim = vec3(0.24, 0.25, 0.34);
    vec3 litRim = mix(prismCol * 1.15, vec3(1.0, 0.98, 1.0), pow(comet, 2.2) * 0.65);
    vec3 finalRim = mix(quietRim, litRim, clamp(0.26 + comet * 0.85 + doneT * 0.45, 0.0, 1.0));
    bg = mix(bg, finalRim, rimLine * 0.96);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.18, u_doneElapsed) * u_done;

    bg = mix(bg, vec3(0.88, 0.90, 0.97), lbl * lblFade * 0.92);
    bg = mix(bg, vec3(0.98, 0.97, 1.0), doneTxt * doneT * 0.99);

    outCol = over(outCol, vec4(bg, pillMask));
  }

  // ----- Smoky Crystal Prism Thumb with Specular Iridescent Rim -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float pressScale = 1.0 - u_press * 0.035;
  vec2 tSize = vec2(0.70, 0.72) * pressScale;
  float tR = min(tSize.x, tSize.y) * 0.96;
  float dThumb = sdRoundBox(tp, tSize, tR);
  float dSh = sdRoundBox(tp - vec2(0.02, -0.07), tSize, tR);
  outCol = over(outCol, vec4(0.0, 0.0, 0.04, smoothstep(0.20, -0.03, dSh) * 0.62));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float tEdge = clamp(-dThumb, 0.0, 1.0);
    vec3 crystal = mix(vec3(0.09, 0.095, 0.14), vec3(0.18, 0.19, 0.27), smoothstep(-0.75, 0.75, tp.y));
    // Crisp top curved glass glint
    float glint = exp(-pow((tp.y / tSize.y - 0.56) * 5.0, 2.0)) * smoothstep(0.85, 0.1, abs(tp.x / tSize.x));
    crystal += vec3(0.90, 0.94, 1.0) * glint * 0.25;

    // Razor-thin prismatic rim around thumb
    float tRim = smoothstep(px * 3.0, px * 0.35, tEdge);
    vec3 tPrism = silkPrism(atan(tp.y, tp.x) / TAU + u_time * 0.22);
    crystal = mix(crystal, mix(tPrism * 1.15, vec3(1.0), 0.35), tRim * 0.92);

    // Thin command chevron -> subtle 4-point AI sparkle star on completion
    float dChev = min(
      sdSegment(tp - vec2(0.01, 0.0), vec2(-0.09, 0.17), vec2(0.10, 0.0)),
      sdSegment(tp - vec2(0.01, 0.0), vec2(-0.09, -0.17), vec2(0.10, 0.0))
    ) - 0.030;
    // Crisp 4-point star SDF
    vec2 sp = abs(tp);
    float dStar = (pow(sp.x, 0.62) + pow(sp.y, 0.62)) - 0.38;
    float icon = mix(aaStep(dChev), aaStep(dStar), doneT);
    crystal = mix(crystal, vec3(1.0, 0.99, 1.0), icon * 0.96);

    outCol = over(outCol, vec4(crystal, tMask));
  }

  return outCol;
}
`,
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging || Math.abs(state.progress - prev.progress) < 0.014) return;
    const x =
      metrics.centerX +
      (-metrics.pillHalfLenPx + metrics.pillRadiusPx * 0.12) +
      state.progress * (metrics.pillHalfLenPx * 2 - metrics.pillRadiusPx * 0.24);
    const y = metrics.centerY + (Math.random() - 0.5) * metrics.pillRadiusPx * 1.1;
    const palette = ['#c4b5fd', '#7dd3fc', '#f9a8d4', '#ffffff'];
    particles.spawn({
      x,
      y,
      vx: -18 - Math.random() * 26,
      vy: (Math.random() - 0.5) * 24,
      size: 1.5 + Math.random() * 1.6,
      length: 4,
      angle: 0,
      vAngle: 0,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 0.78,
      maxLife: 0.38 + Math.random() * 0.18,
      gravity: 0,
      drag: 0.93,
      shape: 'glint',
    });
  },
};
