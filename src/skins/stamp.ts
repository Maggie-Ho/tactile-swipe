import type { SwipeSkin } from '../core/types';

export const stampSkin: SwipeSkin = {
  id: 'stamp',
  name: 'Boarding Pass Punch',
  zhName: '航空登机牌验票',
  category: 'Verify',
  tagline: 'Aviation boarding pass stub, barcode stripes, conductor hole-punch & falling paper chads',
  defaultLabel: 'Punch to board',
  defaultDoneLabel: 'BOARDED ✈',
  soundPreset: 'stamp',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.32,
    letterSpacing: 1.0,
    uppercase: true,
    offsetX: -0.02,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.04,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging) return;
    // Drop a crisp round white paper punch chad at each hole interval (~14%)!
    const prevHole = Math.floor(prev.progress * 7);
    const curHole = Math.floor(state.progress * 7);
    if (curHole > prevHole) {
      const r = metrics.pillRadiusPx;
      const holeX = metrics.centerX + (-metrics.halfLen + 0.15 + state.progress * (metrics.halfLen * 2 - 0.5)) * r;
      const cy = metrics.centerY;
      for (const side of [-1, 1]) {
        particles.spawn({
          x: holeX,
          y: cy + side * r * 0.66,
          vx: (Math.random() - 0.5) * 24,
          vy: side * 18 + Math.random() * 20,
          size: 7.5,
          length: 7.5,
          angle: 0,
          vAngle: 0,
          color: '#F7F5EE',
          shadowColor: 'rgba(20, 32, 55, 0.22)',
          alpha: 0.96,
          maxLife: 1.1 + Math.random() * 0.4,
          gravity: 220,
          drag: 2.2,
          shape: 'chad',
        });
      }
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.58);

  float startX = -halfLen + 0.12;
  float endX = halfLen - 0.32;
  float punchX = mix(startX, endX, u_progress);
  float maxPunchX = mix(startX - 0.1, endX + 0.2, max(u_progress, u_maxProgress));
  float boarded = smoothstep(0.05, 0.35, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float grain = paperGrain(p);
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Crisp ivory aviation cardstock
    vec3 card = vec3(0.972, 0.965, 0.942) + grain * 0.024;
    card *= mix(0.91, 1.0, smoothstep(0.0, 0.12, edgeDist));

    // Aviation cobalt-blue top header accent bar
    float topBar = aaStep(0.68 - p.y);
    card = mix(card, vec3(0.11, 0.29, 0.58), topBar * 0.95);

    // Subtle right-side boarding pass vertical barcode stripes!
    if (p.x > halfLen - 0.25 && p.x < halfLen + 0.58 && abs(p.y + 0.08) < 0.50) {
      float bar = step(0.44, hash21(vec2(floor(p.x * 26.0), 3.1)));
      card = mix(card, vec3(0.14, 0.18, 0.24), bar * 0.82);
    }

    // Dotted vertical tear-stub separator before barcode
    float stubLine = smoothstep(0.025, 0.006, abs(p.x - (halfLen - 0.36))) * step(0.45, fract(p.y * 5.0));
    card = mix(card, vec3(0.65, 0.68, 0.72), stubLine * 0.65);

    // Prompt text vs bold crimson-red stamped "BOARDED ✈" rubber stamp!
    float lbl = sampleLabel(p + vec2(0.0, 0.08));
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
    card = mix(card, vec3(0.14, 0.22, 0.36), lbl * lblFade * 0.88);

    // Slight jaunty ink-stamp rotation for BOARDED!
    vec2 stampP = rot2(0.04) * (p + vec2(0.0, 0.08));
    float doneTxt = sampleDone(stampP);
    // Subtle rubber-stamp ink texture speckles
    float inkDistress = 0.82 + 0.24 * vnoise(p * 48.0);
    card = mix(card, vec3(0.80, 0.16, 0.18), doneTxt * boarded * inkDistress * 0.92);

    // Real punched circular verification holes along top & bottom edges behind punchX!
    float holeMask = 0.0;
    float pitch = (endX - startX) / 6.5;
    if (p.x > startX + 0.1 && p.x < maxPunchX - 0.05) {
      float hx = (fract((p.x - startX) / pitch) - 0.5) * pitch;
      float dHole = sdCircle(vec2(hx, abs(p.y) - 0.66), 0.13);
      holeMask = aaStep(dHole);
      // Subtle recessed rim around punched paper hole
      float rim = smoothstep(0.04, 0.0, abs(dHole)) * (1.0 - holeMask);
      card *= (1.0 - rim * 0.35);
    }

    outCol = over(outCol, vec4(card, pillMask * (1.0 - holeMask)));
  }

  // ----- Brushed-Steel Conductor Ticket Punch Slider -----
  vec2 pp = p - vec2(punchX, 0.0);
  float dPunch = sdRoundBox(pp, vec2(0.32, 0.78), 0.14);
  float dPunchSh = sdRoundBox(pp - vec2(0.05, -0.09), vec2(0.32, 0.78), 0.14);
  outCol = over(outCol, vec4(0.06, 0.10, 0.16, smoothstep(0.18, -0.03, dPunchSh) * 0.42));

  float pMask = aaStep(dPunch);
  if (pMask > 0.001) {
    float bevel = smoothstep(0.0, 0.08, -dPunch);
    float brush = brushedMetal(pp * 2.5, 0.0);
    float light = 0.70 + 0.28 * smoothstep(-0.7, 0.7, pp.y) + (brush - 0.5) * 0.10 + u_hover * 0.06;
    vec3 steel = vec3(0.79, 0.82, 0.86) * light * mix(0.65, 1.0, bevel);
    // Aviation cobalt anodized center grip stripe
    float grip = aaStep(sdRoundBox(pp, vec2(0.14, 0.46), 0.06));
    steel = mix(steel, vec3(0.12, 0.32, 0.64) * (0.8 + 0.25 * smoothstep(-0.4, 0.4, pp.y)), grip);
    outCol = over(outCol, vec4(steel, pMask));
  }

  return outCol;
}
`,
};
