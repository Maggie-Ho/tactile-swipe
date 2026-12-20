import type { SwipeSkin } from '../core/types';

export const chalkSkin: SwipeSkin = {
  id: 'chalk',
  name: 'Chalkboard Duster',
  zhName: '黑板擦拭粉笔灰',
  category: 'Wipe',
  tagline: 'Forest-green classroom slate, powdery chalk lettering, wooden felt duster & chalk haze',
  defaultLabel: 'Dust to clear',
  defaultDoneLabel: 'CLEAN SLATE',
  soundPreset: 'chalk',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.38,
    letterSpacing: 2.2,
    uppercase: true,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging) return;
    const delta = Math.abs(state.progress - prev.progress);
    if (delta < 0.005) return;
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (-metrics.halfLen + 0.16 + state.progress * (metrics.halfLen * 2 - 0.1)) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 2; i++) {
      particles.spawn({
        x: x - 6 + (Math.random() - 0.5) * 14,
        y: cy + (Math.random() - 0.5) * r * 1.1,
        vx: -12 + (Math.random() - 0.5) * 36,
        vy: 8 + Math.random() * 28,
        size: 3.0 + Math.random() * 4.0,
        length: 3.5,
        angle: 0,
        vAngle: 0,
        color: 'rgba(242, 246, 240, 0.55)',
        alpha: 0.65,
        maxLife: 0.9 + Math.random() * 0.6,
        gravity: 38,
        drag: 3.5,
        shape: 'spark',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.62);

  float startX = -halfLen + 0.16;
  float endX = halfLen + 0.18;
  float wipeProg = max(u_progress, u_maxProgress);
  float dusterX = mix(startX, endX, u_progress);
  float wipeFront = mix(startX - 0.1, endX + 0.45, wipeProg);
  float parkOff = smoothstep(0.08, 0.52, u_doneElapsed) * u_done;
  float drawX = dusterX + parkOff * 1.3;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Classic blonde wood classroom chalkboard rail border + forest green slate bed
    float dSlate = sdPill(p, halfLen - 0.04, 0.84);
    float slateMask = aaStep(dSlate);

    float woodG = vnoise(vec2(p.x * 3.0, p.y * 28.0));
    vec3 frameWood = mix(vec3(0.68, 0.50, 0.31), vec3(0.80, 0.64, 0.44), woodG);
    frameWood *= mix(0.76, 1.0, smoothstep(0.0, 0.12, edgeDist));

    // Matte forest-green mineral slate texture
    float slateNoise = fbm(p * 7.5) * 0.55 + vnoise(p * 55.0) * 0.45;
    vec3 slate = vec3(0.125, 0.235, 0.185) * (0.88 + 0.18 * slateNoise);
    slate *= mix(0.76, 1.0, smoothstep(0.0, 0.18, -dSlate));

    // Soft cloudy white chalk dust haze left behind by the felt duster!
    float cloud = fbm(vec2(p.x * 2.2, p.y * 4.5 + 3.1));
    float wipedMask = smoothstep(wipeFront + 0.12, wipeFront - 0.20, p.x) * step(0.02, wipeProg);
    slate = mix(slate, vec3(0.84, 0.88, 0.84), wipedMask * cloud * 0.22 * (1.0 - u_done * 0.35));

    // Powdery white chalk prompt text (erases into dusty haze behind duster!)
    float chalkGrain = 0.72 + 0.38 * vnoise(p * 65.0);
    float lbl = sampleLabel(p) * (1.0 - wipedMask * 0.96);
    slate = mix(slate, vec3(0.95, 0.96, 0.92), lbl * chalkGrain * 0.92);

    // Fresh pastel-yellow chalk "CLEAN SLATE" appears once cleared
    float doneTxt = sampleDone(p);
    float doneFade = smoothstep(0.14, 0.45, u_doneElapsed) * u_done;
    slate = mix(slate, vec3(0.98, 0.95, 0.72), doneTxt * doneFade * chalkGrain * 0.92);

    vec3 bodyCol = mix(frameWood, slate, slateMask);
    outCol = over(outCol, vec4(bodyCol, pillMask));
  }

  // ----- Classic Wooden-Backed Striped Felt Blackboard Duster -----
  float dVis = 1.0 - smoothstep(0.22, 0.74, parkOff);
  if (dVis > 0.001) {
    vec2 dp = p - vec2(drawX, 0.0);
    float dDuster = sdRoundBox(dp, vec2(0.32, 0.72), 0.10);
    float dSh = sdRoundBox(dp - vec2(0.06, -0.09), vec2(0.32, 0.72), 0.10);
    outCol = over(outCol, vec4(0.03, 0.06, 0.04, smoothstep(0.20, -0.03, dSh) * 0.42 * dVis));

    float dMask = aaStep(dDuster) * dVis;
    if (dMask > 0.001) {
      float bevel = smoothstep(0.0, 0.09, -dDuster);
      // Warm pine wood grip top + iconic yellow-and-black felt strip edging!
      float feltEdge = smoothstep(0.16, 0.24, abs(dp.x));
      float woodTex = vnoise(vec2(dp.x * 16.0, dp.y * 8.0));
      vec3 pine = mix(vec3(0.76, 0.58, 0.36), vec3(0.88, 0.72, 0.48), woodTex);
      vec3 felt = mix(vec3(0.94, 0.76, 0.18), vec3(0.16, 0.16, 0.16), step(0.0, dp.x));
      vec3 dusterCol = mix(pine, felt, feltEdge) * (0.80 + 0.22 * smoothstep(-0.6, 0.6, dp.y)) * mix(0.68, 1.0, bevel);
      outCol = over(outCol, vec4(dusterCol, dMask));
    }
  }

  return outCol;
}
`,
};
