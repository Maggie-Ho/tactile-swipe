import type { SwipeSkin } from '../core/types';

export const combSkin: SwipeSkin = {
  id: 'comb',
  name: 'Music Box Comb',
  zhName: '八音盒音梳拨片',
  category: 'Melody',
  tagline: 'Polished mahogany box, 18 vibrating brass comb tines playing a real pentatonic melody',
  defaultLabel: 'Strum to chime',
  defaultDoneLabel: 'MELODY ♪',
  soundPreset: 'comb',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.32,
    letterSpacing: 1.0,
    offsetX: 0.02,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.40,
    letterSpacing: 2.8,
    uppercase: true,
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const cy = metrics.centerY;
    for (let i = 0; i < 12; i++) {
      particles.spawn({
        x: metrics.centerX + (Math.random() - 0.5) * metrics.pillHalfLenPx * 1.7,
        y: cy + (Math.random() - 0.5) * r * 0.9,
        vx: (Math.random() - 0.5) * 35,
        vy: -22 - Math.random() * 35,
        size: 4.5 + Math.random() * 4.5,
        length: 6,
        angle: Math.random() * Math.PI,
        vAngle: 4,
        color: i % 2 === 0 ? '#FFE8A0' : '#FFFFFF',
        alpha: 0.92,
        maxLife: 0.65 + Math.random() * 0.35,
        gravity: -10,
        drag: 3.0,
        shape: 'glint',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.09, 0.68);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.14;
  float pinX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Rich lacquered mahogany music-box wood frame
    float wood = vnoise(vec2(p.x * 2.2, p.y * 24.0)) * 0.6 + vnoise(vec2(p.x * 6.0, p.y * 52.0)) * 0.4;
    vec3 mahogany = mix(vec3(0.28, 0.11, 0.07), vec3(0.46, 0.20, 0.11), wood);
    mahogany *= (0.86 + 0.18 * p.y) * mix(0.68, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed velvet-lined acoustic sound chamber inside box
    float dBox = sdPill(p, halfLen - 0.08, 0.78);
    float boxMask = aaStep(dBox);
    if (boxMask > 0.001) {
      vec3 chamber = vec3(0.11, 0.065, 0.055) * (0.85 + 0.2 * smoothstep(0.75, -0.75, p.y));

      // ----- 18 Graduated Gleaming Brass/Steel Music-Box Comb Tines -----
      float span = endX - startX;
      float numTines = 18.0;
      if (p.x > startX - 0.08 && p.x < endX + 0.08) {
        float uT = clamp((p.x - startX) / max(0.01, span), 0.0, 1.0);
        float tineIdx = floor(uT * numTines);
        float tineCenterX = startX + (tineIdx + 0.5) / numTines * span;
        float tineFrac = fract(uT * numTines) - 0.5;

        // Real graduated length: bass tines on left are long, treble tines on right are shorter!
        float tineLen = mix(0.68, 0.34, tineIdx / numTines);
        // Live acoustic vibration shimmer right after the pluck pin passes this tine!
        float distPassed = pinX - tineCenterX;
        float vib = (distPassed > 0.0) ? exp(-distPassed * 2.2) * sin(u_time * 42.0 + tineIdx * 2.0) : 0.0;
        float glow = (distPassed > 0.0) ? exp(-distPassed * 1.4) : 0.0;

        float inTineX = smoothstep(0.38, 0.26, abs(tineFrac + vib * 0.16));
        float inTineY = smoothstep(0.78, 0.74, p.y) * smoothstep(0.74 - tineLen - 0.04, 0.74 - tineLen, p.y);
        float tineMask = inTineX * inTineY;

        if (tineMask > 0.001) {
          float spec = 0.72 + 0.28 * smoothstep(-0.25, 0.25, tineFrac) + abs(vib) * 0.35;
          vec3 tineSteel = mix(vec3(0.76, 0.72, 0.58), vec3(1.0, 0.94, 0.74), clamp(spec * 0.75 + glow * 0.45, 0.0, 1.0));
          chamber = mix(chamber, tineSteel, tineMask);
        }
      }

      // Prompt & Melody readouts sitting cleanly below the comb tines
      float lbl = sampleLabel(p + vec2(0.0, 0.22));
      float doneTxt = sampleDone(p + vec2(0.0, 0.16));
      float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.35, u_doneElapsed) * u_done;

      chamber = mix(chamber, vec3(0.95, 0.87, 0.68), lbl * lblFade * 0.88);
      chamber = mix(chamber, vec3(1.0, 0.90, 0.54), doneTxt * doneFade * 0.96);

      mahogany = mix(mahogany, chamber, boxMask);
    }

    outCol = over(outCol, vec4(mahogany, pillMask));
  }

  // ----- Turned Brass Pinned Pluck Actuator Knob -----
  vec2 kp = p - vec2(pinX, 0.0);
  float dKnob = sdCircle(kp, 0.42);
  float dSh = sdCircle(kp - vec2(0.05, -0.09), 0.42);
  outCol = over(outCol, vec4(0.04, 0.02, 0.01, smoothstep(0.18, -0.03, dSh) * 0.48));

  float kMask = aaStep(dKnob);
  if (kMask > 0.001) {
    float r = length(kp) / 0.42;
    float dome = sqrt(max(0.0, 1.0 - r * r));
    float spec = pow(max(0.0, 1.0 - length(kp - vec2(-0.12, 0.14)) * 2.8), 3.0);
    vec3 brass = mix(vec3(0.46, 0.34, 0.12), vec3(0.95, 0.81, 0.40), 0.3 + 0.7 * dome) + vec3(0.45, 0.40, 0.22) * spec;
    // Tiny gleaming musical pluck pin protruding upward toward tines
    outCol = over(outCol, vec4(brass, kMask));
  }

  return outCol;
}
`,
};
