import type { SwipeSkin } from '../core/types';

export const champagneSkin: SwipeSkin = {
  id: 'champagne',
  name: 'Champagne Cork Pop',
  zhName: '香槟软木塞弹开',
  category: 'Celebrate',
  tagline: 'Forest-green vintage bottle neck, gold foil collar, natural cork & popping golden fizz',
  defaultLabel: 'Push to pop cork',
  defaultDoneLabel: 'CHEERS 🥂',
  soundPreset: 'champagne',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.33,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.40,
    letterSpacing: 2.8,
    uppercase: true,
  },
  emitParticles(particles, state, _prev, metrics) {
    if (!state.done || Math.random() > 0.24) return;
    const r = metrics.pillRadiusPx;
    particles.spawn({
      x: metrics.centerX + (Math.random() - 0.5) * metrics.pillHalfLenPx * 1.5,
      y: metrics.centerY + (Math.random() - 0.5) * r * 0.7,
      vx: (Math.random() - 0.5) * 16,
      vy: -28 - Math.random() * 44,
      size: 3.0 + Math.random() * 4.5,
      length: 4,
      angle: 0,
      vAngle: 0,
      color: 'rgba(255, 232, 152, 0.92)',
      alpha: 0.88,
      maxLife: 0.75 + Math.random() * 0.45,
      gravity: -34,
      drag: 1.5,
      shape: 'bubble',
    });
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (metrics.halfLen - 0.1) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 20; i++) {
      const a = (Math.random() - 0.5) * 1.6;
      const spd = 60 + Math.random() * 145;
      particles.spawn({
        x,
        y: cy + (Math.random() - 0.5) * r * 0.8,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        size: 3.5 + Math.random() * 5.5,
        length: 6,
        angle: Math.random() * Math.PI,
        vAngle: 4,
        color: i % 2 === 0 ? '#FFE68F' : '#FFFDF0',
        alpha: 0.95,
        maxLife: 0.65 + Math.random() * 0.45,
        gravity: -25,
        drag: 2.1,
        shape: i % 3 === 0 ? 'glint' : 'bubble',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.68);

  float startX = -halfLen + 0.18;
  float endX = halfLen - 0.10;
  float popOut = smoothstep(0.0, 0.35, u_doneElapsed) * u_done;
  float corkX = mix(startX, endX, u_progress) + popOut * 1.45;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Deep forest-emerald vintage champagne glass bottle
    vec3 glass = mix(vec3(0.05, 0.16, 0.095), vec3(0.11, 0.29, 0.16), 0.5 + 0.5 * p.y);
    // Gleaming vertical champagne gold-foil collar band on left shoulder
    float goldFoil = smoothstep(-halfLen + 0.55, -halfLen + 0.25, p.x);
    vec3 foilCol = vec3(0.88, 0.72, 0.32) * (0.85 + 0.2 * p.y + (vnoise(p * 70.0) - 0.5) * 0.08);
    glass = mix(glass, foilCol, goldFoil * 0.75);

    // Effervescent golden champagne sparkling fill surging behind the sliding cork!
    float fizzFill = smoothstep(corkX + 0.05, corkX - 0.25, p.x) * step(0.04, u_progress);
    float bubbles = vnoise(vec2(p.x * 18.0, p.y * 18.0 - u_time * 5.0));
    vec3 bubbly = mix(vec3(0.86, 0.69, 0.26), vec3(1.0, 0.93, 0.62), 0.4 + 0.45 * bubbles + 0.2 * p.y);
    glass = mix(glass, bubbly, fizzFill * 0.86);

    // Crisp specular glass reflection line along top curve
    glass += vec3(0.95, 0.98, 0.92) * exp(-pow((p.y - 0.68) * 9.0, 2.0)) * 0.24;
    glass *= mix(0.72, 1.0, smoothstep(0.0, 0.14, edgeDist));

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.35, u_doneElapsed) * u_done;

    glass = mix(glass, vec3(0.98, 0.93, 0.76), lbl * lblFade * 0.90);
    glass = mix(glass, vec3(0.24, 0.15, 0.04), doneTxt * doneFade * 0.94);

    outCol = over(outCol, vec4(glass, pillMask));
  }

  // ----- Natural Mushroom Champagne Cork with Gold Muselet Wire Cap -----
  float corkVis = 1.0 - smoothstep(0.18, 0.65, popOut);
  if (corkVis > 0.001) {
    vec2 cp = p - vec2(corkX, 0.0);
    float dNeck = sdRoundBox(cp - vec2(-0.18, 0.0), vec2(0.28, 0.44), 0.10);
    float dCap  = sdRoundBox(cp - vec2(0.14, 0.0), vec2(0.22, 0.64), 0.18);
    float dCork = smin(dNeck, dCap, 0.08);

    float dSh = sdRoundBox(cp - vec2(0.04, -0.09), vec2(0.38, 0.62), 0.18);
    outCol = over(outCol, vec4(0.04, 0.08, 0.05, smoothstep(0.18, -0.03, dSh) * 0.44 * corkVis));

    float cMask = aaStep(dCork) * corkVis;
    if (cMask > 0.001) {
      float pores = (vnoise(cp * 44.0) - 0.5) * 0.18 + (vnoise(cp * 95.0) - 0.5) * 0.12;
      float light = 0.76 + 0.28 * smoothstep(-0.6, 0.6, cp.y) + u_hover * 0.05;
      vec3 corkCol = vec3(0.81, 0.64, 0.42) * light + pores;
      // Gleaming gold muselet wire cap resting on the mushroom crown
      float capRim = smoothstep(0.22, 0.32, cp.x);
      corkCol = mix(corkCol, vec3(0.92, 0.77, 0.34) * light, capRim * 0.9);
      outCol = over(outCol, vec4(corkCol, cMask));
    }
  }

  return outCol;
}
`,
};
