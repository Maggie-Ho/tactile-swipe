import type { SwipeSkin } from '../core/types';

export const butterSkin: SwipeSkin = {
  id: 'butter',
  name: 'Butter Knife Spread',
  zhName: '热吐司抹黄油',
  category: 'Cook',
  tagline: 'Golden toasted sourdough crumb, stainless butter knife & glossy melted butter glaze',
  defaultLabel: 'Spread to toast',
  defaultDoneLabel: 'BUTTERED',
  soundPreset: 'butter',
  completionThreshold: 0.85,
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
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.60);

  float startX = -halfLen + 0.14;
  float endX = halfLen + 0.25;
  float spreadProg = max(u_progress, u_maxProgress);
  float knifeX = mix(startX, endX, u_progress);
  float spreadFront = mix(startX - 0.1, endX + 0.45, spreadProg);
  float parkOff = smoothstep(0.08, 0.50, u_doneElapsed) * u_done;
  float drawKnifeX = knifeX + parkOff * 1.3;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Porous toasted sourdough bread texture + dark golden crust rim
    float pores = smoothstep(0.60, 0.86, vnoise(p * 18.0)) * 0.45
                + smoothstep(0.62, 0.88, vnoise(p * 38.0 + 4.1)) * 0.35;
    float toastMottle = fbm(p * 3.8);
    vec3 crumb = mix(vec3(0.84, 0.67, 0.42), vec3(0.71, 0.49, 0.26), toastMottle);
    crumb -= vec3(0.24, 0.17, 0.10) * pores;
    // Deep caramelized toast crust around outer edge
    float crustMask = smoothstep(0.24, 0.02, edgeDist);
    crumb = mix(crumb, vec3(0.46, 0.26, 0.11), crustMask * 0.85);

    // Creamy glistening melted butter glaze swept behind knife!
    float wave = (fbm(vec2(p.x * 3.4, p.y * 6.0)) - 0.5) * 0.16;
    float inY = smoothstep(0.78, 0.56, abs(p.y + wave * 0.5));
    float butterMask = smoothstep(spreadFront + 0.08 + wave, spreadFront - 0.14 + wave, p.x) * inY * step(0.02, spreadProg);

    // Smooth glossy butter stroke with subtle parallel knife-spread ridges & specular shine
    float ridges = 0.92 + 0.08 * sin(p.y * 28.0 + sin(p.x * 3.0));
    float butterSpec = exp(-pow((p.y - 0.18) * 3.2, 2.0)) * 0.26;
    vec3 butterCol = vec3(0.99, 0.90, 0.48) * ridges + vec3(0.32, 0.28, 0.12) * butterSpec;

    vec3 surface = mix(crumb, butterCol, butterMask * 0.88);

    // Text readouts
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.02, 0.24, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.10, 0.36, u_doneElapsed) * u_done;

    surface = mix(surface, vec3(0.34, 0.19, 0.08), lbl * lblFade * 0.86);
    surface = mix(surface, vec3(0.52, 0.28, 0.07), doneTxt * doneFade * 0.92);

    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- Gleaming Stainless-Steel Rounded Butter Knife with Pat of Butter -----
  float kVis = 1.0 - smoothstep(0.22, 0.72, parkOff);
  if (kVis > 0.001) {
    vec2 kp = rot2(-0.14) * (p - vec2(drawKnifeX, 0.0));
    float dBlade = sdRoundBox(kp, vec2(0.26, 0.72), 0.18);
    float dSh = sdRoundBox(rot2(-0.14) * (p - vec2(drawKnifeX + 0.06, -0.09)), vec2(0.26, 0.72), 0.18);
    outCol = over(outCol, vec4(0.14, 0.08, 0.03, smoothstep(0.20, -0.03, dSh) * 0.38 * kVis));

    float bMask = aaStep(dBlade) * kVis;
    if (bMask > 0.001) {
      float brush = brushedMetal(kp * 2.5, 0.1);
      float light = 0.72 + 0.30 * smoothstep(-0.25, 0.22, -kp.x + kp.y * 0.2) + (brush - 0.5) * 0.10;
      vec3 steel = vec3(0.84, 0.86, 0.89) * light;
      // Creamy butter curl clinging to leading right edge of knife blade!
      float pat = smoothstep(0.04, 0.22, kp.x) * smoothstep(0.55, 0.15, abs(kp.y));
      steel = mix(steel, vec3(1.0, 0.93, 0.56), pat * 0.88);
      outCol = over(outCol, vec4(steel, bMask));
    }
  }

  return outCol;
}
`,
};
