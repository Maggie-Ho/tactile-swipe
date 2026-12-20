import type { SwipeSkin } from '../core/types';

export const zippoSkin: SwipeSkin = {
  id: 'zippo',
  name: 'Brass Flint Lighter',
  zhName: '黄铜砂轮打火机',
  category: 'Spark',
  tagline: 'Aged brushed brass windproof chimney, spinning knurled flint wheel & golden spark shower',
  defaultLabel: 'Spin flint to spark',
  defaultDoneLabel: 'SPARKED',
  soundPreset: 'zippo',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.32,
    letterSpacing: 1.0,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.41,
    letterSpacing: 3.0,
    uppercase: true,
    offsetX: -0.05,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging) return;
    const delta = Math.abs(state.progress - prev.progress);
    if (delta < 0.004) return;
    const r = metrics.pillRadiusPx;
    const wheelX = metrics.centerX + (-metrics.halfLen + 0.14 + state.progress * (metrics.halfLen * 2 - 0.32)) * r;
    const cy = metrics.centerY;

    const count = Math.min(4, Math.max(1, Math.round(delta * 110)));
    for (let i = 0; i < count; i++) {
      const a = -0.35 + (Math.random() - 0.5) * 1.1;
      const spd = 80 + Math.random() * 140;
      particles.spawn({
        x: wheelX + r * 0.25,
        y: cy + (Math.random() - 0.5) * r * 0.4,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        size: 1.8 + Math.random() * 2.0,
        length: 7 + Math.random() * 7,
        angle: 0,
        vAngle: 0,
        color: Math.random() < 0.5 ? '#FFD95A' : '#FF8424',
        alpha: 0.98,
        maxLife: 0.28 + Math.random() * 0.22,
        gravity: 220,
        drag: 2.4,
        shape: 'ember',
      });
    }
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (metrics.halfLen - 0.2) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 20; i++) {
      const a = (Math.random() - 0.5) * Math.PI * 2;
      const spd = 70 + Math.random() * 160;
      particles.spawn({
        x,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 24,
        size: 2.0 + Math.random() * 2.4,
        length: 8 + Math.random() * 8,
        angle: 0,
        vAngle: 0,
        color: i % 2 === 0 ? '#FFE57A' : '#FF7B1C',
        alpha: 1.0,
        maxLife: 0.35 + Math.random() * 0.28,
        gravity: 230,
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
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.72);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.18;
  float wheelX = mix(startX, endX, u_progress);
  float litGlow = smoothstep(0.0, 0.28, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float brush = brushedMetal(p * 1.4, 0.0);

    // Vintage brushed solid brass windproof lighter casing
    vec3 brassDark = vec3(0.42, 0.33, 0.14);
    vec3 brassMid  = vec3(0.76, 0.62, 0.28);
    vec3 brassHi   = vec3(0.96, 0.86, 0.52);
    float sheen = 0.5 + 0.5 * sin(p.x * 0.65 + p.y * 0.5);
    vec3 brass = mix(brassDark, brassMid, 0.42 + 0.35 * p.y + 0.25 * sheen + (brush - 0.5) * 0.14);
    brass = mix(brass, brassHi, smoothstep(0.72, 0.96, p.y) * 0.45);
    brass *= mix(0.62, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Classic windproof chimney vent hole pattern along top & bottom shoulders
    if (abs(p.x) < halfLen - 0.35) {
      float ventPitch = 0.56;
      float vx = (fract((p.x + 0.28) / ventPitch) - 0.5) * ventPitch;
      float dVent = sdCircle(vec2(vx, abs(p.y) - 0.66), 0.115);
      float ventMask = aaStep(dVent);
      // Vent holes glow warm molten amber from inside when sparked!
      vec3 ventInner = mix(vec3(0.08, 0.06, 0.04), vec3(1.0, 0.62, 0.14), litGlow * 0.9);
      brass = mix(brass, ventInner, ventMask * 0.92);
    }

    // Center recessed dark steel chimney slot
    float dSlot = sdPill(p, halfLen - 0.16, 0.42);
    float slotMask = aaStep(dSlot);
    if (slotMask > 0.001) {
      vec3 ch = vec3(0.11, 0.10, 0.095) * (0.85 + 0.2 * smoothstep(0.4, -0.4, p.y));
      // Warm amber ignition bloom inside chimney chamber!
      ch += vec3(0.98, 0.54, 0.10) * exp(-abs(p.y) * 2.5) * litGlow * 0.55;

      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.32, u_doneElapsed) * u_done;

      ch = mix(ch, vec3(0.94, 0.85, 0.62), lbl * lblFade * 0.90);
      ch = mix(ch, vec3(1.0, 0.92, 0.60), doneTxt * doneFade * 0.98);

      brass = mix(brass, ch, slotMask);
    }

    outCol = over(outCol, vec4(brass, pillMask));
  }

  // ----- Spinning Serrated Diagonal-Cut Steel Flint Wheel -----
  vec2 wp = p - vec2(wheelX, 0.0);
  float wheelR = 0.58;
  float dWheel = sdCircle(wp, wheelR);

  float dWheelSh = sdCircle(wp - vec2(0.05, -0.09), wheelR);
  outCol = over(outCol, vec4(0.05, 0.03, 0.01, smoothstep(0.20, -0.03, dWheelSh) * 0.50));

  float wheelMask = aaStep(dWheel);
  if (wheelMask > 0.001) {
    float rNorm = length(wp) / wheelR;
    float spinAngle = -u_progress * 18.0;
    float a = atan(wp.y, wp.x) + spinAngle;
    // Sharp diagonal flint striker file teeth around the rim!
    float teeth = sin(a * 28.0 + rNorm * 6.0) * 0.5 + 0.5;
    float rimZone = smoothstep(0.55, 0.72, rNorm);

    vec3 steelDark = vec3(0.24, 0.26, 0.29);
    vec3 steelHi   = vec3(0.84, 0.87, 0.90);
    float dome = 0.65 + 0.35 * smoothstep(-wheelR, wheelR, wp.y);
    vec3 wheelCol = mix(steelDark, steelHi, dome * mix(0.65, 0.35 + 0.65 * teeth, rimZone));

    // Brass center axle pin
    float pinM = aaStep(length(wp) - 0.16);
    wheelCol = mix(wheelCol, vec3(0.84, 0.69, 0.32) * dome, pinM);

    outCol = over(outCol, vec4(wheelCol, wheelMask));
  }

  return outCol;
}
`,
};
