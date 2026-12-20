import type { SwipeSkin } from '../core/types';

export const bowSkin: SwipeSkin = {
  id: 'bow',
  name: 'Violin Bow Rosin',
  zhName: '小提琴松香运弓',
  category: 'Play',
  tagline: 'Flamed amber Cremona spruce, 4 vibrating violin strings & horsehair bow with rosin dust',
  defaultLabel: 'Draw bow to play',
  defaultDoneLabel: 'CRESCENDO ♫',
  soundPreset: 'bow',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.33,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.04,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging || Math.abs(state.progress - prev.progress) < 0.008) return;
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (-metrics.halfLen + 0.16 + state.progress * (metrics.halfLen * 2 - 0.32)) * r;
    particles.spawn({
      x: x + (Math.random() - 0.5) * 10,
      y: metrics.centerY + (Math.random() - 0.5) * r * 0.8,
      vx: (Math.random() - 0.5) * 28,
      vy: -14 + (Math.random() - 0.5) * 24,
      size: 2.2 + Math.random() * 2.2,
      length: 3,
      angle: 0,
      vAngle: 0,
      color: 'rgba(255, 232, 168, 0.72)',
      alpha: 0.78,
      maxLife: 0.75 + Math.random() * 0.4,
      gravity: 14,
      drag: 3.4,
      shape: 'spark',
    });
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.09, 0.70);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float bowX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Glossy hand-varnished flamed Cremona violin spruce & maple tiger stripes!
    float flame = 0.5 + 0.5 * sin(p.x * 16.0 + fbm(p * 3.0) * 3.2);
    float fineGrain = vnoise(vec2(p.x * 6.0, p.y * 55.0));
    vec3 varnish = mix(vec3(0.42, 0.15, 0.05), vec3(0.76, 0.36, 0.10), flame * 0.55 + fineGrain * 0.25 + (0.5 + 0.5 * p.y) * 0.20);
    // Warm violin sunburst edge shading + inlaid black purfling line
    varnish *= mix(0.54, 1.0, smoothstep(0.0, 0.28, edgeDist));
    float purfling = smoothstep(0.024, 0.005, abs(edgeDist - 0.15));
    varnish = mix(varnish, vec3(0.08, 0.04, 0.02), purfling * 0.85);

    // 4 taut metallic steel violin strings vibrating resonantly behind the moving bow!
    for (int i = 0; i < 4; i++) {
      float sy = -0.39 + float(i) * 0.26;
      float vibEnv = smoothstep(bowX + 0.2, bowX - 0.2, p.x) * (abs(u_velocity) * 0.35 + u_done * 0.45);
      float vib = sin(p.x * 14.0 + u_time * 48.0 + float(i) * 1.7) * 0.032 * clamp(vibEnv, 0.0, 1.0);
      float dStr = abs(p.y - (sy + vib)) - (0.024 - float(i) * 0.002);
      float sMask = aaStep(dStr);
      vec3 stringCol = mix(vec3(0.82, 0.84, 0.88), vec3(1.0, 0.94, 0.72), clamp(vibEnv, 0.0, 1.0) * 0.6);
      varnish = mix(varnish, stringCol, sMask * 0.88);
    }

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    varnish = mix(varnish, vec3(0.99, 0.93, 0.80), lbl * lblFade * 0.90);
    varnish = mix(varnish, vec3(1.0, 0.94, 0.68), doneTxt * doneFade * 0.98);

    outCol = over(outCol, vec4(varnish, pillMask));
  }

  // ----- Pernambuco Wood Violin Bow Stick & Cream Horsehair Ribbon -----
  vec2 bp = p - vec2(bowX, 0.0);
  float dStick = sdRoundBox(bp - vec2(-0.08, 0.0), vec2(0.085, 0.86), 0.04);
  float dHair  = sdRoundBox(bp - vec2(0.08, 0.0), vec2(0.065, 0.82), 0.03);
  float dFrog  = sdRoundBox(bp - vec2(0.0, -0.58), vec2(0.18, 0.24), 0.05);

  float dSh = sdRoundBox(bp - vec2(0.06, -0.08), vec2(0.18, 0.86), 0.06);
  outCol = over(outCol, vec4(0.08, 0.03, 0.01, smoothstep(0.18, -0.03, dSh) * 0.44));

  float hMask = aaStep(dHair);
  if (hMask > 0.001) outCol = over(outCol, vec4(vec3(0.96, 0.94, 0.87), hMask));
  float stMask = aaStep(dStick);
  if (stMask > 0.001) outCol = over(outCol, vec4(vec3(0.42, 0.14, 0.08) * (0.8 + 0.25 * smoothstep(-0.1, 0.1, -bp.x)), stMask));
  float fMask = aaStep(dFrog);
  if (fMask > 0.001) {
    vec3 ebony = vec3(0.10, 0.10, 0.12);
    // Mother-of-pearl Parisian eye inlay inside the ebony bow frog!
    float pearlEye = aaStep(sdCircle(bp - vec2(0.0, -0.58), 0.065));
    ebony = mix(ebony, vec3(0.88, 0.94, 0.96), pearlEye);
    outCol = over(outCol, vec4(ebony, fMask));
  }

  return outCol;
}
`,
};
