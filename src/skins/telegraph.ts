import type { SwipeSkin } from '../core/types';

export const telegraphSkin: SwipeSkin = {
  id: 'telegraph',
  name: 'Nautical Brass Telegraph',
  zhName: '航海黄铜车钟推杆',
  category: 'Navigate',
  tagline: 'Maritime brass engine-order telegraph quadrant, navy enamel dial & double ship gong',
  defaultLabel: 'Push to full ahead',
  defaultDoneLabel: 'FULL AHEAD',
  soundPreset: 'telegraph',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.31,
    letterSpacing: 1.2,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.39,
    letterSpacing: 2.8,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.72);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.16;
  float leverX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float brush = brushedMetal(p * 1.6, 0.0);

    // Polished solid nautical brass heavy outer bezel
    vec3 brass = mix(vec3(0.48, 0.36, 0.14), vec3(0.92, 0.77, 0.36), 0.45 + 0.35 * p.y + (brush - 0.5) * 0.14);
    brass *= mix(0.66, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed deep maritime navy-enamel telegraph quadrant dial!
    float dDial = sdPill(p, halfLen - 0.06, 0.79);
    float dialMask = aaStep(dDial);
    if (dialMask > 0.001) {
      vec3 navy = mix(vec3(0.05, 0.11, 0.22), vec3(0.09, 0.18, 0.34), 0.5 + 0.5 * p.y);
      navy *= mix(0.72, 1.0, smoothstep(0.0, 0.16, -dDial));

      // Brass engine-order sector divider notches (STOP | SLOW | HALF | FULL)
      float span = endX - startX;
      if (p.x > startX && p.x < endX) {
        float u = (p.x - startX) / max(0.01, span);
        float notch = smoothstep(0.045, 0.015, abs(fract(u * 4.0) - 0.5));
        float notchY = smoothstep(0.50, 0.68, abs(p.y));
        navy = mix(navy, vec3(0.88, 0.73, 0.34), notch * notchY * 0.85);
      }

      // Glowing brass indicator track behind the pushed telegraph lever
      float trail = aaStep(abs(p.y) - 0.11) * aaStep(p.x - leverX) * aaStep(startX - p.x - 0.1);
      navy = mix(navy, vec3(0.94, 0.74, 0.26), trail * 0.65);

      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

      navy = mix(navy, vec3(0.96, 0.90, 0.74), lbl * lblFade * 0.90);
      navy = mix(navy, vec3(1.0, 0.85, 0.38), doneTxt * doneFade * 0.98);

      brass = mix(brass, navy, dialMask);
    }

    outCol = over(outCol, vec4(brass, pillMask));
  }

  // ----- Twin Red-Knobbed Brass Ship's Telegraph Lever -----
  vec2 lp = p - vec2(leverX, 0.0);
  float dStem = sdRoundBox(lp, vec2(0.11, 0.72), 0.05);
  float dKnobTop = sdCircle(lp - vec2(0.0, 0.50), 0.24);
  float dKnobBot = sdCircle(lp - vec2(0.0, -0.50), 0.24);
  float dAll = min(dStem, min(dKnobTop, dKnobBot));

  float dSh = sdRoundBox(lp - vec2(0.05, -0.09), vec2(0.24, 0.74), 0.18);
  outCol = over(outCol, vec4(0.02, 0.04, 0.08, smoothstep(0.20, -0.03, dSh) * 0.48));

  float stemM = aaStep(dStem);
  if (stemM > 0.001) {
    vec3 goldStem = vec3(0.92, 0.77, 0.36) * (0.72 + 0.30 * smoothstep(-0.1, 0.1, -lp.x));
    outCol = over(outCol, vec4(goldStem, stemM));
  }

  float knobsM = aaStep(min(dKnobTop, dKnobBot));
  if (knobsM > 0.001) {
    vec2 kp = (lp.y > 0.0) ? (lp - vec2(0.0, 0.50)) : (lp - vec2(0.0, -0.50));
    float r = clamp(length(kp) / 0.24, 0.0, 1.0);
    float dome = sqrt(max(0.0, 1.0 - r * r));
    float spec = pow(max(0.0, 1.0 - length(kp - vec2(-0.07, 0.08)) * 4.5), 3.0);
    vec3 crimsonKnob = mix(vec3(0.42, 0.05, 0.06), vec3(0.88, 0.16, 0.14), 0.3 + 0.7 * dome) + vec3(0.65, 0.45, 0.42) * spec;
    outCol = over(outCol, vec4(crimsonKnob, knobsM));
  }

  return outCol;
}
`,
};
