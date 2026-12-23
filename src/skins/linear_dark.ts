import type { SwipeSkin } from '../core/types';

export const linearDarkSkin: SwipeSkin = {
  id: 'linear_dark',
  name: 'Linear Dark Chrome',
  zhName: 'Linear 极简暗黑',
  category: 'Modern UI',
  tagline: 'Obsidian micro-dot matrix illuminated by a thumb spotlight, razor-sharp 1px chrome & laser edge',
  defaultLabel: 'Slide to deploy v2.4',
  defaultDoneLabel: 'DEPLOYED ✓',
  soundPreset: 'ui_crisp',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 500,
    fontSizeScale: 0.33,
    letterSpacing: 0.45,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 650,
    fontSizeScale: 0.35,
    letterSpacing: 0.9,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.76);

  float startX = -halfLen + 0.12;
  float endX = halfLen - 0.12;
  float thumbX = mix(startX, endX, u_progress);
  float doneT = smoothstep(0.0, 0.28, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Pitch-obsidian Linear darkroom surface (#090A0E) with ultra-subtle top linear sheen
    vec3 bg = vec3(0.042, 0.045, 0.058) + vec3(0.018, 0.020, 0.030) * smoothstep(-0.85, 0.95, p.y);

    // Precision micro-dot matrix grid revealed cleanly by the thumb's radial spotlight!
    vec2 cell = fract(p * 4.2 + 0.5) - 0.5;
    float dotM = aaStep(length(cell) - 0.095);
    float distToThumb = length((p - vec2(thumbX, 0.0)) * vec2(0.55, 0.95));
    float spot = exp(-distToThumb * 1.45);
    float hoverSpot = 0.22 + 0.42 * u_hover + 0.36 * u_progress;
    vec3 dotTint = mix(vec3(0.46, 0.50, 0.68), vec3(0.56, 0.60, 1.0), clamp(spot + doneT, 0.0, 1.0));
    bg += dotTint * dotM * (0.04 + spot * 0.24 * hoverSpot);

    // Volumetric indigo-violet progress veil + razor-sharp vertical laser leading edge at thumbX!
    float progFill = smoothstep(thumbX + 0.06, thumbX - 0.14, p.x) * step(0.015, u_progress);
    float trailGrad = smoothstep(startX, thumbX, p.x);
    vec3 indigoAura = mix(vec3(0.16, 0.18, 0.44), vec3(0.36, 0.38, 0.96), trailGrad * 0.75 + doneT * 0.25);
    bg = mix(bg, bg + indigoAura * 0.48, max(progFill, doneT * 0.75));

    // Crisp leading light-curtain edge right at the thumb
    float laserEdge = exp(-abs(p.x - thumbX) * 18.0) * smoothstep(0.02, 0.12, u_progress) * (1.0 - doneT);
    bg += vec3(0.64, 0.70, 1.0) * laserEdge * 0.42;

    // Completion diagonal chrome light-sweep
    float sweep = exp(-pow((p.x - p.y * 0.5 - (-halfLen - 0.9 + u_doneElapsed * 9.5)) * 1.6, 2.0)) * u_done;
    bg += vec3(0.76, 0.80, 1.0) * sweep * 0.32;

    // Sub-pixel 1.5px Linear hairline border with comet specular highlight locked to thumbX!
    float hairline = smoothstep(px * 3.0, px * 0.35, edgeDist);
    float borderSpot = exp(-abs(p.x - thumbX) * 1.15);
    vec3 baseBorder = mix(vec3(0.18, 0.20, 0.26), vec3(0.34, 0.37, 0.48), smoothstep(-0.3, 0.85, p.y));
    vec3 hotBorder = mix(vec3(0.78, 0.82, 1.0), vec3(0.56, 0.62, 1.0), doneT);
    vec3 finalBorder = mix(baseBorder, hotBorder, clamp(borderSpot * (0.65 + 0.35 * u_hover) + doneT * 0.7, 0.0, 1.0));
    bg = mix(bg, finalBorder, hairline * 0.94);

    // High-clarity typography
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.18, u_doneElapsed) * u_done;
    vec3 lblCol = mix(vec3(0.66, 0.70, 0.79), vec3(0.95, 0.96, 1.0), spot * 0.65);

    bg = mix(bg, lblCol, lbl * lblFade * 0.94);
    bg = mix(bg, vec3(0.94, 0.96, 1.0), doneTxt * doneT * 0.98);

    outCol = over(outCol, vec4(bg, pillMask));
  }

  // ----- Machined Dark-Titanium Brushed Pill Thumb with Tactile Micro-Grooves -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float pressScale = 1.0 - u_press * 0.035;
  vec2 tSize = vec2(0.72, 0.74) * pressScale;
  float tR = min(tSize.x, tSize.y) * 0.96;
  float dThumb = sdRoundBox(tp, tSize, tR);
  float dSh = sdRoundBox(tp - vec2(0.03, -0.08), tSize, tR);
  outCol = over(outCol, vec4(0.0, 0.0, 0.03, smoothstep(0.22, -0.03, dSh) * 0.68));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float brush = (brushedMetal(tp * 1.4, 0.0) - 0.5) * 0.045;
    vec3 metal = mix(vec3(0.11, 0.12, 0.16), vec3(0.22, 0.24, 0.31), smoothstep(-0.75, 0.75, tp.y)) + brush;
    // Indigo reflection tint when active/done
    metal += vec3(0.18, 0.22, 0.52) * (0.14 * u_progress + 0.22 * doneT);

    // Razor-sharp 1px white-silver specular top bevel around thumb
    float tRim = smoothstep(px * 3.0, px * 0.35, -dThumb);
    vec3 tRimCol = mix(vec3(0.32, 0.35, 0.44), vec3(0.86, 0.89, 1.0), smoothstep(-0.2, 0.85, tp.y));
    tRimCol = mix(tRimCol, vec3(0.62, 0.68, 1.0), doneT * 0.65);
    metal = mix(metal, tRimCol, tRim * 0.92);

    // Sleek minimal arrow -> crisp checkmark on completion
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
    vec3 iconCol = mix(vec3(0.95, 0.97, 1.0), vec3(0.68, 0.78, 1.0), doneT);
    metal = mix(metal, iconCol, icon * 0.96);

    outCol = over(outCol, vec4(metal, tMask));
  }

  return outCol;
}
`,
  onCompleteParticles(particles, metrics) {
    const cx = metrics.centerX + metrics.pillHalfLenPx - metrics.pillRadiusPx * 0.12;
    const cy = metrics.centerY;
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12;
      const spd = 48 + Math.random() * 90;
      particles.spawn({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 1.8 + Math.random() * 1.8,
        length: 6,
        angle: ang,
        vAngle: 0,
        color: i % 2 === 0 ? '#a5b4fc' : '#e2e8f0',
        alpha: 0.85,
        maxLife: 0.45 + Math.random() * 0.2,
        gravity: 10,
        drag: 0.90,
        shape: 'glint',
      });
    }
  },
};
