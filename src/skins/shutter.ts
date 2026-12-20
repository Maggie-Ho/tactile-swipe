import type { SwipeSkin } from '../core/types';

export const shutterSkin: SwipeSkin = {
  id: 'shutter',
  name: '35mm Film Advance',
  zhName: '35mm 胶片过片',
  category: 'Capture',
  tagline: 'Translucent amber celluloid, scrolling sprocket holes, camera lever & shutter flash',
  defaultLabel: 'Advance to save',
  defaultDoneLabel: 'FRAME 36',
  soundPreset: 'shutter',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.31,
    letterSpacing: 1.2,
    uppercase: true,
    offsetX: 0.03,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.37,
    letterSpacing: 3.2,
    uppercase: true,
    offsetX: -0.04,
  },
  onCompleteParticles(particles, metrics) {
    // Soft warm optical lens-flare glints when the shutter snaps
    const r = metrics.pillRadiusPx;
    const cy = metrics.centerY;
    for (let i = 0; i < 6; i++) {
      particles.spawn({
        x: metrics.centerX + (Math.random() - 0.5) * metrics.pillHalfLenPx * 1.4,
        y: cy + (Math.random() - 0.5) * r * 0.6,
        vx: (Math.random() - 0.5) * 28,
        vy: (Math.random() - 0.5) * 24,
        size: 5 + Math.random() * 5,
        length: 6,
        angle: Math.random() * Math.PI,
        vAngle: 2,
        color: '#FFF3D6',
        alpha: 0.85,
        maxLife: 0.42 + Math.random() * 0.2,
        gravity: 0,
        drag: 5.0,
        shape: 'glint',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);

  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.62);

  float startX = -halfLen + 0.08;
  float endX = halfLen - 0.08;
  float leverX = mix(startX, endX, u_progress);
  float scrollOffset = u_progress * 4.8;

  // Shutter flash envelope right on completion!
  float flash = exp(-u_doneElapsed * 11.5) * u_done;
  float captured = smoothstep(0.05, 0.35, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    // ----- 1. Real 35mm Sprocket Perforations (Scrolls Physically with Advance!) -----
    float pitch = 0.44;
    float sx = p.x - scrollOffset;
    float cellX = (fract(sx / pitch) - 0.5) * pitch;
    float absY = abs(p.y);

    // Sprocket holes live in top & bottom film margins (|y| ≈ 0.77)
    float dSprocket = sdRoundBox(vec2(cellX, absY - 0.775), vec2(0.115, 0.095), 0.032);
    // Keep sprockets cleanly inside the pill's straight horizontal film band
    float inFilmBand = smoothstep(halfLen + 0.48, halfLen + 0.18, abs(p.x));
    float holeMask = aaStep(dSprocket) * inFilmBand;

    // ----- 2. Translucent Warm-Amber 35mm Celluloid Base -----
    float filmGrain = (vnoise(p * 125.0) - 0.5) * 0.035;
    vec3 rebateCol = vec3(0.21, 0.125, 0.075); // dark sepia celluloid rebate border

    // Center exposed 35mm exposure window (|y| < 0.58)
    float dWindow = sdRoundBox(p, vec2(halfLen + 0.55, 0.56), 0.06);
    float winMask = aaStep(dWindow);

    // Subtle moving frame-divider bar scrolling through the exposure window
    float frameBarX = mod(sx + 1.4, 3.6) - 1.8;
    float frameDivider = smoothstep(0.09, 0.03, abs(frameBarX)) * (1.0 - captured);

    // Warm backlit tungsten amber transparency inside the film frame
    float vignette = 1.0 - 0.18 * pow(p.y / 0.56, 2.0);
    vec3 frameUnlit = vec3(0.36, 0.21, 0.11) * vignette;
    // When captured, film slide illuminates like it's on a warm photography lightbox!
    vec3 frameLit = vec3(0.95, 0.87, 0.74) * (0.94 + 0.08 * vignette);
    vec3 windowCol = mix(frameUnlit, frameLit, captured * 0.92);
    windowCol = mix(windowCol, vec3(0.14, 0.08, 0.05), frameDivider * 0.65);

    // Subtle analog Kodak-orange exposure progress light leak trailing behind lever
    float lightLeak = exp(-max(0.0, leverX - p.x) * 1.1) * smoothstep(leverX + 0.1, leverX - 0.25, p.x) * u_progress * (1.0 - captured);
    windowCol += vec3(0.95, 0.42, 0.10) * lightLeak * 0.35;

    // Tiny vintage orange frame edge ticks between sprocket holes
    float edgeTick = smoothstep(0.04, 0.015, abs(absY - 0.615)) * step(0.62, fract(sx / pitch));
    vec3 filmCol = mix(rebateCol, windowCol, winMask) + filmGrain;
    filmCol = mix(filmCol, vec3(0.94, 0.60, 0.22), edgeTick * 0.62);

    // Outer glossy celluloid bevel
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    filmCol *= mix(0.72, 1.0, smoothstep(0.0, 0.12, edgeDist));
    // Crisp specular acetate sheen along top film margin
    float acetateSheen = smoothstep(0.82, 0.96, p.y) * smoothstep(0.0, 0.10, edgeDist);
    filmCol += vec3(0.20, 0.15, 0.10) * acetateSheen * 0.55;

    // ----- 3. Crisp Text Readouts -----
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.18, u_doneElapsed) * u_done;

    filmCol = mix(filmCol, vec3(0.98, 0.88, 0.72), lbl * lblFade * 0.90);
    filmCol = mix(filmCol, vec3(0.18, 0.11, 0.06), doneTxt * captured * 0.92);

    // Mechanical SLR shutter flash strobe on completion!
    filmCol = mix(filmCol, vec3(1.0, 0.99, 0.96), flash * 0.92);

    // Punch genuine transparent sprocket holes through the film strip!
    float finalAlpha = pillMask * (1.0 - holeMask);
    // Subtle dark inner rim around punched sprocket holes
    float holeRim = smoothstep(0.05, 0.0, abs(dSprocket)) * inFilmBand * (1.0 - holeMask);
    filmCol *= (1.0 - holeRim * 0.45);

    outCol = over(outCol, vec4(filmCol, finalAlpha));
  }

  // ----- 4. Leica-Style Machined Chrome + Leatherette Film Advance Lever -----
  vec2 lp = p - vec2(leverX, 0.0);
  float tilt = -clamp(u_velocity, -2.5, 2.5) * 0.03;
  vec2 lpr = rot2(-tilt) * lp;

  float dLeverOuter = sdRoundBox(lpr, vec2(0.36, 0.74), 0.16);
  float dLeather = sdRoundBox(lpr, vec2(0.24, 0.58), 0.10);

  // Soft drop shadow
  float dLeverSh = sdRoundBox(rot2(-tilt) * (lp - vec2(0.05, -0.10)), vec2(0.36, 0.74), 0.16);
  outCol = over(outCol, vec4(0.05, 0.03, 0.02, smoothstep(0.20, -0.04, dLeverSh) * 0.48));

  float leverMask = aaStep(dLeverOuter);
  if (leverMask > 0.001) {
    float brush = brushedMetal(lpr * 2.8, 1.57);
    float bevel = smoothstep(0.0, 0.09, -dLeverOuter);
    float chromeLight = 0.68 + 0.30 * smoothstep(-0.7, 0.7, lpr.y) + (brush - 0.5) * 0.12 + u_hover * 0.06;
    vec3 chrome = vec3(0.83, 0.85, 0.87) * chromeLight * mix(0.65, 1.0, bevel);

    // Black vulcanite camera leatherette inlay with pebbled grain + 4 tactile grip ribs
    float leatherMask = aaStep(dLeather);
    if (leatherMask > 0.001) {
      float pebble = vnoise(lpr * 58.0) * 0.6 + vnoise(lpr * 120.0) * 0.4;
      float ribs = sin(lpr.y * 34.0) * 0.5 + 0.5;
      vec3 vulcanite = vec3(0.11, 0.115, 0.125) * (0.78 + 0.28 * pebble + 0.16 * ribs);
      // Tiny red Leica-inspired alignment dot near top of lever
      float redDot = aaStep(sdCircle(lpr - vec2(0.0, 0.40), 0.055));
      vulcanite = mix(vulcanite, vec3(0.88, 0.16, 0.14), redDot);
      chrome = mix(chrome, vulcanite, leatherMask);
    }

    outCol = over(outCol, vec4(chrome, leverMask));
  }

  return outCol;
}
`,
};
