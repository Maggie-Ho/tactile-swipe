import type { SwipeSkin } from '../core/types';

export const op1StudioSkin: SwipeSkin = {
  id: 'op1_studio',
  name: 'OP-1 Hardware Minimal',
  zhName: 'OP-1 极简硬件风',
  category: 'Modern UI',
  tagline: 'CNC bead-blasted aluminum body, edge-to-edge live synth OLED display & Teenage Engineering keycap encoder',
  defaultLabel: 'SLIDE TO RENDER',
  defaultDoneLabel: 'RENDERED ✓',
  soundPreset: 'ui_crisp',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousIdleAnimation: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 600,
    fontSizeScale: 0.28,
    letterSpacing: 1.2,
    offsetX: 0.05,
  },
  doneStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 700,
    fontSizeScale: 0.31,
    letterSpacing: 1.8,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.62);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.14;
  float thumbX = mix(startX, endX, u_progress);
  float doneT = smoothstep(0.0, 0.26, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float blast = (vnoise(p * 155.0) - 0.5) * 0.020 + (brushedMetal(p * 1.4, 0.0) - 0.5) * 0.018;

    // CNC-milled bead-blasted anodized silver aluminum unibody (Teenage Engineering OP-1 Field)
    vec3 alu = vec3(0.84, 0.852, 0.868) + blast;
    float chamfer = smoothstep(0.14, 0.0, edgeDist);
    alu += vec3(0.11, 0.12, 0.13) * chamfer * smoothstep(-0.2, 0.85, p.y);
    alu -= vec3(0.14, 0.15, 0.16) * chamfer * smoothstep(0.2, -0.85, p.y);

    // Flush edge-to-edge pill-contoured jet-black OLED display glass (zero awkward dead ears!)
    float dOled = sdPill(p, halfLen - 0.03, 0.78);
    float oledMask = aaStep(dOled);
    if (oledMask > 0.001) {
      float oledEdge = clamp(-dOled, 0.0, 1.0);
      vec3 oled = vec3(0.038, 0.042, 0.050);

      // Subtle OLED scanline micro-texture & curved anti-reflective glass catchlight
      float scan = 0.96 + 0.04 * sin(p.y * 95.0);
      oled *= scan;
      float glassSheen = smoothstep(0.25, 0.90, p.y) * smoothstep(0.0, 0.12, oledEdge);
      oled += vec3(0.05, 0.06, 0.08) * glassSheen;

      // Iconic Teenage Engineering 4-color synth palette: Blue, Ochre, Mint, Vermilion
      vec3 teBlue = vec3(0.26, 0.66, 1.00);
      vec3 teMint = vec3(0.20, 0.88, 0.56);
      vec3 teOchre = vec3(0.98, 0.78, 0.24);
      vec3 teOrange = vec3(1.00, 0.42, 0.16);

      // Live vector synthesizer waveform scrolling along the lower OLED band (reacts to progress & velocity!)
      float waveX = p.x;
      float amp = 0.07 + 0.10 * u_progress + clamp(abs(u_velocity) * 0.06, 0.0, 0.12);
      float freq = 3.2 + u_progress * 4.5;
      float waveY = -0.36 + sin(waveX * freq - u_time * (2.6 + u_progress * 3.5)) * amp * sin(waveX * 1.4 + u_time * 1.1);
      float dWave = abs(p.y - waveY);
      float waveCore = exp(-dWave * 42.0);
      float waveGlow = exp(-dWave * 11.0) * 0.35;
      vec3 waveCol = mix(teBlue, teMint, clamp(step(p.x, thumbX) * 0.85 + doneT, 0.0, 1.0));
      // Modulate waveform color cleanly by active segment
      if (p.x > thumbX && u_done < 0.5) {
        waveCol = mix(vec3(0.22, 0.28, 0.36), teBlue, 0.42);
      }
      oled += waveCol * (waveCore * 0.92 + waveGlow) * smoothstep(-halfLen + 0.3, -halfLen + 0.8, p.x) * smoothstep(halfLen - 0.92, halfLen - 1.32, p.x);

      // Subtle TE 4-channel micro LED meter bars in bottom-right corner
      for (int i = 0; i < 4; i++) {
        float bx = halfLen - 0.76 + float(i) * 0.14;
        float barH = 0.05 + 0.07 * (0.5 + 0.5 * sin(u_time * 3.4 + float(i) * 1.7 + u_progress * 6.0));
        float dBar = sdBox(p - vec2(bx, -0.54 + barH), vec2(0.032, barH));
        vec3 bCol = i == 0 ? teBlue : (i == 1 ? teMint : (i == 2 ? teOchre : teOrange));
        float lit = step(float(i) * 0.25, u_progress + 0.08);
        oled = mix(oled, bCol * (0.35 + 0.65 * lit), aaStep(dBar) * 0.92);
      }

      // Crisp 1px dark anodized gasket bezel around OLED
      float gasket = smoothstep(px * 2.8, px * 0.35, oledEdge);
      oled = mix(oled, vec3(0.22, 0.24, 0.28), gasket * 0.85);

      float lbl = sampleLabel(p - vec2(0.0, 0.14));
      float doneTxt = sampleDone(p - vec2(0.0, 0.14));
      float lblFade = 1.0 - smoothstep(0.0, 0.18, u_doneElapsed) * u_done;

      oled = mix(oled, vec3(0.92, 0.94, 0.97), lbl * lblFade * 0.95);
      oled = mix(oled, vec3(0.32, 0.96, 0.66), doneTxt * doneT * 0.99);

      alu = mix(alu, oled, oledMask);
    }

    outCol = over(outCol, vec4(alu, pillMask));
  }

  // ----- Sculpted Warm-White PBT Tactile Encoder Keycap Slider -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float pressScale = 1.0 - u_press * 0.035;
  vec2 kSize = vec2(0.62, 0.66) * pressScale;
  float dKey = sdRoundBox(tp, kSize, 0.22);
  float dSh = sdRoundBox(tp - vec2(0.03, -0.08), kSize, 0.22);
  outCol = over(outCol, vec4(0.01, 0.02, 0.04, smoothstep(0.20, -0.03, dSh) * 0.55));

  float kMask = aaStep(dKey);
  if (kMask > 0.001) {
    float edgeK = clamp(-dKey, 0.0, 1.0);
    float micro = (vnoise(tp * 135.0) - 0.5) * 0.014;
    // Matte sculpted PBT keycap with crisp top specular chamfer & subtle concave center dish
    vec3 keycap = vec3(0.945, 0.948, 0.952) + micro;
    float topBevel = smoothstep(0.14, 0.0, edgeK);
    keycap += vec3(0.05) * topBevel * smoothstep(-0.2, 0.85, tp.y);
    keycap -= vec3(0.13, 0.14, 0.15) * topBevel * smoothstep(0.2, -0.85, tp.y);
    float dish = smoothstep(0.45, 0.0, length(tp)) * (-tp.y * 0.06);
    keycap += vec3(dish);

    // Signature Teenage Engineering color-coded circular encoder cap (Blue -> Vermilion on done)
    float ringD = abs(length(tp) - 0.23) - 0.042;
    vec3 accent = mix(vec3(0.20, 0.58, 0.98), vec3(0.98, 0.39, 0.14), doneT);
    keycap = mix(keycap, accent, aaStep(ringD) * 0.96);

    // Tiny crisp hardware LED status dot at top-right of keycap
    float ledD = sdCircle(tp - vec2(0.36, 0.38), 0.055);
    vec3 ledCol = mix(vec3(0.20, 0.58, 0.98), vec3(0.18, 0.88, 0.52), doneT);
    keycap = mix(keycap, ledCol, aaStep(ledD) * 0.95);

    outCol = over(outCol, vec4(keycap, kMask));
  }

  return outCol;
}
`,
};
