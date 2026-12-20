import type { SwipeSkin } from '../core/types';

export const rollerSkin: SwipeSkin = {
  id: 'roller',
  name: 'Paint Roller Coat',
  zhName: '乳胶漆滚筒刷墙',
  category: 'Paint',
  tagline: 'Raw plaster concrete wall painted with a fresh stippled terracotta latex coat',
  defaultLabel: 'Roll to paint',
  defaultDoneLabel: 'PAINTED',
  soundPreset: 'roller',
  completionThreshold: 0.86,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.42,
    letterSpacing: 2.8,
    uppercase: true,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging) return;
    const delta = state.progress - prev.progress;
    if (delta < 0.006) return;
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (-metrics.halfLen + 0.16 + state.progress * (metrics.halfLen * 2 + 0.05)) * r;
    const cy = metrics.centerY;
    particles.spawn({
      x: x + 4,
      y: cy + (Math.random() - 0.5) * r * 1.3,
      vx: 30 + Math.random() * 65,
      vy: -20 + (Math.random() - 0.5) * 55,
      size: 2.2 + Math.random() * 2.4,
      length: 3.5,
      angle: 0,
      vAngle: 0,
      color: '#D85A3A',
      alpha: 0.9,
      maxLife: 0.55 + Math.random() * 0.35,
      gravity: 230,
      drag: 2.6,
      shape: 'droplet',
    });
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.62);

  float startX = -halfLen + 0.16;
  float endX = halfLen + 0.22;
  float paintProg = max(u_progress, u_maxProgress);
  float rollerX = mix(startX, endX, u_progress);
  float paintFront = mix(startX - 0.1, endX + 0.45, paintProg);
  float parkOff = smoothstep(0.08, 0.52, u_doneElapsed) * u_done;
  float drawX = rollerX + parkOff * 1.35;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Bare raw textured concrete/plaster grey wall
    float plaster = fbm(p * 6.5) * 0.6 + vnoise(p * 42.0) * 0.4;
    vec3 concrete = mix(vec3(0.76, 0.77, 0.76), vec3(0.86, 0.87, 0.85), plaster);
    concrete *= mix(0.86, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Fresh rich terracotta latex paint coat rolled behind rollerX!
    float stipple = (vnoise(p * 68.0) - 0.5) * 0.065;
    float edgeDry = (vnoise(vec2(p.x * 8.0, p.y * 28.0)) - 0.5) * 0.14;
    float paintedMask = smoothstep(paintFront + 0.04 + edgeDry, paintFront - 0.08 + edgeDry, p.x) * step(0.02, paintProg);
    // Fresh wet paint subtle specular sheen
    float wetSheen = smoothstep(0.4, 0.9, p.y) * 0.08;
    vec3 terracotta = vec3(0.83, 0.34, 0.22) * (0.94 + 0.08 * p.y) + stipple + vec3(wetSheen);
    terracotta *= mix(0.82, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Prompt on bare concrete vs bold crisp white stencil on painted wall!
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    concrete = mix(concrete, vec3(0.28, 0.30, 0.32), lbl * 0.86);
    terracotta = mix(terracotta, vec3(0.99, 0.96, 0.92), doneTxt * smoothstep(0.15, 0.50, paintProg) * 0.96);

    vec3 surface = mix(concrete, terracotta, paintedMask);
    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- Plush Terracotta-Loaded Foam Paint Roller & Steel Wire Frame -----
  float rVis = 1.0 - smoothstep(0.22, 0.74, parkOff);
  if (rVis > 0.001) {
    vec2 rp = p - vec2(drawX, 0.0);
    float dRoll = sdRoundBox(rp, vec2(0.26, 0.84), 0.14);
    float dWire = sdSegment(rp, vec2(0.0, 0.0), vec2(-0.36, 0.0)) - 0.045;

    float dSh = sdRoundBox(rp - vec2(0.06, -0.09), vec2(0.26, 0.84), 0.14);
    outCol = over(outCol, vec4(0.12, 0.06, 0.04, smoothstep(0.20, -0.03, dSh) * 0.40 * rVis));

    float wireM = aaStep(dWire) * rVis;
    if (wireM > 0.001) {
      outCol = over(outCol, vec4(vec3(0.70, 0.73, 0.77), wireM));
    }
    float rollM = aaStep(dRoll) * rVis;
    if (rollM > 0.001) {
      // Cylindrical rolling foam sleeve texture rotating with u_progress!
      float rollTex = vnoise(vec2(rp.x * 28.0 - u_progress * 42.0, rp.y * 42.0));
      float cylLight = 0.64 + 0.38 * cos(clamp(rp.x / 0.26, -1.0, 1.0) * 1.4);
      vec3 sleeve = vec3(0.88, 0.39, 0.26) * cylLight * (0.88 + 0.22 * rollTex);
      outCol = over(outCol, vec4(sleeve, rollM));
    }
  }

  return outCol;
}
`,
};
