import type { SwipeSkin } from '../core/types';

/**
 * Draws a crisp minimal upward-right peel arrow for the translucent static pull tab.
 */
function renderPeelTabHeightmap(ctx: CanvasRenderingContext2D, size: number): void {
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = size * 0.065;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const c = size * 0.5;
  const s = size * 0.18;
  ctx.beginPath();
  ctx.moveTo(c - s, c);
  ctx.lineTo(c + s, c);
  ctx.moveTo(c + s * 0.25, c - s * 0.72);
  ctx.lineTo(c + s, c);
  ctx.lineTo(c + s * 0.25, c + s * 0.72);
  ctx.stroke();
}

export const peelSkin: SwipeSkin = {
  id: 'peel',
  name: 'OLED Screen Peel',
  zhName: '新机撕保护膜',
  category: 'Activate',
  tagline: 'Obsidian mirror glass beneath frosted electrostatic factory film & optical peel crease',
  defaultLabel: 'Peel to activate',
  defaultDoneLabel: 'ACTIVATED',
  soundPreset: 'peel',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.34,
    offsetX: 0.03,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.40,
    letterSpacing: 3.4,
    uppercase: true,
  },
  renderEmblemHeightmap: renderPeelTabHeightmap,
  onCompleteParticles(particles, metrics) {
    // Subtle icy crystal glass reflections drifting off the freshly peeled screen
    const r = metrics.pillRadiusPx;
    const cy = metrics.centerY;
    for (let i = 0; i < 8; i++) {
      particles.spawn({
        x: metrics.centerX + (Math.random() - 0.5) * metrics.pillHalfLenPx * 1.6,
        y: cy + (Math.random() - 0.5) * r * 0.9,
        vx: 15 + Math.random() * 45,
        vy: -12 + (Math.random() - 0.5) * 32,
        size: 4.5 + Math.random() * 5,
        length: 6,
        angle: Math.random() * Math.PI,
        vAngle: 3,
        color: i % 2 === 0 ? '#D8F4FF' : '#FFFFFF',
        alpha: 0.88,
        maxLife: 0.5 + Math.random() * 0.28,
        gravity: 0,
        drag: 4.8,
        shape: 'glint',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);

  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.05 + u_hover * 0.12, 0.66);

  float flyAway = smoothstep(0.0, 0.42, u_doneElapsed) * u_done;
  // Slightly curved peel crease line (bends subtly toward center where finger pulls)
  float basePeelX = mix(-halfLen + 0.05, halfLen + 1.15, u_progress) + flyAway * 1.4;
  float peelX = basePeelX - 0.08 * (p.y * p.y) * (0.4 + 0.6 * u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Exposed Mirror-Black Obsidian OLED Glass (Left of peelX) -----
    vec3 glassBase = vec3(0.048, 0.055, 0.072);
    // Subtle curved sapphire-tinted ambient gradient across deep glass
    glassBase += vec3(0.03, 0.045, 0.075) * smoothstep(-0.9, 0.9, p.y);

    // Crisp diagonal studio softbox reflection bands on pristine glass
    float diag = p.x * 0.35 + p.y * 0.85;
    float softbox1 = smoothstep(0.55, 0.0, abs(diag - 0.35)) * 0.11;
    float softbox2 = smoothstep(0.18, 0.0, abs(diag + 0.55)) * 0.06;
    glassBase += vec3(0.75, 0.88, 1.0) * (softbox1 + softbox2);

    // Celebratory cool-white OLED diagonal glass sheen sweep upon full peel!
    float sweepPos = -halfLen - 1.0 + u_doneElapsed * 9.5;
    float glassSweep = exp(-pow((p.x - p.y * 0.65 - sweepPos) * 1.15, 2.0)) * 0.34 * u_done;
    glassBase += vec3(0.76, 0.92, 1.0) * glassSweep;

    // Razor-sharp machined titanium micro-bezel rim
    float rimCatch = smoothstep(0.11, 0.015, edgeDist) * (0.45 + 0.55 * p.y);
    glassBase += vec3(0.32, 0.38, 0.46) * rimCatch * 0.65;

    // Crisp illuminated cool-white "ACTIVATED" readout under the glass
    float doneTxt = sampleDone(p);
    float doneGlow = smoothstep(0.0, 0.35, u_progress);
    vec3 doneCol = mix(vec3(0.70, 0.88, 1.0), vec3(0.97, 0.99, 1.0), 0.55 + 0.45 * u_done);
    glassBase = mix(glassBase, doneCol, doneTxt * (0.75 + 0.25 * u_done) * doneGlow);

    // ----- 2. Matte Frosted Electrostatic Factory Film (Right of peelX) -----
    float frostGrain = (vnoise(p * 145.0) - 0.5) * 0.045 + (vnoise(p * 42.0) - 0.5) * 0.025;
    // Frosted translucent milk-ice coating over dark glass blurs/mutes the deep obsidian underneath
    vec3 frostedGlass = mix(glassBase * 0.55 + vec3(0.22, 0.25, 0.29), vec3(0.84, 0.88, 0.92), 0.66) + frostGrain;
    // Subtle cool-blue factory film tint along top edge
    frostedGlass += vec3(0.04, 0.07, 0.11) * smoothstep(0.2, 0.95, p.y);

    // Prompt text printed lightly on the matte protective film
    float lbl = sampleLabel(p);
    frostedGlass = mix(frostedGlass, vec3(0.18, 0.22, 0.28), lbl * 0.82);

    // Blend exposed pristine OLED glass (left) vs frosted protective film (right)
    float filmMask = aaStep(peelX - p.x); // 1 where film still covers glass, 0 where peeled!
    vec3 surfaceCol = mix(glassBase, frostedGlass, filmMask);

    // ----- 3. Optical Peel Crease Line & Soft Shadow -----
    float peelVis = 1.0 - smoothstep(0.15, 0.60, flyAway);
    if (peelVis > 0.001) {
      float dx = p.x - peelX;
      // Soft ambient shadow cast onto the un-peeled frosted side right ahead of the lifted film
      float aheadShadow = smoothstep(0.45, 0.0, dx) * step(0.0, dx) * 0.22 * peelVis;
      surfaceCol *= (1.0 - aheadShadow);

      // Gleaming thin optical specular reflection right along the curved peel crease!
      float creaseSpec = exp(-pow(dx * 16.0, 2.0)) * 0.72 * peelVis;
      float prism = exp(-pow((dx - 0.04) * 14.0, 2.0)) * 0.22 * peelVis;
      surfaceCol += vec3(0.95, 0.98, 1.0) * creaseSpec + vec3(0.45, 0.82, 1.0) * prism;
    }

    outCol = over(outCol, vec4(surfaceCol, pillMask));
  }

  // ----- 4. Translucent Frosted Static Pull-Tab (Curled Back Over Film) -----
  float tabVis = 1.0 - smoothstep(0.20, 0.72, flyAway);
  if (tabVis > 0.001) {
    float tabLen = mix(0.84, 1.06, u_progress);
    vec2 tp = p - vec2(basePeelX + tabLen * 0.44, u_pointerY * 0.03);
    float dTab = sdRoundBox(tp, vec2(tabLen * 0.48, 0.72), 0.22);

    // Delicate elevated shadow of the frosted plastic tab
    float dTabSh = sdRoundBox(tp - vec2(0.05, -0.09), vec2(tabLen * 0.48, 0.72), 0.22);
    outCol = over(outCol, vec4(0.04, 0.07, 0.11, smoothstep(0.22, -0.04, dTabSh) * 0.24 * tabVis));

    float tabMask = aaStep(dTab) * tabVis;
    if (tabMask > 0.001) {
      float tx = clamp((tp.x + tabLen * 0.48) / max(0.01, tabLen * 0.96), 0.0, 1.0);
      // Cylindrical plastic bend reflection: bright glossy highlight along folded crest
      float bendSpec = exp(-pow((tx - 0.22) * 4.5, 2.0)) * 0.40;
      float rimBorder = smoothstep(0.06, 0.0, -dTab);

      vec3 filmSheet = vec3(0.86, 0.91, 0.96) + vec3(bendSpec) + vec3(0.16) * rimBorder;
      filmSheet += vec3(0.04, 0.06, 0.09) * u_hover;

      // Crisp etched peel arrow emblem on the translucent pull tab
      vec2 eUV = vec2((tp.x - tabLen * 0.06) / 0.76 + 0.5, 0.5 - tp.y / 0.76);
      float arrow = sampleEmblem(eUV);
      filmSheet = mix(filmSheet, vec3(0.16, 0.22, 0.30), arrow * 0.72);

      // Semi-translucent film alpha (78% opaque near crest, 62% toward tip)
      float sheetAlpha = mix(0.86, 0.68, tx) * tabMask;
      outCol = over(outCol, vec4(filmSheet, sheetAlpha));
    }
  }

  return outCol;
}
`,
};
