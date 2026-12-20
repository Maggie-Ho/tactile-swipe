import type { SwipeSkin } from '../core/types';

export const syringeSkin: SwipeSkin = {
  id: 'syringe',
  name: 'Lab Glass Plunger',
  zhName: '实验室玻璃移液推杆',
  category: 'Boost',
  tagline: 'Borosilicate calibrated cylinder, luminous emerald serum & damped rubber-gasket plunger',
  defaultLabel: 'Inject to boost',
  defaultDoneLabel: '10 mL · BOOSTED',
  soundPreset: 'syringe',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.33,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.35,
    letterSpacing: 2.0,
    uppercase: true,
    offsetX: -0.05,
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (metrics.halfLen + 0.35) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 12; i++) {
      particles.spawn({
        x,
        y: cy + (Math.random() - 0.5) * 14,
        vx: 40 + Math.random() * 110,
        vy: (Math.random() - 0.5) * 75,
        size: 3.5 + Math.random() * 4.5,
        length: 5,
        angle: 0,
        vAngle: 0,
        color: 'rgba(84, 248, 178, 0.92)',
        alpha: 0.92,
        maxLife: 0.55 + Math.random() * 0.35,
        gravity: 35,
        drag: 2.8,
        shape: 'bubble',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.58);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.18;
  float plungerX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Clear borosilicate lab glass cylinder body
    vec3 glass = mix(vec3(0.86, 0.91, 0.94), vec3(0.95, 0.98, 1.0), 0.5 + 0.5 * p.y);
    glass *= mix(0.82, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Luminous emerald-cyan liquid serum filling chamber to the RIGHT of the rubber gasket!
    float dFluid = sdPill(p, halfLen - 0.08, 0.78);
    float inChamber = aaStep(dFluid);
    float fluidMask = inChamber * aaStep(plungerX - p.x);

    if (fluidMask > 0.001) {
      float swirl = fbm(vec2(p.x * 3.0 - u_time * 1.4, p.y * 4.5));
      vec3 serum = mix(vec3(0.06, 0.62, 0.44), vec3(0.24, 0.95, 0.68), 0.35 + 0.45 * swirl + 0.25 * (0.5 + 0.5 * p.y));
      // Subtle meniscus highlight right where fluid kisses the glass wall
      serum += vec3(0.35, 0.65, 0.55) * smoothstep(0.55, 0.76, p.y) * 0.45;
      glass = mix(glass, serum, fluidMask * 0.92);
    }

    // Crisp black volumetric calibration mL graduation ticks along top glass wall!
    if (p.x > startX && p.x < endX) {
      float u = (p.x - startX) / max(0.01, endX - startX);
      float tick = smoothstep(0.11, 0.04, abs(fract(u * 20.0) - 0.5));
      float major = step(0.92, abs(cos(u * 20.0 * PI * 0.25)));
      float tickMask = tick * smoothstep(0.12 + major * 0.10, 0.10 + major * 0.10, abs(p.y - 0.62));
      glass = mix(glass, vec3(0.14, 0.20, 0.24), tickMask * 0.78);
    }

    // Readout text
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.24, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    glass = mix(glass, vec3(0.05, 0.22, 0.16), lbl * lblFade * 0.88);
    glass = mix(glass, vec3(0.06, 0.54, 0.38), doneTxt * doneFade * 0.96);

    // Cylindrical borosilicate glass top & bottom specular highlight bands!
    float topSpec = exp(-pow((p.y - 0.62) * 8.0, 2.0)) * 0.48;
    float botSpec = exp(-pow((p.y + 0.66) * 10.0, 2.0)) * 0.24;
    glass += vec3(1.0) * (topSpec + botSpec);

    outCol = over(outCol, vec4(glass, pillMask));
  }

  // ----- Translucent Plunger Rod + Twin-Ring Matte-Black Rubber Stopper Gasket -----
  vec2 pp = p - vec2(plungerX, 0.0);
  float dRod = sdRoundBox(p - vec2((plungerX - halfLen - 0.6) * 0.5, 0.0), vec2((plungerX + halfLen + 0.6) * 0.5, 0.20), 0.06);
  float rodMask = aaStep(dRod) * aaStep(p.x - plungerX) * pillMask;
  if (rodMask > 0.001) {
    vec3 rodCol = vec3(0.78, 0.84, 0.88) * (0.8 + 0.25 * smoothstep(-0.2, 0.2, p.y));
    outCol = over(outCol, vec4(rodCol, rodMask * 0.72));
  }

  // Twin-ribbed medical black rubber plunger gasket head
  float dStopper = sdRoundBox(pp, vec2(0.24, 0.74), 0.08);
  float sMask = aaStep(dStopper);
  if (sMask > 0.001) {
    float rib = 0.76 + 0.24 * cos(pp.x * 32.0);
    float light = 0.66 + 0.34 * smoothstep(-0.7, 0.7, pp.y) + u_hover * 0.06;
    vec3 rubber = vec3(0.18, 0.21, 0.24) * light * rib;
    outCol = over(outCol, vec4(rubber, sMask));
  }

  return outCol;
}
`,
};
