import type { SwipeSkin } from '../core/types';

export const velcroSkin: SwipeSkin = {
  id: 'velcro',
  name: 'Tactile Velcro Rip',
  zhName: '战术魔术贴撕开',
  category: 'Detach',
  tagline: 'Box-X stitched nylon webbing strap peeling off fuzzy micro-hook loop bed with lint fibers',
  defaultLabel: 'Rip to detach',
  defaultDoneLabel: 'DETACHED',
  soundPreset: 'velcro',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.33,
    letterSpacing: 1.2,
    uppercase: true,
    offsetX: 0.03,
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
    if (delta < 0.005) return;
    const r = metrics.pillRadiusPx;
    const ripX = metrics.centerX + mix(-metrics.halfLen, metrics.halfLen + 0.6, state.progress) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 2; i++) {
      particles.spawn({
        x: ripX + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * r * 1.15,
        vx: -18 + (Math.random() - 0.5) * 45,
        vy: -16 + (Math.random() - 0.5) * 42,
        size: 1.3 + Math.random() * 1.4,
        length: 4.0 + Math.random() * 4.5,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 12,
        color: Math.random() < 0.6 ? '#46505E' : '#B7F542',
        alpha: 0.85,
        maxLife: 0.85 + Math.random() * 0.5,
        gravity: 90,
        drag: 4.8,
        shape: 'shred',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.68);

  float ripProg = max(u_progress, u_maxProgress);
  float flyOff = smoothstep(0.0, 0.44, u_doneElapsed) * u_done;
  float ripX = mix(-halfLen + 0.06, halfLen + 1.05, ripProg) + flyOff * 1.6;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Exposed Fuzzy Micro-Hook Velcro Bed Underneath (Left of ripX) -----
    float hookDots = vnoise(p * 65.0) * 0.55 + vnoise(p * 145.0) * 0.45;
    float microLoops = sin(p.x * 58.0) * sin(p.y * 58.0) * 0.5 + 0.5;
    vec3 velcroBed = vec3(0.11, 0.125, 0.145) * (0.76 + 0.36 * hookDots + 0.18 * microLoops);
    velcroBed *= mix(0.72, 1.0, smoothstep(0.0, 0.16, edgeDist));

    // High-contrast tactical neon-lime "DETACHED" stitched into the exposed bed
    float doneTxt = sampleDone(p);
    vec3 lime = vec3(0.74, 0.96, 0.24) * (0.86 + 0.16 * hookDots);
    velcroBed = mix(velcroBed, lime, doneTxt * 0.95);

    // ----- 2. Heavy Woven Navy-Slate Nylon Webbing Top Strap (Right of ripX) -----
    float ribWeave = sin(p.x * 36.0) * 0.5 + 0.5;
    float crossWeave = fabricWeave(p * 1.4, 34.0);
    vec3 strap = vec3(0.18, 0.23, 0.31) * (0.86 + 0.14 * ribWeave + (crossWeave - 0.5) * 0.08);
    strap *= (0.90 + 0.12 * p.y) * mix(0.74, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Crisp tactical perimeter stitching dashes around the webbing strap!
    float stitchDash = step(0.42, fract(p.x * 5.2));
    float topBotStitch = smoothstep(0.026, 0.006, abs(abs(p.y) - 0.78)) * stitchDash * step(abs(p.x), halfLen - 0.05);
    strap = mix(strap, vec3(0.76, 0.80, 0.86), topBotStitch * 0.72);

    // Prompt text printed on nylon strap
    float lbl = sampleLabel(p);
    strap = mix(strap, vec3(0.95, 0.96, 0.98), lbl * 0.92);

    // Slightly fuzzy uneven peel boundary
    float fuzz = (vnoise(vec2(p.x * 8.0, p.y * 32.0)) - 0.5) * 0.08;
    float coveredMask = aaStep((ripX + fuzz) - p.x);
    vec3 bodyCol = mix(velcroBed, strap, coveredMask);

    // Deep cast shadow from the curling peeled nylon strap onto the un-ripped side
    float curlVis = 1.0 - smoothstep(0.15, 0.60, flyOff);
    float dCurlSh = sdRoundBox(p - vec2(ripX + 0.58, -0.09), vec2(0.55, 0.76), 0.15);
    bodyCol *= (1.0 - smoothstep(0.28, -0.04, dCurlSh) * 0.42 * curlVis);

    outCol = over(outCol, vec4(bodyCol, pillMask));
  }

  // ----- 3. Peeled Back Curling Tactical Nylon Tab with Neon Pull Loop -----
  float tabVis = 1.0 - smoothstep(0.20, 0.74, flyOff);
  if (tabVis > 0.001) {
    float tabLen = mix(0.92, 1.16, ripProg);
    vec2 tp = p - vec2(ripX + tabLen * 0.46, u_pointerY * 0.04);
    float dTab = sdRoundBox(tp, vec2(tabLen * 0.48, 0.76), 0.18);
    float tabMask = aaStep(dTab) * tabVis;

    if (tabMask > 0.001) {
      float tx = clamp((tp.x + tabLen * 0.48) / max(0.01, tabLen * 0.96), 0.0, 1.0);
      float curlLight = 0.76 + 0.28 * exp(-pow((tx - 0.24) * 3.6, 2.0)) + u_hover * 0.05;
      float hooks = vnoise(tp * 85.0);

      // Fuzzy velcro hook underside curled back + bright neon-lime tactical pull tip on right!
      vec3 hookSide = vec3(0.13, 0.16, 0.21) * (0.85 + 0.28 * hooks) * curlLight;
      float limeTip = smoothstep(0.68, 0.74, tx);
      vec3 tipCol = vec3(0.76, 0.96, 0.26) * (0.85 + 0.18 * smoothstep(-0.6, 0.6, tp.y));
      vec3 tabCol = mix(hookSide, tipCol, limeTip);

      // Subtle box-X white stitch emblem on the curled grip
      float bx = smoothstep(0.03, 0.008, abs(abs(tp.x + 0.05) - abs(tp.y) * 0.7)) * step(abs(tp.y), 0.36) * (1.0 - limeTip);
      tabCol = mix(tabCol, vec3(0.66, 0.72, 0.80), bx * 0.45);

      outCol = over(outCol, vec4(tabCol, tabMask));
    }
  }

  return outCol;
}
`,
};

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
