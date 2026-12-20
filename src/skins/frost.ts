import type { SwipeSkin } from '../core/types';

export const frostSkin: SwipeSkin = {
  id: 'frost',
  name: 'Ice Scraper Defrost',
  zhName: '冬日冰窗刮霜',
  category: 'Defrost',
  tagline: 'Crystalline dendritic window frost shattered by a winter scraper into warm cabin glow',
  defaultLabel: 'Scrape to defrost',
  defaultDoneLabel: 'DEFROSTED',
  soundPreset: 'frost',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.33,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.39,
    letterSpacing: 2.8,
    uppercase: true,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging) return;
    const delta = state.progress - prev.progress;
    if (delta < 0.005) return;
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (-metrics.halfLen + 0.14 + state.progress * (metrics.halfLen * 2 + 0.1)) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 3; i++) {
      particles.spawn({
        x: x + (Math.random() - 0.5) * 8,
        y: cy + (Math.random() - 0.5) * r * 1.25,
        vx: 35 + Math.random() * 95,
        vy: -25 + (Math.random() - 0.5) * 75,
        size: 2.2 + Math.random() * 2.6,
        length: 3.5 + Math.random() * 5.0,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 18,
        color: '#E4F7FF',
        shadowColor: 'rgba(18, 44, 68, 0.2)',
        alpha: 0.92,
        maxLife: 0.6 + Math.random() * 0.45,
        gravity: 220,
        drag: 2.6,
        shape: 'flake',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.62);

  float startX = -halfLen + 0.12;
  float endX = halfLen + 0.25;
  float clearProg = max(u_progress, u_maxProgress);
  float scraperX = mix(startX, endX, u_progress);
  float clearFront = mix(startX - 0.1, endX + 0.5, clearProg);
  float parkOff = smoothstep(0.08, 0.50, u_doneElapsed) * u_done;
  float drawX = scraperX + parkOff * 1.3;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- Cozy Glowing Amber Cabin Window Underneath -----
    vec3 warmBg = mix(vec3(0.24, 0.12, 0.07), vec3(0.58, 0.31, 0.12), 0.5 + 0.5 * p.y);
    float hearth = exp(-length((p - vec2(0.0, -0.15)) * vec2(0.25, 0.85)) * 1.3);
    warmBg += vec3(0.85, 0.52, 0.18) * hearth * 0.55;
    warmBg *= mix(0.75, 1.0, smoothstep(0.0, 0.13, edgeDist));

    float doneTxt = sampleDone(p);
    warmBg = mix(warmBg, vec3(1.0, 0.93, 0.72), doneTxt * smoothstep(0.15, 0.45, clearProg) * 0.96);

    // ----- Crystalline Dendritic Ice Frost Coating (Right of clearFront) -----
    float crystal1 = abs(fbm(p * 5.2 + 1.3) - 0.5) * 2.0;
    float crystal2 = abs(fbm(rot2(0.6) * p * 12.0) - 0.5) * 2.0;
    float sparkle = pow(vnoise(p * 65.0), 6.0) * 0.9;
    vec3 iceCol = mix(vec3(0.76, 0.90, 0.98), vec3(0.95, 0.99, 1.0), 0.45 + 0.35 * (1.0 - crystal1) + 0.2 * (1.0 - crystal2));
    iceCol += vec3(0.45, 0.75, 1.0) * sparkle;

    float lbl = sampleLabel(p);
    iceCol = mix(iceCol, vec3(0.12, 0.26, 0.42), lbl * 0.88);

    // Jagged shattered crystalline edge!
    float shard = (fbm(vec2(p.x * 4.5, p.y * 11.0)) - 0.5) * 0.40;
    float frostMask = smoothstep(clearFront - 0.08 + shard, clearFront + 0.05 + shard, p.x);
    frostMask *= (1.0 - smoothstep(0.05, 0.28, u_doneElapsed) * u_done);

    // Bright icy fractured rim right at the scrape line
    float fractureRim = smoothstep(0.08, 0.0, abs((p.x - clearFront) - shard)) * (1.0 - u_done);
    vec3 surface = mix(warmBg, iceCol, frostMask) + vec3(0.8, 0.95, 1.0) * fractureRim * 0.45;

    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- High-Vis Orange & Steel Winter Ice Scraper -----
  float sVis = 1.0 - smoothstep(0.22, 0.72, parkOff);
  if (sVis > 0.001) {
    vec2 sp = p - vec2(drawX, 0.0);
    float dGrip  = sdRoundBox(sp - vec2(-0.18, 0.0), vec2(0.26, 0.70), 0.11);
    float dBlade = sdRoundBox(sp - vec2(0.10, 0.0), vec2(0.12, 0.82), 0.04);
    float dAll = min(dGrip, dBlade);

    float dSh = sdRoundBox(sp - vec2(-0.02, -0.09), vec2(0.32, 0.78), 0.11);
    outCol = over(outCol, vec4(0.04, 0.10, 0.18, smoothstep(0.20, -0.03, dSh) * 0.38 * sVis));

    float bladeMask = aaStep(dBlade) * sVis;
    if (bladeMask > 0.001) {
      vec3 steel = vec3(0.84, 0.90, 0.95) * (0.76 + 0.26 * smoothstep(-0.7, 0.7, sp.y));
      outCol = over(outCol, vec4(steel, bladeMask));
    }
    float gripMask = aaStep(dGrip) * sVis;
    if (gripMask > 0.001) {
      float bevel = smoothstep(0.0, 0.09, -dGrip);
      vec3 orange = vec3(0.95, 0.38, 0.10) * (0.76 + 0.26 * smoothstep(-0.6, 0.6, sp.y)) * mix(0.68, 1.0, bevel);
      outCol = over(outCol, vec4(orange, gripMask));
    }
  }

  return outCol;
}
`,
};
