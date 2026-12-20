import type { SwipeSkin } from '../core/types';

export const caliperSkin: SwipeSkin = {
  id: 'caliper',
  name: 'Vernier Caliper',
  zhName: '游标卡尺精密测量',
  category: 'Calibrate',
  tagline: 'Lapped stainless-steel metric vernier beam, sliding jaw & backlit green precision LCD',
  defaultLabel: 'Slide jaw to calibrate',
  defaultDoneLabel: '42.00 mm · OK',
  soundPreset: 'caliper',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.30,
    letterSpacing: 1.0,
    offsetX: 0.06,
  },
  doneStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 800,
    fontSizeScale: 0.34,
    letterSpacing: 1.6,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.64);

  float startX = -halfLen + 0.36;
  float endX = halfLen - 0.16;
  float jawX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float brush = brushedMetal(p * 1.6, 0.0);

    // Satin-lapped hardened stainless-steel vernier beam
    vec3 steel = vec3(0.79, 0.81, 0.84) * (0.88 + 0.14 * p.y + (brush - 0.5) * 0.09);
    steel *= mix(0.72, 1.0, smoothstep(0.0, 0.12, edgeDist));

    // Laser-etched metric millimeter scale ticks along top & bottom edges of the steel beam!
    float scaleX = p.x + halfLen;
    float tick = smoothstep(0.13, 0.04, abs(fract(scaleX * 5.0) - 0.5));
    float major = step(0.95, abs(cos(scaleX * 5.0 * PI / 5.0)));
    float tickH = 0.16 + major * 0.12;
    float topTicks = smoothstep(0.92 - tickH, 0.94 - tickH, p.y) * smoothstep(0.94, 0.90, p.y);
    float botTicks = smoothstep(0.92 - tickH, 0.94 - tickH, -p.y) * smoothstep(0.94, 0.90, -p.y);
    steel = mix(steel, vec3(0.14, 0.16, 0.19), tick * max(topTicks, botTicks) * 0.88);

    // Center recessed digital caliper LCD window!
    float dLcd = sdRoundBox(p, vec2(halfLen - 0.25, 0.48), 0.10);
    float lcdMask = aaStep(dLcd);
    if (lcdMask > 0.001) {
      // Classic sage-green backlit Mitutoyo-style LCD screen!
      vec3 lcdCol = mix(vec3(0.62, 0.72, 0.58), vec3(0.72, 0.84, 0.66), 0.4 + 0.4 * u_done + 0.2 * p.y);
      lcdCol *= mix(0.78, 1.0, smoothstep(0.0, 0.10, -dLcd));

      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.06, 0.30, u_doneElapsed) * u_done;

      lcdCol = mix(lcdCol, vec3(0.11, 0.16, 0.12), lbl * lblFade * 0.88);
      lcdCol = mix(lcdCol, vec3(0.06, 0.12, 0.08), doneTxt * doneFade * 0.95);
      steel = mix(steel, lcdCol, lcdMask);
    }

    // Fixed reference steel jaw on far left
    float fixedJaw = aaStep(sdRoundBox(p - vec2(-halfLen - 0.12, 0.0), vec2(0.24, 0.82), 0.08));
    steel = mix(steel, vec3(0.62, 0.65, 0.69) * (0.85 + 0.2 * p.y), fixedJaw);

    outCol = over(outCol, vec4(steel, pillMask));
  }

  // ----- Precision Matte-Black Housing & Brass Thumb Roller Sliding Jaw -----
  vec2 jp = p - vec2(jawX, 0.0);
  float dJaw = sdRoundBox(jp, vec2(0.32, 0.80), 0.12);
  float dSh = sdRoundBox(jp - vec2(0.05, -0.09), vec2(0.32, 0.80), 0.12);
  outCol = over(outCol, vec4(0.05, 0.07, 0.09, smoothstep(0.18, -0.03, dSh) * 0.42));

  float jMask = aaStep(dJaw);
  if (jMask > 0.001) {
    float bevel = smoothstep(0.0, 0.08, -dJaw);
    vec3 body = vec3(0.18, 0.20, 0.23) * (0.78 + 0.24 * smoothstep(-0.7, 0.7, jp.y) + u_hover * 0.06) * mix(0.66, 1.0, bevel);
    // Tiny knurled brass thumb-wheel inset at bottom of jaw + yellow ZERO indicator stripe
    float thumbWheel = aaStep(sdCircle(jp - vec2(0.0, -0.34), 0.18));
    float zeroStripe = aaStep(sdRoundBox(jp - vec2(0.0, 0.26), vec2(0.16, 0.10), 0.04));
    body = mix(body, vec3(0.86, 0.72, 0.34) * (0.8 + 0.2 * sin(jp.x * 45.0)), thumbWheel);
    body = mix(body, vec3(0.98, 0.78, 0.14), zeroStripe);
    outCol = over(outCol, vec4(body, jMask));
  }

  return outCol;
}
`,
};
