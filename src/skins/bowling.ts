import type { SwipeSkin } from '../core/types';

export const bowlingSkin: SwipeSkin = {
  id: 'bowling',
  name: 'Bowling Alley Strike',
  zhName: '保龄球道全中击瓶',
  category: 'Strike',
  tagline: 'Oiled honey-maple alley lane, marbled cobalt bowling ball & scattering pin strike',
  defaultLabel: 'Roll for a strike',
  defaultDoneLabel: 'STRIKE ✕',
  soundPreset: 'bowling',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.34,
    offsetX: 0.02,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.42,
    letterSpacing: 3.0,
    uppercase: true,
    offsetX: -0.06,
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (metrics.halfLen - 0.12) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 12; i++) {
      const a = (Math.random() - 0.5) * 2.2;
      const spd = 65 + Math.random() * 130;
      particles.spawn({
        x,
        y: cy + (Math.random() - 0.5) * r * 0.9,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        size: 3.2 + Math.random() * 3.0,
        length: 8 + Math.random() * 5,
        angle: Math.random() * Math.PI,
        vAngle: (Math.random() - 0.5) * 18,
        color: i % 3 === 0 ? '#E23A2E' : '#F8F6F0',
        shadowColor: 'rgba(30, 20, 10, 0.25)',
        alpha: 0.96,
        maxLife: 0.55 + Math.random() * 0.3,
        gravity: 220,
        drag: 2.2,
        shape: 'shred',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.64);

  float startX = -halfLen + 0.12;
  float endX = halfLen - 0.16;
  float ballX = mix(startX, endX, u_progress);
  float scatter = smoothstep(0.0, 0.45, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Glossy oiled honey-maple bowling alley floorboards!
    float boardId = floor((p.y + 1.0) * 5.5);
    float boardTone = hash21(vec2(boardId, 4.2)) * 0.14;
    float plankSeam = smoothstep(0.04, 0.01, abs(fract((p.y + 1.0) * 5.5) - 0.5));
    vec3 maple = vec3(0.88 - boardTone, 0.71 - boardTone * 0.8, 0.44 - boardTone * 0.5);
    maple *= (1.0 - plankSeam * 0.14);
    // Polished lane oil highlight down the center!
    maple += vec3(0.16, 0.14, 0.08) * exp(-pow(p.y * 2.2, 2.0));

    // Classic dark-brown bowling alley alignment arrows!
    float arrowX = p.x + 0.4;
    float dArrow = abs(p.y) - (0.14 - arrowX * 0.4);
    float inArrows = smoothstep(0.05, 0.01, abs(fract(p.y * 2.2) - 0.5)) * step(abs(arrowX), 0.22) * step(abs(p.y), 0.55);
    maple = mix(maple, vec3(0.32, 0.20, 0.10), inArrows * 0.35);

    // Classic red/white standing bowling pins racked at the right end (fly apart on STRIKE!)
    for (int i = 0; i < 3; i++) {
      float fi = float(i) - 1.0;
      vec2 pinPos = vec2(halfLen + 0.08 - abs(fi) * 0.22, fi * 0.42);
      // Scatter outward dramatically on strike!
      pinPos += vec2(0.8 + abs(fi) * 0.5, fi * 0.9) * scatter;
      vec2 pp = rot2(-fi * scatter * 2.2) * (p - pinPos);
      float dPin = sdCircle(pp, 0.18);
      float pinM = aaStep(dPin) * (1.0 - smoothstep(0.4, 0.9, scatter));
      if (pinM > 0.001) {
        vec3 pinCol = vec3(0.98, 0.97, 0.94);
        // Classic red neck stripe on bowling pin
        float neck = smoothstep(0.13, 0.09, length(pp)) * smoothstep(0.04, 0.07, length(pp));
        pinCol = mix(pinCol, vec3(0.86, 0.16, 0.14), neck);
        maple = mix(maple, pinCol, pinM);
      }
    }

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.06, 0.32, u_doneElapsed) * u_done;

    maple = mix(maple, vec3(0.30, 0.19, 0.09), lbl * lblFade * 0.88);
    maple = mix(maple, vec3(0.82, 0.15, 0.14), doneTxt * doneFade * 0.96);
    maple *= mix(0.76, 1.0, smoothstep(0.0, 0.13, edgeDist));

    outCol = over(outCol, vec4(maple, pillMask));
  }

  // ----- Rolling Swirled-Marble Cobalt Bowling Ball with 3 Finger Holes -----
  vec2 bp = p - vec2(ballX, 0.0);
  float ballR = 0.62;
  float dBall = sdCircle(bp, ballR);
  float dSh = sdCircle(bp - vec2(0.05, -0.10), ballR);
  outCol = over(outCol, vec4(0.12, 0.08, 0.04, smoothstep(0.18, -0.03, dSh) * 0.45));

  float bMask = aaStep(dBall);
  if (bMask > 0.001) {
    float roll = -(ballX - startX) / ballR;
    vec2 rp = rot2(-roll) * bp;
    float swirl = fbm(rp * 3.8 + 1.5);
    float r = length(bp) / ballR;
    float dome = sqrt(max(0.0, 1.0 - r * r));
    vec3 col = mix(vec3(0.06, 0.12, 0.34), vec3(0.16, 0.40, 0.78), swirl * 0.65 + dome * 0.35);

    // 3 classic bowling finger holes spinning smoothly with the ball!
    float h1 = aaStep(sdCircle(rp - vec2(-0.12, 0.16), 0.085));
    float h2 = aaStep(sdCircle(rp - vec2(0.10, 0.16), 0.085));
    float h3 = aaStep(sdCircle(rp - vec2(-0.01, -0.12), 0.095));
    col = mix(col, vec3(0.02, 0.03, 0.08), max(max(h1, h2), h3));

    // High-gloss urethane ball specular catchlight
    float spec = pow(max(0.0, 1.0 - length(bp - vec2(-0.20, 0.22)) * 2.2), 4.0);
    col += vec3(0.95, 0.98, 1.0) * spec * 0.82;

    outCol = over(outCol, vec4(col, bMask));
  }

  return outCol;
}
`,
};
