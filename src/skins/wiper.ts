import type { SwipeSkin } from '../core/types';

export const wiperSkin: SwipeSkin = {
  id: 'wiper',
  name: 'Rainy Windshield Wiper',
  zhName: '雨夜车窗雨刮器',
  category: 'Clear',
  tagline: 'Misty rain-beaded twilight glass swept crystal-clear by a sleek rubber wiper blade',
  defaultLabel: 'Wipe to clear',
  defaultDoneLabel: 'CLEARED',
  soundPreset: 'wiper',
  completionThreshold: 0.86,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.34,
    offsetX: 0.03,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.40,
    letterSpacing: 3.0,
    uppercase: true,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging) return;
    const delta = state.progress - prev.progress;
    if (delta < 0.005) return;
    const r = metrics.pillRadiusPx;
    const startX = metrics.centerX - (metrics.halfLen - 0.1) * r;
    const endX = metrics.centerX + (metrics.halfLen + 0.25) * r;
    const bladeX = startX + state.progress * (endX - startX);
    const cy = metrics.centerY;

    for (let i = 0; i < 2; i++) {
      particles.spawn({
        x: bladeX + 4,
        y: cy + (Math.random() - 0.5) * r * 1.4,
        vx: 45 + Math.random() * 85,
        vy: -25 + (Math.random() - 0.5) * 65,
        size: 2.2 + Math.random() * 2.6,
        length: 4.5 + Math.random() * 5.0,
        angle: 0,
        vAngle: 0,
        color: 'rgba(175, 222, 255, 0.78)',
        alpha: 0.88,
        maxLife: 0.48 + Math.random() * 0.32,
        gravity: 240,
        drag: 2.5,
        shape: 'droplet',
      });
    }
  },
  fragmentShader: /* glsl */ `
float rainBeads(vec2 p) {
  float d = 0.0;
  for (int layer = 0; layer < 2; layer++) {
    float scale = (layer == 0) ? 2.6 : 4.4;
    vec2 g = p * scale + vec2(float(layer) * 3.7, float(layer) * 1.9);
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    // Sparse organic rain droplets (not overly dense)
    float keep = step(0.42, hash21(id + 29.7));
    vec2 jitter = vec2(hash21(id) - 0.5, hash21(id + 19.3) - 0.5) * 0.52;
    float r = 0.13 + hash21(id + 7.1) * 0.14;
    float dist = length((f - jitter) * vec2(1.0, 0.78));
    d = max(d, smoothstep(r, r * 0.22, dist) * keep);
  }
  return d;
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.66);

  float startX = -halfLen + 0.08;
  float endX = halfLen + 0.35;
  float wipeProgress = max(u_progress, u_maxProgress);
  float bladeX = mix(startX, endX, u_progress);
  float wipedFront = mix(startX - 0.1, endX + 0.5, wipeProgress);
  float parkOff = smoothstep(0.10, 0.52, u_doneElapsed) * u_done;
  float drawBladeX = bladeX + parkOff * 1.25;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Crystal-Clear Deep Twilight Night Glass (Swept Area) -----
    vec3 clearGlass = mix(vec3(0.05, 0.09, 0.15), vec3(0.09, 0.17, 0.26), 0.5 + 0.5 * p.y);
    // Distant subtle city bokeh warmth through clear rainy windshield
    float bokeh1 = exp(-length(p - vec2(-1.6, 0.25)) * 1.4) * 0.18;
    float bokeh2 = exp(-length(p - vec2(1.9, -0.15)) * 1.5) * 0.14;
    clearGlass += vec3(0.95, 0.65, 0.32) * bokeh1 + vec3(0.32, 0.78, 1.0) * bokeh2;

    // Crisp glass edge bezel
    clearGlass += vec3(0.30, 0.45, 0.62) * smoothstep(0.11, 0.01, edgeDist) * (0.5 + 0.5 * p.y) * 0.55;

    // Illuminated crisp "CLEARED" readout visible through wiped glass!
    float doneTxt = sampleDone(p);
    float doneVis = smoothstep(0.10, 0.45, wipeProgress);
    clearGlass = mix(clearGlass, vec3(0.86, 0.96, 1.0), doneTxt * doneVis * 0.96);

    // ----- 2. Misty Fogged & Rain-Beaded Glass (Un-wiped Right Area) -----
    float mist = 0.52 + 0.18 * fbm(p * 3.4 + 1.2);
    vec3 fogGlass = mix(clearGlass, vec3(0.68, 0.78, 0.87), mist);

    // 3D glistening rain droplets with subtle specular top highlights
    float beads = rainBeads(p);
    float beadsUp = rainBeads(p - vec2(0.0, 0.04));
    float beadSpec = max(0.0, beads - beadsUp);
    fogGlass = mix(fogGlass, fogGlass * 0.84 + vec3(0.10, 0.16, 0.22), beads * 0.45);
    fogGlass += vec3(0.92, 0.97, 1.0) * beadSpec * 0.55;

    // Crisp condensation-written prompt label on misty side
    float lbl = sampleLabel(p);
    fogGlass = mix(fogGlass, vec3(0.08, 0.14, 0.22), lbl * 0.90);

    // Sharp clean squeegee frontier (with slight slant matching wiper blade angle)
    float slantX = p.x - p.y * 0.10;
    float wetMask = aaStep(wipedFront - slantX);
    vec3 surfaceCol = mix(clearGlass, fogGlass, wetMask);

    // Thin glistening wet water ridge pushed right ahead of the moving rubber blade!
    float waterBeadLine = exp(-pow((slantX - (bladeX + 0.08)) * 18.0, 2.0)) * (1.0 - parkOff) * 0.48;
    surfaceCol += vec3(0.75, 0.92, 1.0) * waterBeadLine;

    outCol = over(outCol, vec4(surfaceCol, pillMask));
  }

  // ----- 3. Sleek Matte-Black Aero Rubber Windshield Wiper Blade -----
  float bladeVis = 1.0 - smoothstep(0.22, 0.75, parkOff);
  if (bladeVis > 0.001) {
    vec2 bp = rot2(-0.10) * (p - vec2(drawBladeX, 0.0));
    float dBlade = sdRoundBox(bp, vec2(0.12, 0.90), 0.06);
    float dClip  = sdRoundBox(bp - vec2(-0.08, 0.0), vec2(0.15, 0.24), 0.06);
    float dWiper = min(dBlade, dClip);

    float dSh = sdRoundBox(rot2(-0.10) * (p - vec2(drawBladeX + 0.05, -0.08)), vec2(0.13, 0.90), 0.06);
    outCol = over(outCol, vec4(0.02, 0.04, 0.07, smoothstep(0.18, -0.03, dSh) * 0.45 * bladeVis));

    float wMask = aaStep(dWiper) * bladeVis;
    if (wMask > 0.001) {
      float spec = exp(-pow((bp.x + 0.03) * 18.0, 2.0)) * 0.28;
      vec3 rubber = vec3(0.14, 0.16, 0.19) * (0.85 + 0.20 * smoothstep(-0.8, 0.8, bp.y)) + vec3(spec);
      // Thin cyan-tinted wet rubber squeegee lip on right edge
      float lip = smoothstep(0.04, 0.11, bp.x);
      rubber = mix(rubber, vec3(0.42, 0.56, 0.68), lip * 0.55);
      outCol = over(outCol, vec4(rubber, wMask));
    }
  }

  return outCol;
}
`,
};
