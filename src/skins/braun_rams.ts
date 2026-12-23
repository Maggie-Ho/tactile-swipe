import type { SwipeSkin } from '../core/types';

export const braunRamsSkin: SwipeSkin = {
  id: 'braun_rams',
  name: 'Braun Rams Minimal',
  zhName: '博朗工业极简',
  category: 'Modern UI',
  tagline: 'Dieter Rams warm satin polycarbonate chassis, T3 acoustic micro-dots, Swiss ruler ticks & Braun orange thumb',
  defaultLabel: 'Slide to engage',
  defaultDoneLabel: 'ACTIVE · ON',
  soundPreset: 'ui_soft',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 550,
    fontSizeScale: 0.32,
    letterSpacing: 0.9,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.35,
    letterSpacing: 2.0,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.07, 0.56);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.14;
  float thumbX = mix(startX, endX, u_progress);
  float doneT = smoothstep(0.0, 0.28, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float matte = (vnoise(p * 145.0) - 0.5) * 0.014;

    // Iconic Dieter Rams warm matte alabaster ABS housing (#EFECE5) with crisp sculpted outer chamfer
    vec3 poly = vec3(0.935, 0.926, 0.904) + matte;
    float outerBevel = smoothstep(0.14, 0.0, edgeDist);
    poly += vec3(0.05, 0.05, 0.045) * outerBevel * smoothstep(-0.2, 0.85, p.y);
    poly -= vec3(0.11, 0.11, 0.105) * outerBevel * smoothstep(0.2, -0.85, p.y);

    // Deeply milled precision stadium channel with crisp top cast shadow & bottom bounce light
    float dRecess = sdPill(p, halfLen - 0.04, 0.82);
    float recMask = aaStep(dRecess);
    if (recMask > 0.001) {
      float recEdge = clamp(-dRecess, 0.0, 1.0);
      vec3 well = vec3(0.865, 0.856, 0.834) + matte * 0.8;

      // Realistic directional top inner lip shadow + warm lower rim bounce
      float topCast = smoothstep(0.24, 0.0, recEdge) * smoothstep(-0.1, 0.92, p.y);
      float botBounce = smoothstep(0.12, 0.0, recEdge) * smoothstep(0.1, -0.92, p.y);
      well -= vec3(0.105, 0.102, 0.095) * topCast;
      well += vec3(0.055, 0.052, 0.048) * botBounce;

      // Crisp 1px milled recess outline
      float recLine = smoothstep(px * 2.5, px * 0.35, recEdge);
      well = mix(well, vec3(0.70, 0.69, 0.66), recLine * 0.65);

      // Subtle warm Braun-orange recessed guide rail strip along the centerline behind thumb
      float railD = sdSegment(p, vec2(startX, -0.58), vec2(endX, -0.58)) - 0.018;
      vec3 railCol = mix(vec3(0.75, 0.74, 0.71), vec3(0.91, 0.35, 0.10), step(p.x, thumbX));
      well = mix(well, railCol, aaStep(railD) * 0.85);

      // Razor-sharp Swiss millimeter hairline ticks above the guide rail
      if (p.x > startX + 0.15 && p.x < endX - 0.15 && p.y > -0.56 && p.y < -0.40) {
        float u = (p.x - startX) / max(0.01, endX - startX);
        float idx = floor(u * 20.0 + 0.5);
        float fracX = abs(u * 20.0 - idx);
        bool major = mod(idx, 5.0) < 0.5;
        float tickH = major ? -0.42 : -0.48;
        float tickW = major ? 0.042 : 0.030;
        if (p.y < tickH && fracX < tickW) {
          vec3 tickCol = p.x <= thumbX ? vec3(0.91, 0.35, 0.10) : vec3(0.56, 0.55, 0.52);
          well = mix(well, tickCol, 0.85);
        }
      }

      // Iconic Braun T3 micro-perforated acoustic dot cluster on the right resting edge (when not done)
      float dotVis = smoothstep(0.86, 0.52, u_progress);
      if (dotVis > 0.01 && p.x > halfLen - 0.78 && p.x < halfLen - 0.18 && abs(p.y) < 0.36) {
        vec2 gp = vec2(p.x - (halfLen - 0.48), p.y);
        vec2 cell = fract(gp * 5.8 + 0.5) - 0.5;
        float hole = aaStep(length(cell) - 0.16);
        well = mix(well, vec3(0.46, 0.45, 0.43), hole * dotVis * 0.55);
      }

      poly = mix(poly, well, recMask);
    }

    float lbl = sampleLabel(p - vec2(0.0, 0.06));
    float doneTxt = sampleDone(p - vec2(0.0, 0.06));
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;

    poly = mix(poly, vec3(0.20, 0.20, 0.19), lbl * lblFade * 0.90);
    poly = mix(poly, vec3(0.89, 0.33, 0.09), doneTxt * doneT * 0.96);

    outCol = over(outCol, vec4(poly, pillMask));
  }

  // ----- Sculpted Braun Signal-Orange Matte Machined Thumb with Tactile Grip Ribs -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float pressScale = 1.0 - u_press * 0.03;
  float rT = 0.72 * pressScale;
  float dThumb = sdCircle(tp, rT);
  float dSh = sdCircle(tp - vec2(0.03, -0.075 * (1.0 - u_press * 0.4)), rT);
  outCol = over(outCol, vec4(0.18, 0.14, 0.10, smoothstep(0.20, -0.03, dSh) * 0.36));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float r = length(tp) / rT;
    float edgeT = clamp(-dThumb, 0.0, 1.0);
    float micro = (vnoise(tp * 140.0) - 0.5) * 0.015;

    // Authentic Braun Signal Orange (#EB5618) with concave finger-dish shading & crisp machined chamfer
    float dish = smoothstep(0.82, 0.12, r) * (-tp.y / rT) * 0.15;
    float outerLip = smoothstep(0.76, 0.98, r) * (tp.y / rT) * 0.18;
    vec3 orange = vec3(0.92, 0.34, 0.10) * (0.94 + dish + outerLip + u_hover * 0.03) + micro;

    // Crisp 1px top highlight chamfer
    float rim = smoothstep(px * 2.8, px * 0.35, edgeT);
    orange += vec3(0.24, 0.16, 0.10) * rim * smoothstep(-0.2, 0.85, tp.y);

    // Three tactile milled vertical grip micro-grooves + crisp white Braun index dot
    for (int i = -1; i <= 1; i++) {
      float gx = float(i) * 0.14;
      float dGroove = sdSegment(tp, vec2(gx, -0.22), vec2(gx, 0.22)) - 0.018;
      float dGrooveHi = sdSegment(tp - vec2(0.022, 0.0), vec2(gx, -0.22), vec2(gx, 0.22)) - 0.016;
      orange = mix(orange, vec3(0.62, 0.20, 0.05), aaStep(dGroove) * (1.0 - doneT) * 0.72);
      orange = mix(orange, vec3(0.99, 0.56, 0.32), aaStep(dGrooveHi) * (1.0 - doneT) * 0.35);
    }

    // On done, clean Swiss white confirmation ring + dot
    float doneDot = aaStep(sdCircle(tp, 0.14));
    float doneRing = smoothstep(px * 2.6, px * 0.4, abs(length(tp) - 0.30));
    orange = mix(orange, vec3(0.99, 0.98, 0.96), max(doneDot, doneRing * 0.75) * doneT * 0.94);

    outCol = over(outCol, vec4(orange, tMask));
  }

  return outCol;
}
`,
};
