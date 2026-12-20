import type { SwipeSkin } from '../core/types';

export const pulltabSkin: SwipeSkin = {
  id: 'pulltab',
  name: 'Soda Can Pull-Tab',
  zhName: '冰镇易拉罐拉环',
  category: 'Refresh',
  tagline: 'Chilled brushed aluminum lid, condensation beads, pop-top ring-pull & fizzy soda bubbles',
  defaultLabel: 'Pop to open',
  defaultDoneLabel: 'FIZZY · OPEN',
  soundPreset: 'pulltab',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.37,
    letterSpacing: 2.2,
    uppercase: true,
    offsetX: -0.04,
  },
  emitParticles(particles, state, prev, metrics) {
    const r = metrics.pillRadiusPx;
    const cy = metrics.centerY;
    if (state.dragging && state.progress > 0.35 && Math.abs(state.progress - prev.progress) > 0.008) {
      const x = metrics.centerX - metrics.pillHalfLenPx * (0.6 - state.progress * 0.8);
      particles.spawn({
        x,
        y: cy + (Math.random() - 0.5) * r * 0.8,
        vx: (Math.random() - 0.5) * 35,
        vy: -35 - Math.random() * 50,
        size: 3.5 + Math.random() * 4.5,
        length: 4,
        angle: 0,
        vAngle: 0,
        color: 'rgba(185, 240, 255, 0.9)',
        alpha: 0.9,
        maxLife: 0.65 + Math.random() * 0.4,
        gravity: -40,
        drag: 1.8,
        shape: 'bubble',
      });
    } else if (state.done && Math.random() < 0.22) {
      // Gentle ongoing effervescent soda fizz bubbles
      particles.spawn({
        x: metrics.centerX + (Math.random() - 0.5) * metrics.pillHalfLenPx * 1.4,
        y: cy + (Math.random() - 0.5) * r * 0.7,
        vx: (Math.random() - 0.5) * 18,
        vy: -28 - Math.random() * 42,
        size: 3.0 + Math.random() * 4.5,
        length: 4,
        angle: 0,
        vAngle: 0,
        color: 'rgba(200, 245, 255, 0.85)',
        alpha: 0.82,
        maxLife: 0.7 + Math.random() * 0.5,
        gravity: -32,
        drag: 1.5,
        shape: 'bubble',
      });
    }
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const cy = metrics.centerY;
    for (let i = 0; i < 18; i++) {
      particles.spawn({
        x: metrics.centerX + (Math.random() - 0.5) * metrics.pillHalfLenPx * 1.5,
        y: cy + (Math.random() - 0.5) * r * 0.8,
        vx: (Math.random() - 0.5) * 90,
        vy: -45 - Math.random() * 95,
        size: 3.5 + Math.random() * 6.0,
        length: 5,
        angle: 0,
        vAngle: 0,
        color: 'rgba(215, 248, 255, 0.95)',
        alpha: 0.95,
        maxLife: 0.75 + Math.random() * 0.55,
        gravity: -48,
        drag: 1.9,
        shape: 'bubble',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.09, 0.62);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float tabX = mix(startX, endX, u_progress);
  float openFrac = smoothstep(0.18, 0.95, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Chilled brushed silver aluminum soda can lid
    float brush = brushedMetal(p * 1.6, 0.0);
    float rimBead = smoothstep(0.22, 0.08, edgeDist) * smoothstep(0.0, 0.09, edgeDist);
    vec3 alu = vec3(0.79, 0.82, 0.85) * (0.86 + 0.16 * p.y + (brush - 0.5) * 0.09 + rimBead * 0.16);
    alu *= mix(0.70, 1.0, smoothstep(0.0, 0.12, edgeDist));

    // Tiny chilled condensation beads across aluminum lid
    vec2 cg = p * 6.2;
    vec2 cid = floor(cg);
    vec2 cf = fract(cg) - 0.5;
    vec2 cj = vec2(hash21(cid) - 0.5, hash21(cid + 11.4) - 0.5) * 0.5;
    float bead = smoothstep(0.16, 0.05, length(cf - cj)) * step(0.45, hash21(cid + 5.2));
    alu += vec3(0.16, 0.22, 0.26) * bead * 0.55;

    // Scored aluminum opening mouth expanding behind the pull tab!
    float mouthLeft = -halfLen + 0.10;
    float mouthRight = mix(mouthLeft + 0.15, halfLen - 0.22, openFrac);
    float mouthCX = (mouthLeft + mouthRight) * 0.5;
    float mouthHW = max(0.05, (mouthRight - mouthLeft) * 0.5);
    float dMouth = sdPill(p - vec2(mouthCX, 0.0), mouthHW, 0.62);
    float mouthMask = aaStep(dMouth) * step(0.08, u_progress);

    // Crisp recessed aluminum score groove around mouth
    float scoreGroove = smoothstep(0.05, 0.0, abs(dMouth)) * step(0.08, u_progress);
    alu = mix(alu, vec3(0.42, 0.46, 0.50), scoreGroove * 0.65);

    // Prompt text stamped onto chilled aluminum lid
    float lbl = sampleLabel(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.25, u_doneElapsed) * u_done;
    alu = mix(alu, vec3(0.22, 0.27, 0.33), lbl * lblFade * 0.85);

    if (mouthMask > 0.001) {
      // Refreshing deep cobalt-cyan fizzy soda interior with rising animated micro-bubbles!
      float fizz = vnoise(vec2(p.x * 16.0, p.y * 16.0 - u_time * 4.5)) * 0.5
                 + vnoise(vec2(p.x * 34.0, p.y * 34.0 - u_time * 7.5)) * 0.5;
      vec3 soda = mix(vec3(0.04, 0.34, 0.56), vec3(0.10, 0.68, 0.86), 0.35 + 0.45 * fizz + 0.2 * p.y);
      // Deep inner rim shadow from folded aluminum lip
      soda *= mix(0.55, 1.0, smoothstep(0.0, 0.20, -dMouth));

      // Crisp frosty white "FIZZY · OPEN" readout floating inside the open can mouth
      float doneTxt = sampleDone(p);
      soda = mix(soda, vec3(0.95, 0.99, 1.0), doneTxt * smoothstep(0.35, 0.85, openFrac) * 0.96);

      alu = mix(alu, soda, mouthMask);
    }

    outCol = over(outCol, vec4(alu, pillMask));
  }

  // ----- Sculpted 3D Aluminum Ring-Pull Tab with Rivet Pin -----
  vec2 tp = p - vec2(tabX, 0.0);
  float dTabOuter = sdRoundBox(tp, vec2(0.58, 0.52), 0.34);
  float dFingerHole = sdRoundBox(tp - vec2(0.16, 0.0), vec2(0.24, 0.26), 0.18);
  float dRivetHole = sdCircle(tp - vec2(-0.30, 0.0), 0.11);
  float dTab = max(dTabOuter, -dFingerHole);

  // Soft cast drop shadow
  float dTabSh = max(sdRoundBox(tp - vec2(0.05, -0.09), vec2(0.58, 0.52), 0.34), -sdRoundBox(tp - vec2(0.21, -0.09), vec2(0.24, 0.26), 0.18));
  outCol = over(outCol, vec4(0.08, 0.12, 0.16, smoothstep(0.18, -0.03, dTabSh) * 0.40));

  float tabMask = aaStep(dTab);
  if (tabMask > 0.001) {
    float bevel = smoothstep(0.0, 0.08, -dTab);
    float brushT = brushedMetal(tp * 2.5, 0.15);
    float light = 0.72 + 0.28 * smoothstep(-0.5, 0.5, tp.y) + (brushT - 0.5) * 0.10 + u_hover * 0.06;
    vec3 ringAlu = vec3(0.87, 0.90, 0.93) * light * mix(0.64, 1.0, bevel);
    // Raised center aluminum rivet stud
    float rivetM = aaStep(dRivetHole);
    ringAlu = mix(ringAlu, vec3(0.62, 0.66, 0.70) * (0.7 + 0.4 * smoothstep(-0.1, 0.1, tp.y)), rivetM);
    outCol = over(outCol, vec4(ringAlu, tabMask));
  }

  return outCol;
}
`,
};
