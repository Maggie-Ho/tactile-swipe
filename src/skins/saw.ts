import type { SwipeSkin } from '../core/types';

export const sawSkin: SwipeSkin = {
  id: 'saw',
  name: 'Woodshop Hand Saw',
  zhName: '木工手锯切木',
  category: 'Cut',
  tagline: 'Blonde oak timber plank, toothed steel saw blade, carved kerf groove & flying sawdust',
  defaultLabel: 'Saw to cut',
  defaultDoneLabel: 'CUT CLEAN',
  soundPreset: 'saw',
  completionThreshold: 0.86,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.40,
    letterSpacing: 2.6,
    uppercase: true,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging) return;
    const delta = Math.abs(state.progress - prev.progress);
    if (delta < 0.004) return;
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (-metrics.halfLen + 0.16 + state.progress * (metrics.halfLen * 2 - 0.1)) * r;
    const cy = metrics.centerY;
    const count = Math.min(4, Math.max(1, Math.round(delta * 95)));
    for (let i = 0; i < count; i++) {
      particles.spawn({
        x: x + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * 8,
        vx: -25 + (Math.random() - 0.5) * 90,
        vy: -24 - Math.random() * 48,
        size: 1.6 + Math.random() * 2.2,
        length: 3.0 + Math.random() * 4.5,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 16,
        color: Math.random() < 0.55 ? '#DFB678' : '#C89955',
        shadowColor: 'rgba(65, 42, 16, 0.22)',
        alpha: 0.94,
        maxLife: 1.3 + Math.random() * 0.8,
        gravity: 220,
        drag: 3.2,
        shape: 'shred',
        floorY: cy + (Math.random() - 0.1) * r * 0.72,
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.64);

  float startX = -halfLen + 0.16;
  float endX = halfLen + 0.20;
  float cutProg = max(u_progress, u_maxProgress);
  float sawX = mix(startX, endX, u_progress);
  float kerfX = mix(startX - 0.1, endX + 0.3, cutProg);
  float doneSplit = smoothstep(0.0, 0.40, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Blonde oak plank with natural organic growth rings!
    float ringWave = sin((p.y * 12.0 + fbm(vec2(p.x * 1.4, p.y * 2.2)) * 5.2)) * 0.5 + 0.5;
    float fineGrain = vnoise(vec2(p.x * 8.0, p.y * 65.0));
    vec3 oak = mix(vec3(0.75, 0.56, 0.34), vec3(0.88, 0.72, 0.48), ringWave * 0.7 + fineGrain * 0.3);
    oak *= (0.90 + 0.12 * p.y) * mix(0.78, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Carpenter's faint graphite pencil guide line across center
    float pencilLine = smoothstep(0.022, 0.006, abs(p.y)) * step(kerfX, p.x);
    oak = mix(oak, vec3(0.32, 0.28, 0.24), pencilLine * 0.45);

    // Deep sawn kerf groove behind sawX!
    float inKerf = smoothstep(kerfX + 0.04, kerfX - 0.08, p.x) * step(0.02, cutProg);
    float kerfWidth = mix(0.065, 0.13, doneSplit);
    float dKerf = abs(p.y) - kerfWidth;
    float kerfMask = aaStep(dKerf) * inKerf;
    // Raw bright splintered wood rim right alongside kerf groove
    float splinter = smoothstep(0.055, 0.0, abs(dKerf)) * inKerf * (1.0 - kerfMask);
    oak = mix(oak, vec3(0.95, 0.85, 0.65), splinter * 0.65);
    oak = mix(oak, vec3(0.16, 0.10, 0.06), kerfMask * 0.94);

    // Prompt & Cut Clean wood-branded text
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.02, 0.24, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.10, 0.36, u_doneElapsed) * u_done;

    oak = mix(oak, vec3(0.28, 0.17, 0.08), lbl * lblFade * 0.88);
    oak = mix(oak, vec3(0.24, 0.12, 0.05), doneTxt * doneFade * 0.94);

    outCol = over(outCol, vec4(oak, pillMask));
  }

  // ----- Toothed Steel Carpenter's Saw Blade & Lacquered Handle -----
  float parkOff = smoothstep(0.10, 0.55, u_doneElapsed) * u_done;
  float drawX = sawX + parkOff * 1.4;
  float sVis = 1.0 - smoothstep(0.22, 0.74, parkOff);
  if (sVis > 0.001) {
    // Subtle rhythmic sawing chatter vibration while dragging!
    float chatter = sin(u_progress * 90.0) * 0.03 * (1.0 - u_done);
    vec2 sp = p - vec2(drawX, chatter);
    // Saw blade with crisp triangular teeth along right biting edge!
    float teeth = abs(fract(sp.y * 8.5) - 0.5) * 0.10;
    float dBlade = sdRoundBox(vec2(sp.x - teeth, sp.y), vec2(0.24, 0.66), 0.04);
    float dHandle = sdRoundBox(sp - vec2(-0.28, 0.0), vec2(0.18, 0.48), 0.12);

    float dSh = sdRoundBox(sp - vec2(0.0, -0.09), vec2(0.32, 0.66), 0.08);
    outCol = over(outCol, vec4(0.14, 0.08, 0.03, smoothstep(0.20, -0.03, dSh) * 0.40 * sVis));

    float bMask = aaStep(dBlade) * sVis;
    if (bMask > 0.001) {
      float brush = brushedMetal(sp * 2.5, 0.0);
      vec3 steel = vec3(0.78, 0.81, 0.85) * (0.72 + 0.28 * smoothstep(-0.6, 0.6, sp.y) + (brush - 0.5) * 0.12);
      outCol = over(outCol, vec4(steel, bMask));
    }
    float hMask = aaStep(dHandle) * sVis;
    if (hMask > 0.001) {
      float bevel = smoothstep(0.0, 0.08, -dHandle);
      vec3 cherryWood = vec3(0.58, 0.21, 0.12) * (0.74 + 0.28 * smoothstep(-0.4, 0.4, sp.y)) * mix(0.68, 1.0, bevel);
      outCol = over(outCol, vec4(cherryWood, hMask));
    }
  }

  return outCol;
}
`,
};
