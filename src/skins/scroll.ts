import type { SwipeSkin } from '../core/types';

export const scrollSkin: SwipeSkin = {
  id: 'scroll',
  name: 'Calligraphy Ink Brush',
  zhName: '宣纸毛笔行墨',
  category: 'Sign',
  tagline: 'Gold-flecked Xuan rice paper, sumi-e ink brush sweep & crimson cinnabar artist seal',
  defaultLabel: 'Brush to sign',
  defaultDoneLabel: 'SIGNED · 印',
  soundPreset: 'scroll',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.58);

  float startX = -halfLen + 0.16;
  float endX = halfLen + 0.18;
  float strokeProg = max(u_progress, u_maxProgress);
  float brushX = mix(startX, endX, u_progress);
  float strokeFront = mix(startX - 0.1, endX + 0.35, strokeProg);
  float parkOff = smoothstep(0.08, 0.52, u_doneElapsed) * u_done;
  float drawX = brushX + parkOff * 1.3;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float grain = paperGrain(p);

    // Warm antique Xuan rice paper with delicate scattered gold leaf flecks!
    vec3 xuan = vec3(0.962, 0.942, 0.892) + grain * 0.032;
    float fleck = smoothstep(0.955, 0.99, vnoise(p * 26.0 + 3.7));
    xuan = mix(xuan, vec3(0.88, 0.72, 0.30), fleck * 0.80);
    xuan *= mix(0.86, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Expressive sumi-e ink brush wash with dry-brush bristle streaks (飞白 feibai)!
    float bristle = vnoise(vec2(p.x * 2.2, p.y * 36.0));
    float organicY = 0.54 + (fbm(vec2(p.x * 2.8, 1.7)) - 0.5) * 0.24;
    float inStrokeX = smoothstep(strokeFront + 0.08, strokeFront - 0.18, p.x) * step(0.02, strokeProg);
    float inStrokeY = smoothstep(organicY + 0.06, organicY - 0.10, abs(p.y));
    float dryBrush = smoothstep(0.18, 0.65, bristle + (1.0 - abs(p.y) / max(0.2, organicY)) * 0.55);
    float inkMask = inStrokeX * inStrokeY * dryBrush;

    vec3 sumi = vec3(0.11, 0.115, 0.125) * (0.85 + 0.25 * (1.0 - bristle));
    vec3 surface = mix(xuan, sumi, inkMask * 0.90);

    // Prompt on bare rice paper vs crisp paper-white calligraphy text inside the sumi-e ink wash!
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.02, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.36, u_doneElapsed) * u_done;

    surface = mix(surface, vec3(0.24, 0.20, 0.16), lbl * lblFade * (1.0 - inkMask * 0.85) * 0.86);
    surface = mix(surface, vec3(0.97, 0.95, 0.90), doneTxt * doneFade * 0.96);

    // Traditional crimson cinnabar artist hanko square seal stamping on the far right upon completion!
    float sealAlpha = smoothstep(0.12, 0.32, u_doneElapsed) * u_done;
    if (sealAlpha > 0.001) {
      vec2 sp = p - vec2(halfLen - 0.12, 0.0);
      float dSeal = sdRoundBox(sp, vec2(0.32, 0.32), 0.04);
      float dSealInner = sdRoundBox(sp, vec2(0.23, 0.23), 0.02);
      float sealDistress = 0.80 + 0.25 * vnoise(p * 42.0);
      float sealRing = aaStep(dSeal) - aaStep(dSealInner) * 0.65;
      surface = mix(surface, vec3(0.80, 0.14, 0.12), clamp(sealRing, 0.0, 1.0) * sealAlpha * sealDistress * 0.92);
    }

    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- Natural Bamboo Calligraphy Brush Tip & Ink-Dipped Wolf Hair -----
  float bVis = 1.0 - smoothstep(0.22, 0.74, parkOff);
  if (bVis > 0.001) {
    vec2 bp = rot2(-0.22) * (p - vec2(drawX, 0.12));
    float dTuft = sdRoundBox(bp - vec2(0.08, -0.22), vec2(0.16, 0.28), 0.14);
    float dShaft = sdRoundBox(bp - vec2(-0.18, 0.28), vec2(0.16, 0.50), 0.07);
    float dSh = sdRoundBox(rot2(-0.22) * (p - vec2(drawX + 0.07, 0.02)), vec2(0.22, 0.62), 0.14);
    outCol = over(outCol, vec4(0.14, 0.12, 0.08, smoothstep(0.22, -0.03, dSh) * 0.32 * bVis));

    float tMask = aaStep(dTuft) * bVis;
    if (tMask > 0.001) {
      vec3 tuft = mix(vec3(0.08, 0.08, 0.09), vec3(0.72, 0.66, 0.56), smoothstep(-0.32, 0.02, bp.y));
      outCol = over(outCol, vec4(tuft, tMask));
    }
    float sMask = aaStep(dShaft) * bVis;
    if (sMask > 0.001) {
      float node = smoothstep(0.04, 0.01, abs(bp.y - 0.34));
      vec3 bamboo = vec3(0.82, 0.68, 0.42) * (0.76 + 0.26 * smoothstep(-0.15, 0.15, -bp.x));
      bamboo = mix(bamboo, vec3(0.54, 0.40, 0.22), node * 0.75);
      outCol = over(outCol, vec4(bamboo, sMask));
    }
  }

  return outCol;
}
`,
};
