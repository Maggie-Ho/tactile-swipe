import type { SwipeSkin } from '../core/types';

export const tideSkin: SwipeSkin = {
  id: 'tide',
  name: 'Ocean Foam Tide',
  zhName: '潮汐白浪冲刷沙滩',
  category: 'Wash',
  tagline: 'Warm sunlit beach sand washed smoothly by a translucent turquoise seafoam tide wave',
  defaultLabel: 'Sweep ocean tide',
  defaultDoneLabel: 'PURE TIDE 🌊',
  soundPreset: 'tide',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.6,
    uppercase: true,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging || Math.abs(state.progress - prev.progress) < 0.006) return;
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (-metrics.halfLen + 0.14 + state.progress * (metrics.halfLen * 2 + 0.1)) * r;
    particles.spawn({
      x: x + (Math.random() - 0.5) * 10,
      y: metrics.centerY + (Math.random() - 0.5) * r * 1.2,
      vx: 25 + Math.random() * 55,
      vy: (Math.random() - 0.5) * 45,
      size: 3.0 + Math.random() * 4.5,
      length: 4,
      angle: 0,
      vAngle: 0,
      color: 'rgba(235, 252, 255, 0.9)',
      alpha: 0.85,
      maxLife: 0.55 + Math.random() * 0.35,
      gravity: 0,
      drag: 3.5,
      shape: 'bubble',
    });
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.58);

  float waveFront = mix(-halfLen + 0.16, halfLen + 0.72, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Warm Sunlit Golden Beach Sand (Right of Wave) -----
    float sandGrain = (vnoise(p * 115.0) - 0.5) * 0.075;
    float ripples = sin(p.x * 4.2 + sin(p.y * 5.0) * 0.5) * 0.025;
    vec3 sand = vec3(0.92, 0.83, 0.67) + sandGrain + ripples;
    sand *= mix(0.84, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // ----- 2. Translucent Turquoise Shallow Ocean Wave + Lacy White Seafoam (Left of Wave!) -----
    float curl = sin(p.y * 4.5 + u_time * 1.8) * 0.14 + (fbm(vec2(p.x * 2.5, p.y * 5.0 - u_time * 0.5)) - 0.5) * 0.24;
    float dWave = p.x - (waveFront + curl);
    float inWater = smoothstep(0.06, -0.08, dWave);

    // Wet darkened sand strip right ahead of the advancing foam!
    float wetSand = smoothstep(0.38, 0.0, dWave) * (1.0 - inWater);
    sand = mix(sand, sand * 0.76, wetSand * 0.8);

    // Shimmering organic sunlit ocean caustics warped by FBM noise!
    vec2 cp = p + vec2(fbm(p * 2.4 + u_time * 0.25) - 0.5, fbm(p * 2.4 - u_time * 0.20 + 3.1) - 0.5) * 0.65;
    float caustic = pow(1.0 - abs(fbm(cp * 4.5 + u_time * 0.3) - 0.5) * 2.0, 3.0);
    vec3 ocean = mix(vec3(0.06, 0.50, 0.62), vec3(0.16, 0.76, 0.83), smoothstep(-3.0, 0.0, dWave) * 0.65 + 0.35 * (0.5 + 0.5 * p.y));
    ocean += vec3(0.45, 0.92, 0.96) * caustic * 0.30;

    // Frothy lacy white seafoam crest riding right along the leading wave edge!
    float lace = fbm(vec2(p.x * 8.0, p.y * 12.0 + u_time * 0.6));
    float foamBand = smoothstep(0.42, 0.0, abs(dWave + 0.10)) * smoothstep(0.32, 0.62, lace + (1.0 - abs(dWave + 0.06) * 2.8) * 0.45);
    ocean = mix(ocean, vec3(0.96, 0.99, 1.0), clamp(foamBand, 0.0, 1.0) * 0.92);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    sand = mix(sand, vec3(0.46, 0.34, 0.22), lbl * 0.86);
    ocean = mix(ocean, vec3(0.96, 0.99, 1.0), doneTxt * smoothstep(0.25, 0.80, u_progress) * 0.96);

    vec3 surface = mix(sand, ocean, inWater);
    surface *= mix(0.82, 1.0, smoothstep(0.0, 0.12, edgeDist));
    outCol = over(outCol, vec4(surface, pillMask));
  }

  return outCol;
}
`,
};
