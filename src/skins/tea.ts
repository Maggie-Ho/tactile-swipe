import type { SwipeSkin } from '../core/types';

export const teaSkin: SwipeSkin = {
  id: 'tea',
  name: 'Matcha Bamboo Whisk',
  zhName: '茶筅扫开抹茶沫',
  category: 'Steep',
  tagline: 'Dark stoneware chawan, Uji emerald matcha & bamboo chasen whipping velvety jade microfoam',
  defaultLabel: 'Whisk to froth',
  defaultDoneLabel: 'WHISKED · ZEN',
  soundPreset: 'tea',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.37,
    letterSpacing: 2.6,
    uppercase: true,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.62);

  float startX = -halfLen + 0.16;
  float endX = halfLen + 0.22;
  float whiskProg = max(u_progress, u_maxProgress);
  float whiskX = mix(startX, endX, u_progress);
  float frothFront = mix(startX - 0.1, endX + 0.45, whiskProg);
  float parkOff = smoothstep(0.08, 0.52, u_doneElapsed) * u_done;
  float drawX = whiskX + parkOff * 1.3;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Matte black Raku pottery stoneware rim
    float dBowl = sdPill(p, halfLen - 0.05, 0.84);
    float bowlMask = aaStep(dBowl);
    vec3 raku = vec3(0.14, 0.135, 0.13) * (0.90 + 0.14 * p.y + (vnoise(p * 65.0) - 0.5) * 0.06);
    raku *= mix(0.72, 1.0, smoothstep(0.0, 0.13, edgeDist));

    if (bowlMask > 0.001) {
      // Deep emerald liquid Uji matcha before whisking
      float swirl = fbm(vec2(p.x * 3.0, p.y * 4.5 + 1.1));
      vec3 teaBase = mix(vec3(0.11, 0.29, 0.13), vec3(0.18, 0.42, 0.17), swirl);

      // Creamy, velvety jade-green microfoam whipped smoothly behind the bamboo chasen!
      float ripple = (fbm(vec2(p.x * 4.2, p.y * 9.0)) - 0.5) * 0.18;
      float foamMask = smoothstep(frothFront + 0.10 + ripple, frothFront - 0.18 + ripple, p.x) * step(0.02, whiskProg);
      float microBubble = (vnoise(p * 95.0) - 0.5) * 0.07;
      float velvetWave = 0.5 + 0.5 * sin(p.y * 14.0 + fbm(p * 4.0) * 4.0);
      vec3 jadeFoam = mix(vec3(0.45, 0.69, 0.28), vec3(0.68, 0.84, 0.46), 0.45 + 0.35 * velvetWave + 0.2 * p.y) + microBubble;

      vec3 matcha = mix(teaBase, jadeFoam, foamMask * 0.94);
      matcha *= mix(0.78, 1.0, smoothstep(0.0, 0.18, -dBowl));

      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.02, 0.24, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.10, 0.36, u_doneElapsed) * u_done;

      matcha = mix(matcha, vec3(0.92, 0.96, 0.86), lbl * lblFade * 0.88);
      matcha = mix(matcha, vec3(0.11, 0.24, 0.10), doneTxt * doneFade * 0.92);

      raku = mix(raku, matcha, bowlMask);
    }

    outCol = over(outCol, vec4(raku, pillMask));
  }

  // ----- Sculpted Natural Bamboo Chasen Whisk Tines -----
  float wVis = 1.0 - smoothstep(0.22, 0.72, parkOff);
  if (wVis > 0.001) {
    vec2 wp = p - vec2(drawX, sin(u_progress * 48.0) * 0.04 * (1.0 - u_done));
    float dWhisk = sdRoundBox(wp, vec2(0.28, 0.72), 0.18);
    float dSh = sdRoundBox(wp - vec2(0.05, -0.09), vec2(0.28, 0.72), 0.18);
    outCol = over(outCol, vec4(0.04, 0.09, 0.04, smoothstep(0.18, -0.03, dSh) * 0.38 * wVis));

    float wMask = aaStep(dWhisk) * wVis;
    if (wMask > 0.001) {
      // Fine parallel hand-split golden bamboo tines!
      float tines = 0.72 + 0.28 * sin(wp.y * 46.0);
      float thread = smoothstep(0.04, 0.01, abs(wp.x + 0.08));
      vec3 bamboo = vec3(0.88, 0.77, 0.50) * tines * (0.82 + 0.20 * smoothstep(-0.25, 0.25, -wp.x));
      bamboo = mix(bamboo, vec3(0.14, 0.13, 0.12), thread * 0.85);
      outCol = over(outCol, vec4(bamboo, wMask));
    }
  }

  return outCol;
}
`,
};
