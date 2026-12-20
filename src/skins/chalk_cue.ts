import type { SwipeSkin } from '../core/types';

export const chalkCueSkin: SwipeSkin = {
  id: 'chalk_cue',
  name: 'Billiards Cue Break',
  zhName: '台球巧克杆击球',
  category: 'Break',
  tagline: 'Tournament royal-blue Simonis baize, maple cue stick & ivory cue ball 8-ball break',
  defaultLabel: 'Strike the break',
  defaultDoneLabel: '8-BALL BREAK',
  soundPreset: 'chalk_cue',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.34,
    offsetX: 0.02,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.39,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.68);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.18;
  float ballX = mix(startX, endX, u_progress);
  float burst = smoothstep(0.0, 0.45, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Tournament royal-blue Simonis worsted wool billiards cloth!
    float feltTex = (vnoise(p * 115.0) - 0.5) * 0.045;
    vec3 baize = mix(vec3(0.06, 0.24, 0.46), vec3(0.11, 0.39, 0.68), 1.0 - length(p * vec2(0.18, 0.72))) + feltTex;
    // Subtle dark mahogany cushion rail frame
    float rail = smoothstep(0.14, 0.03, edgeDist);
    baize = mix(baize, vec3(0.24, 0.12, 0.08), rail * 0.88);

    // Faint white dotted aiming guideline ahead of the cue ball!
    if (p.x > ballX + 0.3 && p.x < endX && u_done < 0.5) {
      float aimDots = smoothstep(0.045, 0.015, abs(p.y)) * step(0.45, fract(p.x * 3.2));
      baize = mix(baize, vec3(0.88, 0.95, 1.0), aimDots * 0.40);
    }

    // Glossy black 8-ball & colored solids bursting smoothly apart on completion!
    vec3 ballCols[3];
    ballCols[0] = vec3(0.08, 0.08, 0.10); // 8-ball black
    ballCols[1] = vec3(0.92, 0.72, 0.12); // 1-ball yellow
    ballCols[2] = vec3(0.84, 0.18, 0.16); // 3-ball red

    for (int i = 0; i < 3; i++) {
      float fi = float(i) - 1.0;
      vec2 pos = vec2(halfLen + 0.06 - abs(fi) * 0.22, fi * 0.36);
      pos += vec2(0.7 + abs(fi) * 0.4, fi * 0.85) * burst;
      vec2 bp = p - pos;
      float dObj = sdCircle(bp, 0.24);
      float mObj = aaStep(dObj) * (1.0 - smoothstep(0.45, 0.95, burst));
      if (mObj > 0.001) {
        float spec = pow(max(0.0, 1.0 - length(bp - vec2(-0.08, 0.09)) * 4.2), 3.0);
        vec3 c = ballCols[i] * (0.72 + 0.35 * smoothstep(-0.24, 0.24, bp.y)) + vec3(0.95) * spec * 0.85;
        baize = mix(baize, c, mObj);
      }
    }

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.06, 0.32, u_doneElapsed) * u_done;

    baize = mix(baize, vec3(0.95, 0.98, 1.0), lbl * lblFade * 0.90);
    baize = mix(baize, vec3(1.0, 0.92, 0.42), doneTxt * doneFade * 0.98);

    outCol = over(outCol, vec4(baize, pillMask));
  }

  // ----- Glossy Phenolic Ivory Cue Ball with Subtle Red Pro-Cup Dot -----
  vec2 qp = p - vec2(ballX, 0.0);
  float qR = 0.54;
  float dCue = sdCircle(qp, qR);
  float dSh = sdCircle(qp - vec2(0.05, -0.09), qR);
  outCol = over(outCol, vec4(0.02, 0.07, 0.14, smoothstep(0.18, -0.03, dSh) * 0.48));

  float qMask = aaStep(dCue);
  if (qMask > 0.001) {
    float r = length(qp) / qR;
    float dome = sqrt(max(0.0, 1.0 - r * r));
    vec3 ivory = mix(vec3(0.76, 0.74, 0.68), vec3(0.99, 0.98, 0.94), 0.3 + 0.7 * dome);
    // Rotating red Pro-Cup cue ball spin dot!
    vec2 rp = rot2(u_progress * 10.0) * qp;
    ivory = mix(ivory, vec3(0.84, 0.16, 0.14), aaStep(sdCircle(rp - vec2(0.18, 0.10), 0.075)));
    float spec = pow(max(0.0, 1.0 - length(qp - vec2(-0.18, 0.20)) * 2.5), 4.0);
    ivory += vec3(1.0) * spec * 0.85;
    outCol = over(outCol, vec4(ivory, qMask));
  }

  return outCol;
}
`,
};
