import type { SwipeSkin } from '../core/types';

/**
 * Draws a crisp 512x512 chevron/pull emblem for the vermilion tear tab.
 */
function renderTearTabHeightmap(ctx: CanvasRenderingContext2D, size: number): void {
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  // Double crisp chevron arrows pointing right (>>)
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = size * 0.08;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const ox of [-0.12, 0.12]) {
    const cx = size * (0.5 + ox);
    const cy = size * 0.5;
    const s = size * 0.17;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.55, cy - s);
    ctx.lineTo(cx + s * 0.55, cy);
    ctx.lineTo(cx - s * 0.55, cy + s);
    ctx.stroke();
  }
}

export const tearSkin: SwipeSkin = {
  id: 'tear',
  name: 'Perforated Tear Strip',
  zhName: '快递撕拉条',
  category: 'Unlock',
  tagline: 'Serrated kraft paper rip, curling vermilion pull-tab & hidden security ticket',
  defaultLabel: 'Pull to unlock',
  defaultDoneLabel: 'UNLOCKED',
  soundPreset: 'tear',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.34,
    offsetX: 0.03,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.44,
    letterSpacing: 3.0,
    uppercase: true,
  },
  renderEmblemHeightmap: renderTearTabHeightmap,
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging) return;
    const delta = state.progress - prev.progress;
    if (delta < 0.005) return;

    const r = metrics.pillRadiusPx;
    const startX = metrics.centerX - (metrics.halfLen - 0.15) * r;
    const endX = metrics.centerX + (metrics.halfLen + 0.7) * r;
    const ripX = startX + state.progress * (endX - startX);
    const cy = metrics.centerY;

    // Tiny kraft paper fibers fluttering off both top & bottom serrated tear lines
    const count = Math.min(3, Math.max(1, Math.round(delta * 75)));
    for (let i = 0; i < count; i++) {
      const topOrBot = Math.random() < 0.5 ? -1 : 1;
      particles.spawn({
        x: ripX + (Math.random() - 0.5) * 8,
        y: cy + topOrBot * r * 0.66 + (Math.random() - 0.5) * 6,
        vx: -12 + (Math.random() - 0.5) * 44,
        vy: topOrBot * (22 + Math.random() * 48) - 10,
        size: 2.0 + Math.random() * 2.4,
        length: 4.5 + Math.random() * 5.2,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 14,
        color: Math.random() < 0.72 ? '#EDE3D0' : '#D9503B',
        shadowColor: 'rgba(30, 26, 20, 0.2)',
        alpha: 0.94,
        maxLife: 1.0 + Math.random() * 0.7,
        gravity: 165,
        drag: 4.2,
        shape: 'shred',
      });
    }
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const endX = metrics.centerX + metrics.halfLen * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 12; i++) {
      particles.spawn({
        x: endX + (Math.random() - 0.5) * 18,
        y: cy + (Math.random() - 0.5) * r * 1.1,
        vx: 35 + Math.random() * 110,
        vy: (Math.random() - 0.5) * 95 - 15,
        size: 2.2 + Math.random() * 2.6,
        length: 5.0 + Math.random() * 6.5,
        angle: Math.random() * Math.PI,
        vAngle: (Math.random() - 0.5) * 16,
        color: i % 3 === 0 ? '#D94330' : '#EFE5D3',
        shadowColor: 'rgba(20, 18, 14, 0.2)',
        alpha: 0.95,
        maxLife: 0.9 + Math.random() * 0.6,
        gravity: 180,
        drag: 3.4,
        shape: 'shred',
      });
    }
  },
  fragmentShader: /* glsl */ `
float serratedEdge(float x) {
  // Crisp triangular postage/express perforation teeth
  float tri = abs(fract(x * 4.2) - 0.5) * 2.0;
  return 0.68 + (tri - 0.5) * 0.095;
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);

  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.68);

  // Rip frontier moves from left cap across the entire strip
  float ripProgress = max(u_progress, u_maxProgress);
  float flyAway = smoothstep(0.0, 0.45, u_doneElapsed) * u_done;
  float ripX = mix(-halfLen - 0.05, halfLen + 1.05, ripProgress) + flyAway * 1.6;

  float tearY = serratedEdge(p.x);
  bool inStripBand = abs(p.y) < tearY;

  if (pillMask > 0.001) {
    float grain = paperGrain(p);
    // Occasional tiny kraft pulp flecks
    float fleck = smoothstep(0.92, 0.98, vnoise(p * 42.0 + 7.1));

    // ----- 1. Revealed Deep-Emerald Security Ticket Underneath -----
    vec3 emeraldBase = vec3(0.065, 0.285, 0.225);
    // Subtle guilloche diagonal security wave lines
    float wave = sin((p.x * 14.0 + p.y * 8.0) + sin(p.y * 12.0) * 0.6) * 0.5 + 0.5;
    vec3 innerCol = emeraldBase * (0.90 + 0.12 * wave) + vec3(0.015, 0.04, 0.03) * grain;

    // Inner depth shadow cast by the torn top/bottom kraft walls onto the emerald recessed bed
    float recessShadowY = smoothstep(0.0, 0.22, tearY - abs(p.y));
    float recessShadowX = smoothstep(0.0, 0.35, ripX - p.x);
    innerCol *= mix(0.55, 1.0, recessShadowY) * mix(0.68, 1.0, recessShadowX);

    // Crisp warm-gold revealed "UNLOCKED" ticket text
    float doneTxt = sampleDone(p);
    float shimmer = exp(-pow((p.x - (-halfLen + u_doneElapsed * 7.0)) * 1.2, 2.0)) * 0.3 * u_done;
    vec3 goldMint = vec3(0.96, 0.87, 0.60) + vec3(shimmer);
    innerCol = mix(innerCol, goldMint, doneTxt * 0.96);

    // ----- 2. Outer Matte Kraft Cardboard Frame & Un-torn Strip -----
    vec3 kraftCol = vec3(0.915, 0.862, 0.772) + grain * 0.04 - vec3(0.18, 0.14, 0.10) * fleck * 0.45;
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    kraftCol *= (0.92 + 0.09 * p.y) * mix(0.84, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Perforated score dashes along top & bottom tear lines on the un-torn section
    float perfDash = step(0.38, fract(p.x * 4.2));
    float perfLine = smoothstep(0.032, 0.008, abs(abs(p.y) - 0.68)) * perfDash;
    kraftCol = mix(kraftCol, vec3(0.62, 0.55, 0.45), perfLine * 0.55);

    // Prompt text printed in charcoal ink on the un-torn center kraft strip
    float lbl = sampleLabel(p);
    kraftCol = mix(kraftCol, vec3(0.22, 0.19, 0.16), lbl * 0.88);

    // Decide whether pixel is torn open (reveals emerald inner ticket) or still covered by kraft
    float tornXMask = aaStep(p.x - ripX);
    float stripMask = aaStep(abs(p.y) - tearY);
    float openMask = tornXMask * stripMask;

    // Bright torn raw-paper white pulp edge right along the serrated cut border!
    float cutEdge = smoothstep(0.065, 0.0, abs(abs(p.y) - tearY)) * tornXMask * (1.0 - openMask);
    kraftCol = mix(kraftCol, vec3(0.98, 0.96, 0.91), cutEdge * 0.82);

    vec3 surfaceCol = mix(kraftCol, innerCol, openMask);

    // ----- 3. Cast Shadow of Curled Peeling Ribbon onto Un-torn Strip -----
    float curlVis = 1.0 - smoothstep(0.15, 0.55, flyAway);
    if (curlVis > 0.001) {
      float curlLen = 0.72 + ripProgress * 0.25;
      vec2 shP = p - vec2(ripX + curlLen * 0.52, -0.09);
      float dCurlSh = sdRoundBox(shP, vec2(curlLen * 0.55, 0.66), 0.12);
      float curlShA = smoothstep(0.28, -0.06, dCurlSh) * 0.36 * curlVis;
      surfaceCol *= (1.0 - curlShA);
    }

    outCol = over(outCol, vec4(surfaceCol, pillMask));
  }

  // ----- 4. 3D Curling Vermilion Pull-Tab & Folded Strip Ribbon -----
  float tabVis = 1.0 - smoothstep(0.2, 0.75, flyAway);
  if (tabVis > 0.001) {
    // Ribbon folds back over itself to the right of ripX
    float curlLen = mix(0.92, 1.18, ripProgress);
    float flutter = sin(u_time * 8.0 + p.y * 4.0) * abs(u_velocity) * 0.015;
    vec2 rp = p - vec2(ripX + curlLen * 0.45, flutter + u_pointerY * 0.04);

    // Slight skew/curl perspective
    float dTab = sdRoundBox(rp, vec2(curlLen * 0.48, 0.67), 0.16);
    float tabMask = aaStep(dTab) * tabVis;

    if (tabMask > 0.001) {
      // Normalized x across the curled tab (0 at the rip crease on left, 1 at the pull-tip on right)
      float tx = clamp((rp.x + curlLen * 0.48) / max(0.01, curlLen * 0.96), 0.0, 1.0);

      // Cylindrical paper curl lighting: bright crest at tx ≈ 0.28, soft shade in crease & tip
      float curlHighlight = exp(-pow((tx - 0.26) * 3.8, 2.0)) * 0.26;
      float creaseDark = smoothstep(0.0, 0.18, tx);

      vec3 vermilion = vec3(0.84, 0.24, 0.18);
      vec3 paperBack = vec3(0.95, 0.91, 0.84);
      // Left curled fold shows warm cream paper underside transitioning into bold vermilion pull-tab!
      float redZone = smoothstep(0.20, 0.34, tx);
      vec3 tabCol = mix(paperBack, vermilion, redZone);

      float grainT = paperGrain(rp * 1.2);
      tabCol = tabCol * (0.84 + 0.18 * creaseDark + u_hover * 0.04) + vec3(curlHighlight) + grainT * 0.025;

      // Crisp white embossed double-chevron (>>) on the red pull grip
      vec2 eUV = vec2((rp.x - curlLen * 0.10) / 0.72 + 0.5, 0.5 - rp.y / 0.72);
      float chev = sampleEmblem(eUV);
      tabCol = mix(tabCol, vec3(0.99, 0.96, 0.92), chev * redZone * 0.92);

      // Clean white vertical crease rim right at ripX
      float foldRim = smoothstep(0.07, 0.0, tx);
      tabCol = mix(tabCol, vec3(0.98, 0.95, 0.90), foldRim * 0.45);

      outCol = over(outCol, vec4(tabCol, tabMask));
    }
  }

  return outCol;
}
`,
};
