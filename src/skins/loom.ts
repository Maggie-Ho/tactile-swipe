import type { SwipeSkin } from '../core/types';

export const loomSkin: SwipeSkin = {
  id: 'loom',
  name: 'Handloom Shuttle',
  zhName: '织布机梭子织锦',
  category: 'Weave',
  tagline: 'Stretched linen warp threads, cherry-wood boat shuttle & indigo-gold geometric tapestry',
  defaultLabel: 'Slide shuttle to weave',
  defaultDoneLabel: 'WOVEN',
  soundPreset: 'loom',
  completionThreshold: 0.86,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.32,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.42,
    letterSpacing: 3.2,
    uppercase: true,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.62);

  float startX = -halfLen + 0.14;
  float endX = halfLen + 0.20;
  float weaveProg = max(u_progress, u_maxProgress);
  float shuttleX = mix(startX, endX, u_progress);
  float weaveFront = mix(startX - 0.1, endX + 0.4, weaveProg);
  float parkOff = smoothstep(0.08, 0.50, u_doneElapsed) * u_done;
  float drawX = shuttleX + parkOff * 1.3;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Unwoven Loom Bed with Taut Horizontal Cream Linen Warp Threads -----
    vec3 loomBed = vec3(0.20, 0.15, 0.11);
    float warpThreads = smoothstep(0.32, 0.68, sin(p.y * 42.0));
    vec3 creamThread = vec3(0.92, 0.87, 0.76) * (0.85 + 0.15 * sin(p.x * 16.0));
    vec3 unwoven = mix(loomBed, creamThread, warpThreads * 0.85);
    unwoven *= mix(0.75, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Subtle dark loom shadow behind crisp cream prompt lettering so it reads cleanly across warp threads
    float lbl = sampleLabel(p);
    float lblHalo = sampleLabel(p + vec2(0.02, -0.02)) + sampleLabel(p + vec2(-0.02, 0.02));
    unwoven = mix(unwoven, vec3(0.08, 0.05, 0.03), clamp(lblHalo, 0.0, 1.0) * 0.65);
    unwoven = mix(unwoven, vec3(0.99, 0.96, 0.88), lbl * 0.96);

    // ----- 2. Freshly Woven Indigo & Gold Geometric Brocade Tapestry (Left of weaveFront!) -----
    float weaveTex = fabricWeave(p * 1.4, 38.0);
    float diamond = abs(fract((p.x + p.y) * 1.6) - 0.5) + abs(fract((p.x - p.y) * 1.6) - 0.5);
    float goldPattern = smoothstep(0.42, 0.34, abs(diamond - 0.52));
    vec3 indigoCloth = vec3(0.14, 0.21, 0.38) * (0.82 + 0.26 * weaveTex);
    vec3 goldThread  = vec3(0.90, 0.74, 0.36) * (0.84 + 0.24 * weaveTex);
    vec3 tapestry = mix(indigoCloth, goldThread, goldPattern * 0.48);
    tapestry *= mix(0.74, 1.0, smoothstep(0.0, 0.14, edgeDist));

    float doneTxt = sampleDone(p);
    tapestry = mix(tapestry, vec3(0.99, 0.94, 0.76), doneTxt * smoothstep(0.15, 0.55, weaveProg) * 0.96);

    float wovenMask = aaStep(p.x - weaveFront) * step(0.02, weaveProg);
    vec3 surface = mix(unwoven, tapestry, wovenMask);

    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- 3. Tapered Cherry-Wood Boat Shuttle with Gold Bobbin Spool -----
  float sVis = 1.0 - smoothstep(0.22, 0.74, parkOff);
  if (sVis > 0.001) {
    vec2 sp = p - vec2(drawX, 0.0);
    // Pointed boat-shuttle silhouette
    float taper = clamp(1.0 - abs(sp.y) * 0.95, 0.25, 1.0);
    float dShuttle = sdRoundBox(vec2(sp.x / taper, sp.y), vec2(0.24, 0.76), 0.16);

    float dSh = sdRoundBox(vec2((sp.x - 0.06) / taper, sp.y + 0.08), vec2(0.24, 0.76), 0.16);
    outCol = over(outCol, vec4(0.06, 0.04, 0.02, smoothstep(0.18, -0.03, dSh) * 0.44 * sVis));

    float mShuttle = aaStep(dShuttle) * sVis;
    if (mShuttle > 0.001) {
      float wood = vnoise(vec2(sp.x * 16.0, sp.y * 6.0));
      vec3 cherry = mix(vec3(0.46, 0.17, 0.10), vec3(0.70, 0.30, 0.16), wood * 0.5 + 0.5 * smoothstep(-0.2, 0.2, -sp.x));
      // Recessed golden weft yarn bobbin inside the wooden shuttle!
      float bobbin = aaStep(sdRoundBox(sp, vec2(0.09, 0.36), 0.06));
      cherry = mix(cherry, vec3(0.94, 0.78, 0.34) * (0.8 + 0.2 * sin(sp.y * 45.0)), bobbin);
      outCol = over(outCol, vec4(cherry, mShuttle));
    }
  }

  return outCol;
}
`,
};
