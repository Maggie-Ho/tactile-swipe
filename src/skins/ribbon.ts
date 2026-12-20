import type { SwipeSkin } from '../core/types';

export const ribbonSkin: SwipeSkin = {
  id: 'ribbon',
  name: 'Silk Gift Ribbon',
  zhName: '丝绸礼盒解丝带',
  category: 'Unwrap',
  tagline: 'Forest-green luxury gift box with lustrous champagne-gold satin ribbon & untying bow',
  defaultLabel: 'Untie to unwrap',
  defaultDoneLabel: 'UNWRAPPED',
  soundPreset: 'ribbon',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.33,
    letterSpacing: 1.0,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.40,
    letterSpacing: 3.2,
    uppercase: true,
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const cy = metrics.centerY;
    for (let i = 0; i < 12; i++) {
      particles.spawn({
        x: metrics.centerX + (Math.random() - 0.5) * metrics.pillHalfLenPx * 1.6,
        y: cy + (Math.random() - 0.5) * r * 1.0,
        vx: (Math.random() - 0.5) * 40,
        vy: -18 - Math.random() * 28,
        size: 4.5 + Math.random() * 4.5,
        length: 6,
        angle: Math.random() * Math.PI,
        vAngle: 3,
        color: i % 2 === 0 ? '#F6DE9B' : '#FFF8E0',
        alpha: 0.9,
        maxLife: 0.7 + Math.random() * 0.4,
        gravity: 12,
        drag: 3.4,
        shape: 'glint',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.66);

  float flyOff = smoothstep(0.0, 0.45, u_doneElapsed) * u_done;
  float pullX = mix(-halfLen + 0.16, halfLen + 1.15, u_progress) + flyOff * 1.3;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float linen = fabricWeave(p * 1.2, 42.0);

    // Deep luxury emerald-pine linen gift box lid
    vec3 boxCol = vec3(0.085, 0.24, 0.175) * (0.90 + 0.14 * p.y + (linen - 0.5) * 0.055);
    boxCol *= mix(0.72, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Embossed gold-foil "UNWRAPPED" waiting cleanly beneath the ribbon!
    float doneTxt = sampleDone(p);
    float doneReveal = smoothstep(0.05, 0.55, u_progress);
    float goldSheen = 0.88 + 0.22 * sin(p.x * 1.6 - u_time * 1.5);
    boxCol = mix(boxCol, vec3(0.95, 0.82, 0.46) * goldSheen, doneTxt * doneReveal * 0.96);

    // Horizontal champagne-gold satin ribbon band sitting across the right un-pulled section!
    float ribbonBand = aaStep(abs(p.y) - 0.36) * aaStep(pullX - p.x);
    // Soft ribbon drop shadow on green box
    float ribSh = smoothstep(0.50, 0.32, abs(p.y + 0.06)) * aaStep(pullX - p.x);
    boxCol *= (1.0 - ribSh * 0.34);

    if (ribbonBand > 0.001) {
      // Lustrous satin silk highlight shimmer along ribbon fibers
      float silkWave = sin(p.x * 2.2 + p.y * 5.0) * 0.5 + 0.5;
      float stitch = smoothstep(0.03, 0.008, abs(abs(p.y) - 0.30));
      vec3 satin = mix(vec3(0.78, 0.62, 0.28), vec3(0.98, 0.89, 0.62), 0.42 + 0.38 * silkWave + 0.20 * (0.5 + 0.5 * p.y));
      satin += vec3(0.18, 0.15, 0.08) * stitch;

      // Prompt text printed subtly in deep forest ink across the champagne ribbon
      float lbl = sampleLabel(p);
      satin = mix(satin, vec3(0.16, 0.24, 0.18), lbl * 0.86);

      boxCol = mix(boxCol, satin, ribbonBand);
    }

    outCol = over(outCol, vec4(boxCol, pillMask));
  }

  // ----- Sculpted 3D Champagne Satin Bow Knot Pull Handle -----
  float bowVis = 1.0 - smoothstep(0.15, 0.72, flyOff);
  if (bowVis > 0.001) {
    // Bow loosens & elongates gracefully as you untie it!
    float loosen = 1.0 - u_progress * 0.42;
    vec2 bp = p - vec2(pullX, 0.0);
    float dLoopTop = sdRoundBox(rot2(0.32) * (bp - vec2(0.0, 0.30 * loosen)), vec2(0.28, 0.16 * loosen + 0.04), 0.12);
    float dLoopBot = sdRoundBox(rot2(-0.32) * (bp - vec2(0.0, -0.30 * loosen)), vec2(0.28, 0.16 * loosen + 0.04), 0.12);
    float dKnot    = sdRoundBox(bp, vec2(0.18, 0.24), 0.11);
    float dBow = min(min(dLoopTop, dLoopBot), dKnot);

    float dBowSh = min(dKnot, min(dLoopTop, dLoopBot));
    outCol = over(outCol, vec4(0.04, 0.10, 0.07, smoothstep(0.20, -0.02, dBowSh) * 0.36 * bowVis));

    float bowMask = aaStep(dBow) * bowVis;
    if (bowMask > 0.001) {
      float bevel = smoothstep(0.0, 0.09, -dBow);
      float silk = 0.72 + 0.30 * smoothstep(-0.4, 0.4, bp.y) + 0.18 * sin(bp.x * 8.0 + bp.y * 6.0);
      vec3 goldBow = vec3(0.96, 0.84, 0.50) * silk * mix(0.66, 1.0, bevel);
      outCol = over(outCol, vec4(goldBow, bowMask));
    }
  }

  return outCol;
}
`,
};
