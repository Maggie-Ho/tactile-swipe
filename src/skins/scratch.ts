import type { SwipeSkin } from '../core/types';

export const scratchSkin: SwipeSkin = {
  id: 'scratch',
  name: 'Foil Scratch-Off',
  zhName: '全息银漆刮刮乐',
  category: 'Reveal',
  tagline: 'Holographic silver latex foil, titanium scraper pick, foil flakes & gold ticket reveal',
  defaultLabel: 'Scratch to reveal',
  defaultDoneLabel: 'SECRET-8848',
  soundPreset: 'scratch',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.03,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.42,
    letterSpacing: 2.2,
    uppercase: true,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging) return;
    const delta = Math.abs(state.progress - prev.progress);
    if (delta < 0.004) return;

    const r = metrics.pillRadiusPx;
    const startX = metrics.centerX - (metrics.halfLen - 0.16) * r;
    const endX = metrics.centerX + (metrics.halfLen + 0.18) * r;
    const tipX = startX + state.progress * (endX - startX);
    const cy = metrics.centerY;

    // Shimmering metallic silver foil flakes curling off the scraper blade
    const count = Math.min(3, Math.max(1, Math.round(delta * 90)));
    for (let i = 0; i < count; i++) {
      const dir = state.velocity >= 0 ? -1 : 1;
      particles.spawn({
        x: tipX + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * r * 1.1,
        vx: dir * (22 + Math.random() * 58) + (Math.random() - 0.5) * 28,
        vy: -18 - Math.random() * 44,
        size: 2.0 + Math.random() * 2.4,
        length: 3.4 + Math.random() * 4.6,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 18,
        color: '#D5DAE0',
        shadowColor: 'rgba(30, 32, 38, 0.22)',
        alpha: 0.94,
        maxLife: 1.5 + Math.random() * 0.9,
        gravity: 210,
        drag: 3.6,
        shape: 'flake',
        floorY: cy + (Math.random() - 0.15) * r * 0.72,
      });
    }
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const cy = metrics.centerY;
    for (let i = 0; i < 12; i++) {
      const px = metrics.centerX + (Math.random() - 0.5) * metrics.pillHalfLenPx * 1.6;
      particles.spawn({
        x: px,
        y: cy + (Math.random() - 0.5) * r * 0.9,
        vx: (Math.random() - 0.5) * 45,
        vy: -25 - Math.random() * 40,
        size: 4.5 + Math.random() * 4.5,
        length: 6,
        angle: Math.random() * Math.PI,
        vAngle: (Math.random() - 0.5) * 5,
        color: i % 2 === 0 ? '#FFE78A' : '#FFFFFF',
        alpha: 0.92,
        maxLife: 0.52 + Math.random() * 0.25,
        gravity: 35,
        drag: 4.5,
        shape: 'glint',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);

  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.1, 0.65);

  float startX = -halfLen + 0.14;
  float endX = halfLen + 0.18;
  float scraperX = mix(startX, endX, u_progress);
  float flyOff = smoothstep(0.08, 0.55, u_doneElapsed) * u_done;
  float drawScraperX = scraperX + flyOff * 1.45;

  if (pillMask > 0.001) {
    // ----- 1. Cream Cardstock Outer Ticket Border -----
    float dFoilZone = sdPill(p, halfLen, 0.82);
    float zoneMask = aaStep(dFoilZone);
    float grain = paperGrain(p);
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    vec3 cardCol = vec3(0.965, 0.952, 0.920) + grain * 0.025;
    cardCol *= (0.93 + 0.07 * p.y) * mix(0.86, 1.0, smoothstep(0.0, 0.12, edgeDist));

    // ----- 2. Revealed Warm Champagne-Gold Prize Ticket Underneath -----
    float goldWave = sin(p.x * 7.5 + sin(p.y * 5.0) * 0.9) * 0.5 + 0.5;
    float sheen = exp(-pow((p.x - (-halfLen + u_doneElapsed * 6.8)) * 1.15, 2.0)) * 0.36 * u_done;
    vec3 goldTicket = mix(vec3(0.93, 0.80, 0.44), vec3(0.99, 0.91, 0.65), 0.45 + 0.35 * goldWave + 0.20 * p.y);
    goldTicket += vec3(0.28, 0.24, 0.14) * sheen;
    // Subtle recessed inner border inside scratch window
    float innerAO = smoothstep(0.0, 0.14, -dFoilZone);
    goldTicket *= mix(0.80, 1.0, innerAO);

    // Crisp espresso-ink revealed code/prize text
    float doneTxt = sampleDone(p);
    goldTicket = mix(goldTicket, vec3(0.24, 0.16, 0.06), doneTxt * 0.94);

    // ----- 3. Holographic Brushed Silver Latex Scratch-Off Foil -----
    float foilNoise = (vnoise(p * 95.0) - 0.5) * 0.09;
    float wavePattern = sin((p.x * 16.0 - p.y * 10.0) + sin(p.y * 12.0) * 0.5) * 0.5 + 0.5;
    // Subtle pastel prismatic holo sheen shifting with drag progress
    float holoPhase = p.x * 0.75 + p.y * 0.9 + u_progress * 2.2;
    vec3 holoTint = 0.5 + 0.5 * cos(holoPhase + vec3(0.0, 2.1, 4.2));
    vec3 silverBase = mix(vec3(0.70, 0.72, 0.75), vec3(0.83, 0.85, 0.88), wavePattern * 0.55 + 0.45 * (0.5 + 0.5 * p.y));
    vec3 foilCol = mix(silverBase, silverBase * (0.88 + 0.24 * holoTint), 0.38) + foilNoise;

    // Prompt text printed on silver foil
    float lbl = sampleLabel(p);
    foilCol = mix(foilCol, vec3(0.25, 0.27, 0.31), lbl * 0.86);

    // Organic jagged hand-scratched boundary driven by maxProgress
    float maxX = mix(startX - 0.25, endX + 0.75, max(u_progress, u_maxProgress));
    float jag = (fbm(vec2(p.x * 4.2, p.y * 10.5)) - 0.5) * 0.48
              + (vnoise(p * 26.0) - 0.5) * 0.12;
    float scratched = smoothstep(maxX + 0.04 + jag, maxX - 0.08 + jag, p.x);
    // Once done, cleanly clear all remaining foil bits
    scratched = max(scratched, smoothstep(0.05, 0.32, u_doneElapsed) * u_done);

    // Thin dark latex edge shadow where foil meets revealed gold
    float foilEdgeShadow = smoothstep(0.09, 0.0, abs((p.x - maxX) - jag)) * (1.0 - scratched) * (1.0 - u_done);
    goldTicket *= (1.0 - foilEdgeShadow * 0.35);

    vec3 innerSurface = mix(foilCol, goldTicket, scratched);
    vec3 surfaceCol = mix(cardCol, innerSurface, zoneMask);

    outCol = over(outCol, vec4(surfaceCol, pillMask));
  }

  // ----- 4. 3D Brushed-Titanium Angled Scraper Pick (No Coin Metaphor) -----
  float scraperVis = 1.0 - smoothstep(0.25, 0.75, flyOff);
  if (scraperVis > 0.001) {
    float tilt = 0.20 - clamp(u_velocity, -2.5, 2.5) * 0.04 + u_press * 0.06;
    vec2 sp = rot2(-tilt) * (p - vec2(drawScraperX, 0.02));

    // Ergonomic tapered titanium scraper pick silhouette (flat beveled tip on right, rounded grip on left)
    float taper = clamp(1.0 - sp.x * 0.34, 0.62, 1.15);
    float dPick = sdRoundBox(vec2(sp.x + 0.10, sp.y / taper), vec2(0.46, 0.54), 0.16);

    // Soft cast drop shadow
    vec2 spSh = rot2(-tilt) * (p - vec2(drawScraperX + 0.06, -0.10));
    float dPickSh = sdRoundBox(vec2(spSh.x + 0.10, spSh.y / clamp(1.0 - spSh.x * 0.34, 0.62, 1.15)), vec2(0.46, 0.54), 0.16);
    float pickShA = smoothstep(0.22, -0.04, dPickSh) * 0.38 * scraperVis;
    outCol = over(outCol, vec4(0.08, 0.09, 0.11, pickShA));

    float pickMask = aaStep(dPick) * scraperVis;
    if (pickMask > 0.001) {
      float bevel = smoothstep(0.0, 0.11, -dPick);
      float brush = brushedMetal(sp * 2.4, 0.25);
      float light = 0.66 + 0.32 * smoothstep(-0.5, 0.5, sp.y) + (brush - 0.5) * 0.14 + u_hover * 0.05;
      // Bright polished chamfer along the right scraping blade edge!
      float bladeEdge = smoothstep(0.22, 0.38, sp.x) * 0.26;
      vec3 tiCol = vec3(0.76, 0.79, 0.83) * light * mix(0.68, 1.0, bevel) + vec3(bladeEdge);

      // 3 recessed tactile finger-grip grooves on the pick body
      float grooves = 0.0;
      for (int g = -1; g <= 1; g++) {
        float gx = -0.18 + float(g) * 0.11;
        grooves = max(grooves, aaStep(sdRoundBox(sp - vec2(gx, 0.0), vec2(0.022, 0.26), 0.014)));
      }
      tiCol = mix(tiCol, tiCol * 0.58, grooves * 0.72);

      outCol = over(outCol, vec4(tiCol, pickMask));
    }
  }

  return outCol;
}
`,
};
