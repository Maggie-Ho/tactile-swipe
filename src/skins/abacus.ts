import type { SwipeSkin } from '../core/types';

export const abacusSkin: SwipeSkin = {
  id: 'abacus',
  name: 'Rosewood Abacus',
  zhName: '紫檀算盘拨珠',
  category: 'Calculate',
  tagline: 'Lacquered rosewood frame, polished brass rod & 5 biconical wooden beads clacking across',
  defaultLabel: 'Slide beads to sum',
  defaultDoneLabel: 'TOTALED ✓',
  soundPreset: 'abacus',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.31,
    offsetX: 0.06,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.37,
    letterSpacing: 2.2,
    uppercase: true,
    offsetX: -0.10,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.68);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Rich lacquered Chinese rosewood outer frame
    float wood = vnoise(vec2(p.x * 2.5, p.y * 28.0));
    vec3 rosewood = mix(vec3(0.24, 0.08, 0.06), vec3(0.42, 0.14, 0.09), wood);
    rosewood *= (0.86 + 0.16 * p.y) * mix(0.66, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed warm cream silk-backed abacus window
    float dWin = sdPill(p, halfLen - 0.10, 0.74);
    float winMask = aaStep(dWin);
    if (winMask > 0.001) {
      vec3 bg = vec3(0.93, 0.89, 0.81) * mix(0.82, 1.0, smoothstep(0.0, 0.22, -dWin));

      // Horizontal gleaming polished brass abacus rod running straight across y = 0!
      float dRod = abs(p.y) - 0.085;
      float rodMask = aaStep(dRod);
      float rodLight = 0.65 + 0.40 * smoothstep(-0.08, 0.08, p.y);
      vec3 brassRod = vec3(0.84, 0.69, 0.32) * rodLight;
      bg = mix(bg, brassRod, rodMask);

      // Text readouts cleanly placed above/below center rod
      float lbl = sampleLabel(p - vec2(0.0, 0.02));
      float doneTxt = sampleDone(p - vec2(0.0, 0.02));
      float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

      bg = mix(bg, vec3(0.28, 0.12, 0.08), lbl * lblFade * 0.88);
      bg = mix(bg, vec3(0.55, 0.14, 0.09), doneTxt * doneFade * 0.94);

      rosewood = mix(rosewood, bg, winMask);
    }

    outCol = over(outCol, vec4(rosewood, pillMask));
  }

  // ----- 5 Sculpted 3D Biconical Carved Wooden Abacus Beads Pushing Sequentially -----
  float beadSpacing = 0.44;
  float leftBase = -halfLen + 0.02;
  float rightBase = halfLen - 0.02;

  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    // Bead 4 (rightmost of left stack) leads, pushing sequentially into beads 3..0!
    float restX = leftBase + fi * beadSpacing;
    float doneX = rightBase - (4.0 - fi) * beadSpacing;
    // Slight cascade stagger so beads clack together realistically as you push!
    float localP = clamp((u_progress * 1.24) - (4.0 - fi) * 0.06, 0.0, 1.0);
    float bx = mix(restX, doneX, smoothstep(0.0, 1.0, localP));

    vec2 bp = p - vec2(bx, 0.0);
    // Biconical pinched abacus bead silhouette (wide center ridge, tapered sides)
    float diamond = abs(bp.x) * 1.45 + abs(bp.y) * 0.72;
    float dBead = mix(sdRoundBox(bp, vec2(0.20, 0.56), 0.14), diamond - 0.44, 0.45);

    float dSh = sdRoundBox(bp - vec2(0.04, -0.09), vec2(0.20, 0.56), 0.14);
    outCol = over(outCol, vec4(0.14, 0.06, 0.03, smoothstep(0.16, -0.03, dSh) * 0.34));

    float bMask = aaStep(dBead);
    if (bMask > 0.001) {
      float ridgeSpec = exp(-pow((bp.x + 0.04) * 10.0, 2.0)) * 0.35;
      float light = 0.65 + 0.35 * smoothstep(-0.5, 0.5, bp.y) + ridgeSpec;
      // Warm honey-amber hardwood with dark rosewood accent on the lead bead!
      vec3 beadBase = (i == 4) ? vec3(0.76, 0.42, 0.16) : vec3(0.56, 0.22, 0.12);
      vec3 beadCol = beadBase * light * mix(0.65, 1.0, smoothstep(0.0, 0.08, -dBead));
      outCol = over(outCol, vec4(beadCol, bMask));
    }
  }

  return outCol;
}
`,
};
