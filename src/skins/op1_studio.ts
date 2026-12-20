import type { SwipeSkin } from '../core/types';

export const op1StudioSkin: SwipeSkin = {
  id: 'op1_studio',
  name: 'OP-1 Hardware Minimal',
  zhName: 'OP-1 极简硬件风',
  category: 'Modern UI',
  tagline: 'Bead-blasted aluminum body, signature 4-color Teenage Engineering dots & crisp OLED strip',
  defaultLabel: 'Slide to trigger',
  defaultDoneLabel: 'SYNC · 120 BPM',
  soundPreset: 'ui_crisp',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 600,
    fontSizeScale: 0.30,
    letterSpacing: 1.0,
    offsetX: 0.04,
  },
  doneStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 700,
    fontSizeScale: 0.33,
    letterSpacing: 1.6,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.50);

  float startX = -halfLen + 0.12;
  float endX = halfLen - 0.12;
  float thumbX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float blast = (vnoise(p * 135.0) - 0.5) * 0.02;

    // Bead-blasted light-grey anodized aluminum OP-1 chassis
    vec3 alu = vec3(0.86, 0.87, 0.885) + blast;
    alu *= mix(0.88, 1.0, smoothstep(0.0, 0.12, edgeDist));

    // Embedded sleek jet-black OLED display window in the center!
    float dOled = sdRoundBox(p, vec2(halfLen - 0.22, 0.62), 0.16);
    float oledMask = aaStep(dOled);
    if (oledMask > 0.001) {
      vec3 oled = vec3(0.055, 0.06, 0.07);
      // Iconic Teenage Engineering 4-color tiny status dots along bottom of OLED (blue, green, white, orange)!
      vec3 teCols[4];
      teCols[0] = vec3(0.24, 0.62, 0.98);
      teCols[1] = vec3(0.22, 0.86, 0.52);
      teCols[2] = vec3(0.95, 0.96, 0.98);
      teCols[3] = vec3(0.98, 0.44, 0.16);
      for (int i = 0; i < 4; i++) {
        float dx = -0.36 + float(i) * 0.24;
        float lit = step(float(i) * 0.25, u_progress + 0.05);
        float dDot = sdCircle(p - vec2(dx, -0.40), 0.065);
        oled = mix(oled, teCols[i] * (0.28 + 0.72 * lit), aaStep(dDot));
      }

      float lbl = sampleLabel(p - vec2(0.0, 0.06));
      float doneTxt = sampleDone(p - vec2(0.0, 0.06));
      float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.06, 0.30, u_doneElapsed) * u_done;

      oled = mix(oled, vec3(0.88, 0.90, 0.94), lbl * lblFade * 0.92);
      oled = mix(oled, vec3(0.32, 0.92, 0.60), doneTxt * doneFade * 0.98);

      alu = mix(alu, oled, oledMask);
    }

    outCol = over(outCol, vec4(alu, pillMask));
  }

  // ----- Sculpted Matte-White Chiclet Keycap Slider with Cobalt Dot -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float dKey = sdRoundBox(tp, vec2(0.56, 0.64), 0.16);
  float dSh = sdRoundBox(tp - vec2(0.03, -0.07), vec2(0.56, 0.64), 0.16);
  outCol = over(outCol, vec4(0.08, 0.10, 0.14, smoothstep(0.16, -0.03, dSh) * 0.34));

  float kMask = aaStep(dKey);
  if (kMask > 0.001) {
    float bevel = smoothstep(0.0, 0.08, -dKey);
    vec3 keycap = vec3(0.955, 0.96, 0.968) * (0.92 + 0.08 * smoothstep(-0.6, 0.6, tp.y)) * mix(0.84, 1.0, bevel);
    // Signature OP-1 blue/orange recessed indicator ring on keycap!
    float ring = aaStep(abs(length(tp) - 0.22) - 0.045);
    vec3 accent = mix(vec3(0.20, 0.56, 0.98), vec3(0.98, 0.42, 0.14), u_done);
    keycap = mix(keycap, accent, ring * 0.95);
    outCol = over(outCol, vec4(keycap, kMask));
  }

  return outCol;
}
`,
};
