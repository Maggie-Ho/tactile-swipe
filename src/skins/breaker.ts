import type { SwipeSkin } from '../core/types';

export const breakerSkin: SwipeSkin = {
  id: 'breaker',
  name: 'Circuit Breaker',
  zhName: '工业闸刀电闸',
  category: 'Power',
  tagline: 'Molded bakelite casing, twin copper busbars, electric plasma arcs & heavy red knife lever',
  defaultLabel: 'Throw to power on',
  defaultDoneLabel: 'POWER ON',
  soundPreset: 'breaker',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.31,
    letterSpacing: 1.2,
    uppercase: true,
    offsetX: 0.03,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.39,
    letterSpacing: 3.0,
    uppercase: true,
    offsetX: -0.06,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging || state.progress < 0.45) return;
    const delta = Math.abs(state.progress - prev.progress);
    if (delta < 0.008) return;
    const r = metrics.pillRadiusPx;
    const contactX = metrics.centerX + (metrics.halfLen - 0.12) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 2; i++) {
      const a = Math.PI + (Math.random() - 0.5) * 1.5;
      const spd = 70 + Math.random() * 120;
      particles.spawn({
        x: contactX - Math.random() * 18,
        y: cy + (Math.random() - 0.5) * r * 0.9,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 1.8 + Math.random() * 2.0,
        length: 7 + Math.random() * 6,
        angle: 0,
        vAngle: 0,
        color: '#6CF2FF',
        alpha: 0.96,
        maxLife: 0.22 + Math.random() * 0.16,
        gravity: 120,
        drag: 3.2,
        shape: 'ember',
      });
    }
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const contactX = metrics.centerX + (metrics.halfLen - 0.12) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 14; i++) {
      const a = (Math.random() - 0.5) * Math.PI * 2;
      const spd = 65 + Math.random() * 150;
      particles.spawn({
        x: contactX,
        y: cy + (Math.random() - 0.5) * r * 0.85,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2.0 + Math.random() * 2.4,
        length: 8 + Math.random() * 8,
        angle: 0,
        vAngle: 0,
        color: i % 2 === 0 ? '#78F5FF' : '#FFE066',
        alpha: 1.0,
        maxLife: 0.26 + Math.random() * 0.22,
        gravity: 160,
        drag: 2.8,
        shape: 'ember',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.72);

  float startX = -halfLen + 0.10;
  float endX = halfLen - 0.18;
  float leverX = mix(startX, endX, u_progress);
  float energized = smoothstep(0.0, 0.20, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    // Molded dark industrial bakelite housing
    float bakeliteGrain = (vnoise(p * 80.0) - 0.5) * 0.028;
    vec3 housing = vec3(0.145, 0.14, 0.135) * (0.90 + 0.14 * p.y) + bakeliteGrain;
    housing *= mix(0.65, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed industrial hazard stripe trim on outer top/bottom bezel
    float hazardBand = aaStep(abs(abs(p.y) - 0.86) - 0.065) * step(abs(p.x), halfLen - 0.1);
    float diagStripe = step(0.5, fract((p.x + p.y) * 2.4));
    vec3 hazardCol = mix(vec3(0.10, 0.10, 0.10), vec3(0.92, 0.68, 0.10), diagStripe);
    housing = mix(housing, hazardCol, hazardBand * 0.85);

    // Recessed interior switch chamber
    float dChamber = sdPill(p, halfLen - 0.06, 0.72);
    float chamberMask = aaStep(dChamber);
    if (chamberMask > 0.001) {
      vec3 ch = vec3(0.085, 0.088, 0.095) * (0.82 + 0.20 * smoothstep(0.7, -0.7, p.y));

      // Twin gleaming copper busbar rails (top & bottom inside chamber)
      float dRail = abs(abs(p.y) - 0.44) - 0.075;
      float railMask = aaStep(dRail) * step(abs(p.x), halfLen - 0.15);
      if (railMask > 0.001) {
        float railSpec = 0.65 + 0.35 * smoothstep(-0.07, 0.07, abs(p.y) - 0.44);
        vec3 copper = vec3(0.78, 0.43, 0.24) * railSpec;
        // Copper terminals energize with warm golden-cyan charge when slammed shut!
        copper += vec3(0.25, 0.55, 0.65) * energized * 0.45;
        ch = mix(ch, copper, railMask);
      }

      // Live blue-cyan electrical arc crackling between lever and right contact when nearing lock!
      float arcProximity = smoothstep(0.52, 0.96, u_progress) * (1.0 - u_done * smoothstep(0.12, 0.45, u_doneElapsed));
      if (arcProximity > 0.01 && p.x > leverX && p.x < endX + 0.15) {
        float boltY = (fbm(vec2(p.x * 5.0 - u_time * 18.0, 2.3)) - 0.5) * 0.45;
        float arc = exp(-abs(p.y - boltY) * 22.0) * arcProximity;
        ch += vec3(0.35, 0.88, 1.0) * arc * 1.4;
      }

      // Text readouts inside chamber
      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.32, u_doneElapsed) * u_done;

      ch = mix(ch, vec3(0.84, 0.82, 0.78), lbl * lblFade * 0.88);
      vec3 powerAmber = vec3(1.0, 0.78, 0.24);
      ch = mix(ch, powerAmber, doneTxt * doneFade * 0.96);

      // Subtle energized internal glow when POWER ON
      ch += vec3(0.95, 0.58, 0.10) * exp(-length((p - vec2(0.0, 0.0)) * vec2(0.22, 1.1))) * energized * 0.22;

      housing = mix(housing, ch, chamberMask);
    }

    outCol = over(outCol, vec4(housing, pillMask));
  }

  // ----- Heavy Molded Red Bakelite T-Bar Knife Switch Handle -----
  vec2 hp = p - vec2(leverX, 0.0);
  // Copper linkage arms extending from switch bar
  float dArm = sdRoundBox(hp - vec2(-0.18, 0.0), vec2(0.24, 0.48), 0.06);
  float dBar = sdRoundBox(hp, vec2(0.30, 0.72), 0.13);

  // Drop shadow
  float dSh = sdRoundBox(hp - vec2(0.06, -0.10), vec2(0.30, 0.72), 0.13);
  outCol = over(outCol, vec4(0.02, 0.02, 0.02, smoothstep(0.22, -0.04, dSh) * 0.52));

  float armMask = aaStep(dArm);
  if (armMask > 0.001) {
    vec3 cop = vec3(0.76, 0.44, 0.25) * (0.72 + 0.28 * smoothstep(-0.4, 0.4, hp.y));
    outCol = over(outCol, vec4(cop, armMask));
  }

  float barMask = aaStep(dBar);
  if (barMask > 0.001) {
    float bevel = smoothstep(0.0, 0.10, -dBar);
    float ribs = sin(hp.y * 28.0) * 0.5 + 0.5;
    float light = 0.65 + 0.35 * smoothstep(-0.65, 0.65, hp.y) + 0.12 * ribs + u_hover * 0.06;
    vec3 redHandle = vec3(0.84, 0.17, 0.14) * light * mix(0.62, 1.0, bevel);
    // Glossy molded edge catchlight
    float gloss = exp(-pow((hp.x + 0.10) * 8.0, 2.0)) * 0.22;
    redHandle += vec3(0.45, 0.22, 0.20) * gloss;
    outCol = over(outCol, vec4(redHandle, barMask));
  }

  return outCol;
}
`,
};
