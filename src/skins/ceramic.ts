import type { SwipeSkin } from '../core/types';

export const ceramicSkin: SwipeSkin = {
  id: 'ceramic',
  name: 'Pottery Glaze Dip',
  zhName: '陶瓷上釉流彩',
  category: 'Glaze',
  tagline: 'Raw matte terracotta bisque clay transformed into glossy kiln-fired celadon porcelain',
  defaultLabel: 'Swipe to glaze',
  defaultDoneLabel: 'KILN GLAZED',
  soundPreset: 'ceramic',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.39,
    letterSpacing: 2.6,
    uppercase: true,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.64);

  float startX = -halfLen + 0.14;
  float endX = halfLen + 0.25;
  float glazeProg = max(u_progress, u_maxProgress);
  float glazeFront = mix(startX - 0.1, endX + 0.5, glazeProg);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Raw Unglazed Matte Terracotta Clay Bisque (Right) -----
    float clayGrain = (vnoise(p * 85.0) - 0.5) * 0.06 + (fbm(p * 5.0) - 0.5) * 0.05;
    float wheelLines = sin(p.y * 28.0) * 0.025;
    vec3 bisque = vec3(0.74, 0.49, 0.36) * (0.90 + 0.10 * p.y) + clayGrain + wheelLines;
    bisque *= mix(0.80, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // ----- 2. Glossy Kiln-Fired Cobalt & Celadon Crackled Porcelain Glaze (Left of wavy drip!) -----
    float drip = sin(p.y * 6.5) * 0.14 + (fbm(vec2(p.x * 2.5, p.y * 5.0)) - 0.5) * 0.22;
    float glazedMask = smoothstep(glazeFront + 0.04 + drip, glazeFront - 0.08 + drip, p.x) * step(0.02, glazeProg);

    // Rich Song-dynasty celadon-cobalt kiln glaze blend with delicate crackle!
    float flow = fbm(vec2(p.x * 2.2, p.y * 3.8 + 2.0));
    vec3 celadon = mix(vec3(0.14, 0.44, 0.48), vec3(0.26, 0.65, 0.66), flow * 0.65 + 0.35 * (0.5 + 0.5 * p.y));
    // Thick pooled cobalt drip lip right along the leading glaze edge!
    float poolLip = smoothstep(0.22, 0.0, abs((p.x - glazeFront) - drip)) * glazedMask;
    celadon = mix(celadon, vec3(0.09, 0.24, 0.48), poolLip * 0.65);

    // Glassy kiln-fired specular highlight band across top of glazed ceramic!
    float glazeSpec = exp(-pow((p.y - 0.52) * 6.2, 2.0)) * 0.46;
    celadon += vec3(0.92, 0.99, 1.0) * glazeSpec;
    celadon *= mix(0.74, 1.0, smoothstep(0.0, 0.14, edgeDist));

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    bisque = mix(bisque, vec3(0.28, 0.15, 0.09), lbl * 0.88);
    celadon = mix(celadon, vec3(0.96, 0.99, 0.98), doneTxt * smoothstep(0.15, 0.55, glazeProg) * 0.96);

    vec3 surface = mix(bisque, celadon, glazedMask);
    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- Wooden Potter's Rib Glazing Tool -----
  float parkOff = smoothstep(0.08, 0.50, u_doneElapsed) * u_done;
  float drawX = mix(startX, endX, u_progress) + parkOff * 1.3;
  float rVis = 1.0 - smoothstep(0.22, 0.74, parkOff);
  if (rVis > 0.001) {
    vec2 rp = p - vec2(drawX, 0.0);
    float dRib = sdRoundBox(rp, vec2(0.24, 0.72), 0.14);
    float dSh = sdRoundBox(rp - vec2(0.05, -0.09), vec2(0.24, 0.72), 0.14);
    outCol = over(outCol, vec4(0.08, 0.12, 0.14, smoothstep(0.18, -0.03, dSh) * 0.36 * rVis));

    float rMask = aaStep(dRib) * rVis;
    if (rMask > 0.001) {
      vec3 maple = vec3(0.84, 0.69, 0.48) * (0.78 + 0.24 * smoothstep(-0.6, 0.6, rp.y));
      // Wet celadon glaze coating the trailing edge of the potter's rib!
      maple = mix(maple, vec3(0.20, 0.58, 0.60), smoothstep(0.02, -0.22, rp.x) * 0.85);
      outCol = over(outCol, vec4(maple, rMask));
    }
  }

  return outCol;
}
`,
};
