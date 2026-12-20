import type { SwipeSkin } from '../core/types';

export const skateboardSkin: SwipeSkin = {
  id: 'skateboard',
  name: 'Skate Rail Grind',
  zhName: '滑板金属杆呲杆',
  category: 'Grind',
  tagline: 'Concrete skatepark galvanized steel rail with skateboard truck showering grind sparks',
  defaultLabel: 'Grind the rail',
  defaultDoneLabel: '50-50 LANDED',
  soundPreset: 'skateboard',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.34,
    letterSpacing: 1.0,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.05,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging || Math.abs(state.progress - prev.progress) < 0.004) return;
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (-metrics.halfLen + 0.16 + state.progress * (metrics.halfLen * 2 - 0.32)) * r;
    const count = Math.min(4, Math.max(1, Math.round(Math.abs(state.progress - prev.progress) * 105)));
    for (let i = 0; i < count; i++) {
      const a = Math.PI + (Math.random() - 0.5) * 1.1;
      const spd = 75 + Math.random() * 140;
      particles.spawn({
        x: x - 4,
        y: metrics.centerY + (Math.random() - 0.5) * 10,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 16,
        size: 1.8 + Math.random() * 2.0,
        length: 7 + Math.random() * 7,
        angle: 0,
        vAngle: 0,
        color: i % 2 === 0 ? '#FFE278' : '#FF8224',
        alpha: 0.96,
        maxLife: 0.28 + Math.random() * 0.22,
        gravity: 240,
        drag: 2.2,
        shape: 'ember',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.66);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float deckX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Street-skate weathered dark asphalt & grip-tape urban backdrop!
    float grit = (vnoise(p * 135.0) - 0.5) * 0.10;
    vec3 asphalt = vec3(0.15, 0.16, 0.175) * (0.90 + 0.14 * p.y) + grit;
    asphalt *= mix(0.68, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Galvanized tubular steel skatepark grind rail running horizontally across center!
    float dRail = abs(p.y) - 0.20;
    float railMask = aaStep(dRail);
    if (railMask > 0.001) {
      float cyl = 0.62 + 0.42 * cos(clamp(p.y / 0.20, -1.0, 1.0) * 1.45);
      float scratches = vnoise(vec2(p.x * 8.0, p.y * 65.0)) * 0.16;
      // Bright freshly-ground polished scratch trail left behind the grinding truck!
      float groundTrail = smoothstep(deckX + 0.08, deckX - 0.18, p.x);
      vec3 steel = vec3(0.60, 0.64, 0.69) * cyl + scratches * groundTrail;
      steel += vec3(0.24, 0.26, 0.28) * groundTrail * 0.45;
      asphalt = mix(asphalt, steel, railMask);
    }

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.06, 0.32, u_doneElapsed) * u_done;

    asphalt = mix(asphalt, vec3(0.95, 0.96, 0.98), lbl * lblFade * 0.90);
    asphalt = mix(asphalt, vec3(1.0, 0.84, 0.18), doneTxt * doneFade * 0.98);

    outCol = over(outCol, vec4(asphalt, pillMask));
  }

  // ----- Top-Down Maple Skateboard Deck with Bright Teal Urethane Wheels -----
  vec2 dp = rot2(-0.18) * (p - vec2(deckX, 0.0));
  float dWheel1 = sdRoundBox(dp - vec2(0.0, 0.48), vec2(0.18, 0.12), 0.06);
  float dWheel2 = sdRoundBox(dp - vec2(0.0, -0.48), vec2(0.18, 0.12), 0.06);
  float dDeck   = sdRoundBox(dp, vec2(0.32, 0.62), 0.26);

  float dSh = sdRoundBox(rot2(-0.18) * (p - vec2(deckX + 0.06, -0.10)), vec2(0.32, 0.62), 0.26);
  outCol = over(outCol, vec4(0.02, 0.02, 0.03, smoothstep(0.18, -0.03, dSh) * 0.48));

  float wMask = aaStep(min(dWheel1, dWheel2));
  if (wMask > 0.001) outCol = over(outCol, vec4(vec3(0.18, 0.88, 0.78), wMask));

  float dMask = aaStep(dDeck);
  if (dMask > 0.001) {
    float gTape = (vnoise(dp * 120.0) - 0.5) * 0.12;
    // Black grip tape with natural maple-ply edge trim & street-yellow graphic stripe!
    float plyRim = smoothstep(0.08, 0.01, -dDeck);
    vec3 deckCol = vec3(0.14, 0.145, 0.155) + gTape;
    float stripe = aaStep(abs(dp.x) - 0.055);
    deckCol = mix(deckCol, vec3(1.0, 0.82, 0.14), stripe * 0.92);
    deckCol = mix(deckCol, vec3(0.84, 0.68, 0.42), plyRim * 0.9);
    outCol = over(outCol, vec4(deckCol, dMask));
  }

  return outCol;
}
`,
};
