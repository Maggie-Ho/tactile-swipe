import type { SwipeSkin } from '../core/types';

export const hourglassSkin: SwipeSkin = {
  id: 'hourglass',
  name: 'Sand Hourglass Flow',
  zhName: '金沙漏斗流沙',
  category: 'Flow',
  tagline: 'Blown glass vessel & brass rods filling with shimmering golden desert sand grains',
  defaultLabel: 'Slide to pour sand',
  defaultDoneLabel: 'TIME UP ⏳',
  soundPreset: 'hourglass',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.33,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.04,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging || Math.abs(state.progress - prev.progress) < 0.005) return;
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (-metrics.halfLen + 0.16 + state.progress * (metrics.halfLen * 2 - 0.32)) * r;
    for (let i = 0; i < 2; i++) {
      particles.spawn({
        x: x + (Math.random() - 0.5) * 8,
        y: metrics.centerY + (Math.random() - 0.5) * r * 0.9,
        vx: -20 + (Math.random() - 0.5) * 40,
        vy: 15 + Math.random() * 45,
        size: 1.8 + Math.random() * 1.6,
        length: 2.2,
        angle: 0,
        vAngle: 0,
        color: i === 0 ? '#E8BF68' : '#F6DA92',
        alpha: 0.9,
        maxLife: 0.55 + Math.random() * 0.35,
        gravity: 220,
        drag: 2.2,
        shape: 'spark',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.62);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float gateX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Clear blown-glass hourglass vessel over dark espresso background
    vec3 glass = mix(vec3(0.11, 0.12, 0.15), vec3(0.18, 0.20, 0.24), 0.5 + 0.5 * p.y);

    // Shimmering fine golden desert sand filling smoothly from left to gateX with sloped dune edge!
    float duneSlope = p.y * 0.34 + (fbm(vec2(p.x * 4.0, p.y * 8.0)) - 0.5) * 0.10;
    float sandMask = smoothstep(gateX + 0.06 - duneSlope, gateX - 0.08 - duneSlope, p.x) * step(0.02, u_progress);
    float grains = (vnoise(p * 135.0) - 0.5) * 0.14;
    float glitter = pow(vnoise(p * 75.0 + u_progress * 4.0), 8.0) * 0.85;
    vec3 goldenSand = mix(vec3(0.78, 0.58, 0.24), vec3(0.96, 0.84, 0.48), 0.45 + 0.35 * p.y) + grains + vec3(1.0, 0.95, 0.72) * glitter;

    vec3 interior = mix(glass, goldenSand, sandMask);

    // Brass hourglass frame caps on far left & far right ends + slim brass top/bottom rods!
    float endCap = smoothstep(halfLen - 0.22, halfLen - 0.12, abs(p.x));
    float brassRod = smoothstep(0.84, 0.90, abs(p.y));
    vec3 brass = vec3(0.85, 0.70, 0.34) * (0.76 + 0.28 * p.y);
    interior = mix(interior, brass, max(endCap, brassRod * 0.88));

    // Delicate blown-glass specular highlight
    interior += vec3(0.95, 0.98, 1.0) * exp(-pow((p.y - 0.58) * 8.5, 2.0)) * 0.28 * (1.0 - endCap);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    interior = mix(interior, vec3(0.95, 0.90, 0.76), lbl * lblFade * 0.88);
    interior = mix(interior, vec3(0.28, 0.17, 0.04), doneTxt * doneFade * 0.94);
    interior *= mix(0.72, 1.0, smoothstep(0.0, 0.12, edgeDist));

    outCol = over(outCol, vec4(interior, pillMask));
  }

  // ----- Sculpted Brass Hourglass Pinch-Waist Valve Collar -----
  vec2 vp = p - vec2(gateX, 0.0);
  float dValve = sdRoundBox(vp, vec2(0.20, 0.82), 0.09);
  float dSh = sdRoundBox(vp - vec2(0.05, -0.09), vec2(0.20, 0.82), 0.09);
  outCol = over(outCol, vec4(0.06, 0.04, 0.02, smoothstep(0.18, -0.03, dSh) * 0.44));

  float vMask = aaStep(dValve);
  if (vMask > 0.001) {
    float bevel = smoothstep(0.0, 0.07, -dValve);
    vec3 gold = vec3(0.88, 0.73, 0.36) * (0.72 + 0.30 * smoothstep(-0.7, 0.7, vp.y) + u_hover * 0.06) * mix(0.65, 1.0, bevel);
    outCol = over(outCol, vec4(gold, vMask));
  }

  return outCol;
}
`,
};
