import type { SwipeSkin } from '../core/types';

export const chocolateSkin: SwipeSkin = {
  id: 'chocolate',
  name: 'Foil Chocolate Bar',
  zhName: '撕开锡纸巧克力',
  category: 'Unwrap',
  tagline: 'Crinkled silver-burgundy cocoa wrapper peeling open to reveal beveled dark chocolate squares',
  defaultLabel: 'Unwrap chocolate',
  defaultDoneLabel: '70% CACAO',
  soundPreset: 'chocolate',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.6,
    uppercase: true,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.66);

  float peelProg = max(u_progress, u_maxProgress);
  float flyOff = smoothstep(0.0, 0.45, u_doneElapsed) * u_done;
  float peelX = mix(-halfLen + 0.14, halfLen + 1.05, peelProg) + flyOff * 1.5;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Molded Beveled 70% Dark Chocolate Bar Squares Underneath (Left of peelX) -----
    vec2 tileCoord = vec2(p.x * 1.15, p.y * 1.15);
    vec2 cell = fract(tileCoord) - 0.5;
    float dSquare = sdRoundBox(cell, vec2(0.42, 0.42), 0.06);
    float bevel = smoothstep(0.0, 0.14, -dSquare);
    // Crisp 3D sloped chocolate pyramid facets!
    float topSlope = smoothstep(-0.35, 0.35, cell.y) * 0.24 - smoothstep(-0.35, 0.35, cell.x) * 0.10;
    vec3 cacao = vec3(0.24, 0.125, 0.08) * (0.72 + 0.36 * bevel + topSlope);
    // Warm satin cocoa-butter sheen along beveled shoulders
    float butterSpec = smoothstep(0.15, 0.03, -dSquare) * smoothstep(0.0, 0.4, cell.y) * 0.16;
    cacao += vec3(0.45, 0.28, 0.18) * butterSpec;
    cacao *= mix(0.70, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Gold-embossed "70% CACAO" revealed cleanly across chocolate bar
    float doneTxt = sampleDone(p);
    cacao = mix(cacao, vec3(0.96, 0.83, 0.46), doneTxt * smoothstep(0.15, 0.55, peelProg) * 0.96);

    // ----- 2. Burgundy Paper Sleeve + Crinkled Silver Foil Wrapper (Right of peelX) -----
    float crinkle = abs(fbm(p * 8.5) - 0.5) * 2.0;
    vec3 burgundy = vec3(0.44, 0.10, 0.15) * (0.90 + 0.14 * p.y + (crinkle - 0.5) * 0.06);
    // Exposed crinkly silver inner aluminum foil peeking out right behind the burgundy wrapper edge!
    float silverPeek = smoothstep(0.42, 0.22, p.x - peelX);
    vec3 silverFoil = vec3(0.78, 0.80, 0.84) * (0.78 + 0.38 * crinkle);
    vec3 wrapper = mix(burgundy, silverFoil, silverPeek);

    // Gold hairline trim on burgundy wrapper
    float goldLine = smoothstep(0.03, 0.008, abs(abs(p.y) - 0.74)) * (1.0 - silverPeek);
    wrapper = mix(wrapper, vec3(0.92, 0.78, 0.40), goldLine * 0.85);

    float lbl = sampleLabel(p);
    wrapper = mix(wrapper, vec3(0.98, 0.93, 0.82), lbl * (1.0 - silverPeek * 0.6) * 0.92);

    float covered = aaStep((peelX + (crinkle - 0.5) * 0.08) - p.x);
    vec3 surface = mix(cacao, wrapper, covered);

    // Shadow cast by peeled foil curl
    float curlVis = 1.0 - smoothstep(0.15, 0.60, flyOff);
    float dSh = sdRoundBox(p - vec2(peelX + 0.45, -0.09), vec2(0.45, 0.82), 0.14);
    surface *= (1.0 - smoothstep(0.26, -0.04, dSh) * 0.36 * curlVis);

    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- 3. Crinkled Silver Foil Peeled-Back Flap -----
  float fVis = 1.0 - smoothstep(0.20, 0.72, flyOff);
  if (fVis > 0.001) {
    float fLen = mix(0.74, 0.96, peelProg);
    vec2 fp = p - vec2(peelX + fLen * 0.42, u_pointerY * 0.03);
    float dFlap = sdRoundBox(fp, vec2(fLen * 0.46, 0.80), 0.14);
    float fMask = aaStep(dFlap) * fVis;
    if (fMask > 0.001) {
      float cr = abs(fbm(fp * 10.0) - 0.5) * 2.0;
      float tx = clamp((fp.x + fLen * 0.46) / max(0.01, fLen * 0.92), 0.0, 1.0);
      float shine = exp(-pow((tx - 0.25) * 3.8, 2.0)) * 0.34;
      vec3 foil = vec3(0.80, 0.83, 0.87) * (0.76 + 0.32 * cr) + vec3(shine);
      outCol = over(outCol, vec4(foil, fMask));
    }
  }

  return outCol;
}
`,
};
