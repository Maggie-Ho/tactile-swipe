import type { SwipeSkin } from '../core/types';

export const origamiSkin: SwipeSkin = {
  id: 'origami',
  name: 'Origami Paper Crease',
  zhName: '折纸骨刀压折痕',
  category: 'Fold',
  tagline: 'Two-tone indigo & vermilion washi sheet folding crisply behind an ivory bone folder',
  defaultLabel: 'Crease to fold',
  defaultDoneLabel: 'FOLDED',
  soundPreset: 'origami',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.42,
    letterSpacing: 3.0,
    uppercase: true,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.64);

  float foldX = mix(-halfLen + 0.14, halfLen + 0.75, u_progress);
  float slantCrease = foldX + p.y * 0.26;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float grain = paperGrain(p);

    // ----- 1. Revealed Vermilion-Red Washi Underside (Left of Diagonal Crease!) -----
    vec3 vermilion = vec3(0.84, 0.26, 0.21) + grain * 0.035;
    vermilion *= (0.90 + 0.12 * p.y) * mix(0.78, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Delicate geometric origami crease-pattern hairlines printed in soft gold
    float diagGrid = smoothstep(0.02, 0.004, abs(fract((p.x + p.y) * 1.1) - 0.5))
                   + smoothstep(0.02, 0.004, abs(fract((p.x - p.y) * 1.1) - 0.5));
    vermilion = mix(vermilion, vec3(0.98, 0.84, 0.56), clamp(diagGrid, 0.0, 1.0) * 0.24);

    float doneTxt = sampleDone(p);
    vermilion = mix(vermilion, vec3(0.99, 0.96, 0.90), doneTxt * smoothstep(0.15, 0.65, u_progress) * 0.96);

    // ----- 2. Deep Indigo-Blue Washi Top Sheet (Right of Diagonal Crease) -----
    vec3 indigo = vec3(0.15, 0.22, 0.39) + grain * 0.032;
    indigo *= (0.90 + 0.12 * p.y) * mix(0.76, 1.0, smoothstep(0.0, 0.13, edgeDist));
    float lbl = sampleLabel(p);
    indigo = mix(indigo, vec3(0.95, 0.93, 0.88), lbl * 0.90);

    float foldedMask = aaStep(slantCrease - p.x);
    vec3 surface = mix(vermilion, indigo, foldedMask);

    // Crisp 3D shaded paper crease ridge & cast fold shadow!
    float dx = p.x - slantCrease;
    float foldHighlight = exp(-pow((dx - 0.05) * 12.0, 2.0)) * 0.28 * (1.0 - u_done);
    float foldShadow = smoothstep(0.45, 0.0, dx) * step(0.0, dx) * 0.32 * (1.0 - u_done);
    surface = surface * (1.0 - foldShadow) + vec3(0.98, 0.95, 0.90) * foldHighlight;

    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- 3. Smooth Polished Ivory Bone-Folder Creasing Tool -----
  float parkOff = smoothstep(0.08, 0.50, u_doneElapsed) * u_done;
  float bVis = 1.0 - smoothstep(0.20, 0.72, parkOff);
  if (bVis > 0.001) {
    vec2 bp = rot2(0.25) * (p - vec2(foldX + parkOff * 1.1, 0.0));
    float dTool = sdRoundBox(bp, vec2(0.20, 0.74), 0.16);
    float dSh = sdRoundBox(rot2(0.25) * (p - vec2(foldX + 0.06 + parkOff * 1.1, -0.09)), vec2(0.20, 0.74), 0.16);
    outCol = over(outCol, vec4(0.06, 0.08, 0.14, smoothstep(0.18, -0.03, dSh) * 0.38 * bVis));

    float tMask = aaStep(dTool) * bVis;
    if (tMask > 0.001) {
      float spec = exp(-pow((bp.x + 0.05) * 11.0, 2.0)) * 0.28;
      vec3 ivory = vec3(0.95, 0.93, 0.86) * (0.78 + 0.24 * smoothstep(-0.6, 0.6, bp.y)) + vec3(spec);
      outCol = over(outCol, vec4(ivory, tMask));
    }
  }

  return outCol;
}
`,
};
