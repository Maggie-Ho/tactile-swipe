import type { SwipeSkin } from '../core/types';

export const tunerSkin: SwipeSkin = {
  id: 'tuner',
  name: 'Analog FM Radio Dial',
  zhName: '复古收音机调频针',
  category: 'Tune',
  tagline: '1970s walnut Hi-Fi backlit dial glass, glowing vermilion tuning needle & stereo lock',
  defaultLabel: 'Tune to 104.5 FM',
  defaultDoneLabel: 'STEREO · 104.5',
  soundPreset: 'tuner',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.31,
    letterSpacing: 1.4,
    uppercase: true,
    offsetX: 0.02,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.36,
    letterSpacing: 2.2,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.70);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.24;
  float needleX = mix(startX, endX, u_progress);
  float locked = smoothstep(0.0, 0.25, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Warm 1970s walnut receiver wood bezel
    float walnutG = vnoise(vec2(p.x * 2.5, p.y * 28.0));
    vec3 walnut = mix(vec3(0.24, 0.14, 0.08), vec3(0.42, 0.25, 0.14), walnutG);
    walnut *= (0.86 + 0.16 * p.y) * mix(0.66, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed warm amber backlit Hi-Fi receiver glass dial
    float dGlass = sdPill(p, halfLen - 0.08, 0.78);
    float glassMask = aaStep(dGlass);
    if (glassMask > 0.001) {
      vec3 dial = vec3(0.07, 0.09, 0.11);
      // Warm tungsten edge backlighting glow across dial glass
      float backlight = exp(-abs(p.y) * 1.1) * (0.45 + 0.35 * locked);
      dial += vec3(0.32, 0.24, 0.10) * backlight;

      // Glowing vintage frequency scale bar & MHz calibration ticks along top/bottom!
      float trackU = clamp((p.x - startX) / max(0.01, endX - startX), 0.0, 1.0);
      if (p.x > startX - 0.1 && p.x < endX + 0.1) {
        float ticks = smoothstep(0.12, 0.04, abs(fract(trackU * 24.0) - 0.5));
        float major = step(0.92, abs(cos(trackU * 24.0 * PI * 0.25)));
        float tickMask = ticks * smoothstep(0.10 + major * 0.08, 0.08 + major * 0.08, abs(p.y - 0.52));
        dial = mix(dial, vec3(0.96, 0.74, 0.30), tickMask * 0.85);
        // Horizontal frequency rail line
        float hRail = smoothstep(0.02, 0.005, abs(p.y - 0.42));
        dial = mix(dial, vec3(0.45, 0.78, 0.88), hRail * 0.65);
      }

      // Subtle glowing turquoise Stereo indicator dot on far right
      float stereoDot = aaStep(sdCircle(p - vec2(halfLen + 0.15, 0.0), 0.14));
      vec3 stereoCol = mix(vec3(0.16, 0.18, 0.20), vec3(0.24, 0.98, 0.68), locked);
      dial = mix(dial, stereoCol, stereoDot);
      dial += vec3(0.12, 0.90, 0.60) * exp(-length(p - vec2(halfLen + 0.15, 0.0)) * 2.6) * locked * 0.45;

      // Readout labels
      float lbl = sampleLabel(p + vec2(0.0, 0.16));
      float doneTxt = sampleDone(p + vec2(0.0, 0.14));
      float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

      dial = mix(dial, vec3(0.95, 0.84, 0.56), lbl * lblFade * 0.88);
      dial = mix(dial, vec3(0.42, 0.98, 0.78), doneTxt * doneFade * 0.96);

      // Crisp curved glass reflection highlight
      float glassSheen = smoothstep(0.22, 0.0, abs(p.y - 0.56)) * 0.08;
      dial += vec3(0.85, 0.94, 1.0) * glassSheen;

      walnut = mix(walnut, dial, glassMask);
    }

    outCol = over(outCol, vec4(walnut, pillMask));
  }

  // ----- Illuminated Glowing Vermilion FM Tuning Needle & Aluminum Carrier -----
  vec2 np = p - vec2(needleX, 0.0);
  float dNeedle = sdRoundBox(np, vec2(0.065, 0.78), 0.03);
  float dCap = sdRoundBox(np - vec2(0.0, -0.60), vec2(0.22, 0.22), 0.08);

  // Soft warm neon-orange glow emanating from the translucent backlit needle!
  float needleGlow = exp(-abs(np.x) * 7.5) * smoothstep(0.85, 0.5, abs(np.y));
  outCol = over(outCol, vec4(vec3(1.0, 0.34, 0.12), needleGlow * 0.42));

  float nMask = aaStep(dNeedle);
  if (nMask > 0.001) {
    vec3 redGlow = mix(vec3(0.96, 0.24, 0.10), vec3(1.0, 0.76, 0.48), smoothstep(0.06, 0.0, abs(np.x)));
    outCol = over(outCol, vec4(redGlow, nMask));
  }
  float cMask = aaStep(dCap);
  if (cMask > 0.001) {
    vec3 silver = vec3(0.82, 0.84, 0.87) * (0.74 + 0.28 * smoothstep(-0.2, 0.2, np.y + 0.6));
    outCol = over(outCol, vec4(silver, cMask));
  }

  return outCol;
}
`,
};
