import type { SwipeSkin } from '../core/types';

export const dangerZoneSkin: SwipeSkin = {
  id: 'danger_zone',
  name: 'Destructive Arming',
  zhName: '高危操作安全滑锁',
  category: 'Modern UI',
  tagline: 'Machined dark-graphite safety interlock with scrolling caution bevels, arming scale & crimson anodized slider',
  defaultLabel: 'Slide to delete repo',
  defaultDoneLabel: 'DELETED',
  soundPreset: 'ui_danger',
  completionThreshold: 0.88,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 550,
    fontSizeScale: 0.33,
    letterSpacing: 0.4,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 750,
    fontSizeScale: 0.36,
    letterSpacing: 1.6,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.72);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.14;
  float thumbX = mix(startX, endX, u_progress);
  float doneT = smoothstep(0.0, 0.25, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float microGrain = (vnoise(p * 140.0) - 0.5) * 0.016;

    // Precision dark-graphite anodized chassis (#100D0F) — clean, never muddy brown!
    vec3 track = vec3(0.068, 0.058, 0.065) + vec3(0.016, 0.010, 0.012) * smoothstep(-0.9, 0.9, p.y) + microGrain;

    // Crisp high-frequency scrolling safety hazard micro-stripes ONLY along the outer 0.18 perimeter band
    float stripZone = smoothstep(0.22, 0.14, edgeDist) * smoothstep(0.02, 0.06, edgeDist);
    float stripePhase = (p.x + p.y) * 5.2 - u_progress * 8.0;
    float stripe = smoothstep(-0.08, 0.08, sin(stripePhase * PI));
    vec3 hazardCol = mix(vec3(0.42, 0.11, 0.14), vec3(0.95, 0.24, 0.26), u_progress * 0.75 + doneT * 0.25);
    track = mix(track, hazardCol, stripZone * stripe * (0.46 + 0.44 * u_progress));

    // Precision recessed inner dark channel
    float dInner = sdPill(p, halfLen - 0.04, 0.78);
    float innerMask = aaStep(dInner);
    if (innerMask > 0.001) {
      vec3 channel = vec3(0.048, 0.040, 0.045) + microGrain;

      // Progressive laser-crimson arming fill sweeping cleanly behind slider
      float fillMask = smoothstep(thumbX + 0.05, thumbX - 0.10, p.x) * step(0.015, u_progress);
      vec3 crimson = mix(vec3(0.56, 0.09, 0.13), vec3(0.84, 0.16, 0.20), smoothstep(-0.8, 0.8, p.y));
      channel = mix(channel, crimson, max(fillMask * 0.94, doneT));

      // Glowing laser leading edge right at thumbX
      float laser = exp(-abs(p.x - thumbX) * 20.0) * step(0.02, u_progress) * (1.0 - doneT);
      channel += vec3(1.0, 0.42, 0.36) * laser * 0.65;

      // Precision safety calibration tick marks along lower channel edge (amber -> red as armed)
      if (p.x > startX + 0.35 && p.x < endX - 0.25 && abs(p.y + 0.60) < 0.08) {
        float u = (p.x - startX) / max(0.01, endX - startX);
        float tickX = abs(fract(u * 20.0 + 0.5) - 0.5);
        float tick = smoothstep(0.08, 0.02, tickX);
        vec3 tickCol = p.x < thumbX
          ? vec3(1.0, 0.72, 0.68)
          : mix(vec3(0.32, 0.18, 0.20), vec3(0.95, 0.42, 0.28), smoothstep(0.6, 0.95, u));
        channel = mix(channel, tickCol, tick * 0.65 * (1.0 - doneT));
      }

      track = mix(track, channel, innerMask);
    }

    // Razor-sharp 1.5px hairline perimeter border intensifying cleanly toward 100%
    float rim = smoothstep(px * 3.0, px * 0.35, edgeDist);
    vec3 rimCol = mix(vec3(0.46, 0.18, 0.20), vec3(1.0, 0.34, 0.36), u_progress * 0.75 + doneT * 0.25);
    track = mix(track, rimCol, rim * 0.88);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.18, u_doneElapsed) * u_done;

    track = mix(track, vec3(0.96, 0.84, 0.85), lbl * lblFade * 0.92);
    track = mix(track, vec3(1.0, 0.97, 0.97), doneTxt * doneT * 0.99);

    outCol = over(outCol, vec4(track, pillMask));
  }

  // ----- Machined Crimson-Anodized Aluminum Safety Slider -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float pressScale = 1.0 - u_press * 0.035;
  vec2 tSize = vec2(0.70, 0.72) * pressScale;
  float dThumb = sdRoundBox(tp, tSize, 0.28);
  float dSh = sdRoundBox(tp - vec2(0.03, -0.08), tSize, 0.28);
  outCol = over(outCol, vec4(0.02, 0.0, 0.01, smoothstep(0.22, -0.03, dSh) * 0.65));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float brush = (brushedMetal(tp * 1.8, 0.0) - 0.5) * 0.04;
    vec3 aluRed = mix(vec3(0.72, 0.13, 0.16), vec3(0.95, 0.24, 0.26), smoothstep(-0.7, 0.7, tp.y)) + brush;
    // Razor-sharp 1px top specular chamfer on aluminum slider
    float tRim = smoothstep(px * 3.0, px * 0.35, -dThumb);
    aluRed = mix(aluRed, vec3(1.0, 0.64, 0.64), tRim * (0.28 + 0.62 * smoothstep(-0.2, 0.85, tp.y)));

    // Precision double-chevron safety slide arrow (left-center) + subtle milled tactile grip ridges
    float dC1 = min(
      sdSegment(tp - vec2(-0.08, 0.0), vec2(-0.08, 0.17), vec2(0.08, 0.0)),
      sdSegment(tp - vec2(-0.08, 0.0), vec2(-0.08, -0.17), vec2(0.08, 0.0))
    ) - 0.030;
    float dC2 = min(
      sdSegment(tp - vec2(0.11, 0.0), vec2(-0.08, 0.17), vec2(0.08, 0.0)),
      sdSegment(tp - vec2(0.11, 0.0), vec2(-0.08, -0.17), vec2(0.08, 0.0))
    ) - 0.030;
    // Crisp exclamation shield-bar on done
    float dExclTop = sdSegment(tp, vec2(0.0, 0.20), vec2(0.0, -0.02)) - 0.038;
    float dExclDot = sdCircle(tp - vec2(0.0, -0.17), 0.044);
    float icon = mix(aaStep(min(dC1, dC2)), aaStep(min(dExclTop, dExclDot)), doneT);
    aluRed = mix(aluRed, vec3(1.0, 0.96, 0.96), icon * 0.96);

    outCol = over(outCol, vec4(aluRed, tMask));
  }

  return outCol;
}
`,
  onCompleteParticles(particles, metrics) {
    const cx = metrics.centerX + metrics.pillHalfLenPx - metrics.pillRadiusPx * 0.14;
    const cy = metrics.centerY;
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
      const spd = 55 + Math.random() * 115;
      particles.spawn({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 10,
        size: 2.0 + Math.random() * 2.0,
        length: 7,
        angle: ang,
        vAngle: 0,
        color: i % 2 === 0 ? '#fb7185' : '#fca5a5',
        alpha: 0.92,
        maxLife: 0.42 + Math.random() * 0.2,
        gravity: 65,
        drag: 0.90,
        shape: 'spark',
      });
    }
  },
};
