import type { SwipeSkin } from '../core/types';

export const morseSkin: SwipeSkin = {
  id: 'morse',
  name: 'Morse Telegraph Tape',
  zhName: '莫尔斯电报打点',
  category: 'Transmit',
  tagline: 'Walnut & brass telegraph deck embossing rhythmic dot-dash Morse code onto paper tape',
  defaultLabel: 'Slide to transmit',
  defaultDoneLabel: '· − ·  SENT',
  soundPreset: 'morse',
  completionThreshold: 0.86,
  resetMaxOnCancel: false,
  labelStyle: {
    fontFamily: '"Courier New", "SF Mono", monospace',
    fontWeight: 700,
    fontSizeScale: 0.32,
    offsetX: 0.04,
  },
  doneStyle: {
    fontFamily: '"Courier New", "SF Mono", monospace',
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.0,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.68);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float tapProg = max(u_progress, u_maxProgress);
  float keyX = mix(startX, endX, u_progress);
  float tapeFront = mix(startX - 0.05, endX + 0.05, tapProg);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Rich lacquered antique mahogany telegraph desk frame
    float wood = vnoise(vec2(p.x * 2.5, p.y * 28.0));
    vec3 walnut = mix(vec3(0.24, 0.13, 0.07), vec3(0.40, 0.23, 0.12), wood);
    walnut *= mix(0.68, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Cream paper ticker-tape strip running across the center!
    float dTape = sdRoundBox(p, vec2(halfLen - 0.08, 0.66), 0.08);
    float tapeMask = aaStep(dTape);
    if (tapeMask > 0.001) {
      vec3 tape = vec3(0.96, 0.93, 0.85) + paperGrain(p) * 0.028;

      // Embossed cobalt-ink Morse code dots (·) & dashes (—) printed along upper tape margin behind keyX!
      if (p.x > startX && p.x < tapeFront && abs(p.y - 0.38) < 0.12 && tapProg > 0.02) {
        float cellId = floor(p.x * 2.8);
        float cellF  = fract(p.x * 2.8) - 0.5;
        float isDash = step(0.48, hash21(vec2(cellId, 8.3)));
        float halfW = mix(0.11, 0.34, isDash);
        float dMark = sdRoundBox(vec2(cellF, p.y - 0.38), vec2(halfW, 0.055), 0.045);
        tape = mix(tape, vec3(0.14, 0.24, 0.44), aaStep(dMark) * 0.90);
      }

      float lbl = sampleLabel(p + vec2(0.0, 0.12));
      float doneTxt = sampleDone(p + vec2(0.0, 0.12));
      float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

      tape = mix(tape, vec3(0.24, 0.18, 0.14), lbl * lblFade * 0.88);
      tape = mix(tape, vec3(0.76, 0.16, 0.14), doneTxt * doneFade * 0.96);

      walnut = mix(walnut, tape, tapeMask);
    }

    outCol = over(outCol, vec4(walnut, pillMask));
  }

  // ----- Antique Brass & Black Bakelite Straight Telegraph Key Knob -----
  vec2 kp = p - vec2(keyX, 0.0);
  float dBrassBase = sdRoundBox(kp, vec2(0.32, 0.72), 0.16);
  float dKnob = sdCircle(kp, 0.32);
  float dSh = sdRoundBox(kp - vec2(0.05, -0.09), vec2(0.32, 0.72), 0.16);
  outCol = over(outCol, vec4(0.05, 0.03, 0.01, smoothstep(0.18, -0.03, dSh) * 0.46));

  float bMask = aaStep(dBrassBase);
  if (bMask > 0.001) {
    vec3 brass = vec3(0.86, 0.71, 0.32) * (0.72 + 0.30 * smoothstep(-0.6, 0.6, kp.y));
    outCol = over(outCol, vec4(brass, bMask));
  }
  float kMask = aaStep(dKnob);
  if (kMask > 0.001) {
    float r = length(kp) / 0.32;
    float dome = sqrt(max(0.0, 1.0 - r * r));
    vec3 bakelite = vec3(0.14, 0.14, 0.16) * (0.55 + 0.65 * dome);
    // Amber Morse signal lamp glowing inside center of key while transmitting!
    float lamp = aaStep(sdCircle(kp, 0.12));
    float blink = 0.5 + 0.5 * sin(u_progress * 40.0 + u_done * 1.5);
    bakelite = mix(bakelite, vec3(1.0, 0.72, 0.18) * (0.4 + 0.7 * max(blink, u_done)), lamp);
    outCol = over(outCol, vec4(bakelite, kMask));
  }

  return outCol;
}
`,
};
