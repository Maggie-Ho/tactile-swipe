import type { SwipeSkin } from '../core/types';

export const fintechPaySkin: SwipeSkin = {
  id: 'fintech_pay',
  name: 'Fintech Metal Pay',
  zhName: '黑卡金融支付确认',
  category: 'Modern UI',
  tagline: 'Midnight titanium metal card with holographic guilloché security waves & emerald settlement sweep',
  defaultLabel: 'Slide to pay $49.00',
  defaultDoneLabel: 'PAID · $49.00',
  soundPreset: 'ui_crisp',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 550,
    fontSizeScale: 0.34,
    letterSpacing: 0.35,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.35,
    letterSpacing: 0.8,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.09, 0.72);

  float startX = -halfLen + 0.09;
  float endX = halfLen - 0.09;
  float thumbX = mix(startX, endX, u_progress);
  float settled = smoothstep(0.0, 0.30, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float grain = (brushedMetal(p * 1.15, 0.12) - 0.5) * 0.038;

    // Luxury Midnight Obsidian-Sapphire brushed metal card surface (Apple Card / Revolut Metal feel)
    vec3 metalCard = mix(vec3(0.055, 0.072, 0.125), vec3(0.115, 0.145, 0.235), smoothstep(-0.9, 0.9, p.y)) + grain;

    // Delicate holographic banknote guilloché security waves catching iridescent shimmer near thumb!
    float w1 = sin(p.x * 2.2 + sin(p.y * 3.8) * 0.8 + u_progress * 2.0);
    float w2 = sin(p.x * 2.2 - sin(p.y * 3.8 + 1.2) * 0.8 - u_progress * 1.5);
    float guil = exp(-abs(w1) * 14.0) + exp(-abs(w2) * 14.0);
    float foilZone = 0.22 + 0.78 * exp(-abs(p.x - thumbX) * 0.85);
    vec3 foilHue = mix(vec3(0.55, 0.76, 1.0), vec3(0.95, 0.84, 0.58), 0.5 + 0.5 * sin(p.x * 1.1 + p.y * 1.8));
    metalCard += foilHue * guil * foilZone * 0.085;

    // Satin Emerald-Teal settlement bar sweeping smoothly behind the thumb
    float fillMask = smoothstep(thumbX + 0.12, thumbX - 0.14, p.x) * step(0.015, u_progress);
    vec3 emeraldMetal = mix(vec3(0.035, 0.38, 0.30), vec3(0.085, 0.64, 0.48), smoothstep(-0.9, 0.9, p.y)) + grain * 0.8;
    // Champagne-mint specular leading edge
    float meniscus = exp(-abs(p.x - thumbX) * 14.0) * step(0.02, u_progress) * (1.0 - settled);

    vec3 track = mix(metalCard, emeraldMetal, max(fillMask * 0.90, settled * 0.96));
    track += vec3(0.52, 1.0, 0.84) * meniscus * 0.35;

    // Crisp platinum diagonal metallic sheen sweeping on settlement
    float sheenPos = -halfLen - 1.1 + u_doneElapsed * 9.5;
    float sheen = exp(-pow((p.x - p.y * 0.52 - sheenPos) * 1.45, 2.0)) * 0.38 * u_done;
    track += vec3(0.92, 1.0, 0.96) * sheen;

    // Razor-sharp 1.5px champagne-platinum hairline border
    float hairline = smoothstep(px * 3.0, px * 0.35, edgeDist);
    vec3 rimCol = mix(vec3(0.42, 0.50, 0.66), vec3(0.56, 0.98, 0.80), settled);
    rimCol += vec3(0.28, 0.25, 0.18) * smoothstep(-0.2, 0.9, p.y);
    track = mix(track, rimCol, hairline * 0.86);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.18, u_doneElapsed) * u_done;

    track = mix(track, vec3(0.93, 0.95, 1.0), lbl * lblFade * 0.95);
    track = mix(track, vec3(0.97, 1.0, 0.99), doneTxt * settled * 0.99);

    outCol = over(outCol, vec4(track, pillMask));
  }

  // ----- Machined Brushed-Platinum Thumb with Biometric Ring & Check Morph -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float rT = 0.80 * (1.0 - u_press * 0.035);
  float dThumb = sdCircle(tp, rT);
  float dSh = sdCircle(tp - vec2(0.02, -0.08), rT);
  outCol = over(outCol, vec4(0.01, 0.02, 0.06, smoothstep(0.22, -0.03, dSh) * 0.55));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float r = length(tp) / rT;
    float brush = (brushedMetal(tp * 2.0, 0.35) - 0.5) * 0.035;
    vec3 plat = mix(vec3(0.86, 0.89, 0.94), vec3(0.99, 0.995, 1.0), smoothstep(-rT, rT, tp.y)) + brush;

    // Fine concentric biometric verification ring inside thumb
    float bioRing = smoothstep(px * 2.8, px * 0.4, abs(r - 0.78) * rT);
    vec3 ringCol = mix(vec3(0.32, 0.46, 0.82), vec3(0.07, 0.66, 0.48), max(u_progress * 0.7, settled));
    plat = mix(plat, ringCol, bioRing * 0.65);

    // Crisp arrow -> verified emerald checkmark
    float dShaft = sdSegment(tp, vec2(-0.16, 0.0), vec2(0.15, 0.0)) - 0.030;
    float dHead = min(
      sdSegment(tp, vec2(0.03, 0.14), vec2(0.16, 0.0)),
      sdSegment(tp, vec2(0.03, -0.14), vec2(0.16, 0.0))
    ) - 0.030;
    float dCheck = min(
      sdSegment(tp, vec2(-0.20, -0.02), vec2(-0.04, -0.18)),
      sdSegment(tp, vec2(-0.04, -0.18), vec2(0.22, 0.17))
    ) - 0.038;
    vec3 iconCol = mix(vec3(0.10, 0.14, 0.26), vec3(0.05, 0.58, 0.42), settled);
    plat = mix(plat, iconCol, mix(aaStep(min(dShaft, dHead)), aaStep(dCheck), settled) * 0.96);

    outCol = over(outCol, vec4(plat, tMask));
  }

  return outCol;
}
`,
  onCompleteParticles(particles, metrics) {
    const cx = metrics.centerX + metrics.pillHalfLenPx - metrics.pillRadiusPx * 0.09;
    const cy = metrics.centerY;
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
      const spd = 46 + Math.random() * 98;
      particles.spawn({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        size: 2.0 + Math.random() * 2.2,
        length: 6,
        angle: ang,
        vAngle: 0,
        color: i % 3 === 0 ? '#fde68a' : '#34d399',
        alpha: 0.92,
        maxLife: 0.52 + Math.random() * 0.22,
        gravity: 36,
        drag: 0.92,
        shape: 'glint',
      });
    }
  },
};
