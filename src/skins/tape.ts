import type { SwipeSkin } from '../core/types';

export const tapeSkin: SwipeSkin = {
  id: 'tape',
  name: 'Cassette Tape Deck',
  zhName: '复古卡带磁带推进',
  category: 'Play',
  tagline: 'Smoked polycarbonate shell, dual spinning 6-tooth tape spools & retro deck transport latch',
  defaultLabel: 'Slide to play',
  defaultDoneLabel: 'PLAYING ▶',
  soundPreset: 'tape',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.26,
    letterSpacing: 1.0,
    uppercase: true,
    offsetX: 0.0,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.29,
    letterSpacing: 1.6,
    uppercase: true,
    offsetX: 0.0,
  },
  fragmentShader: /* glsl */ `
float sdTapeReel(vec2 p, float angle, out float teethMask, out float hubMask) {
  float r = length(p);
  float dOuter = r - 0.56;
  // White toothed inner spool hub
  float a = atan(p.y, p.x) + angle;
  float tooth = step(0.45, fract(a / TAU * 6.0));
  float hubR = 0.28 - tooth * 0.065;
  hubMask = aaStep(r - 0.34) * (1.0 - aaStep(r - hubR));
  teethMask = aaStep(r - 0.35) * (1.0 - aaStep(r - 0.16));
  return dOuter;
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.68);

  float startX = -halfLen + 0.12;
  float endX = halfLen - 0.16;
  float knobX = mix(startX, endX, u_progress);

  // Spools spin smoothly with drag progress AND keep turning slowly while PLAYING!
  float spin = u_progress * 9.0 + u_done * u_doneElapsed * 2.8;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Smoked retro polycarbonate cassette shell
    vec3 shell = vec3(0.155, 0.16, 0.175) * (0.90 + 0.14 * p.y);
    shell *= mix(0.66, 1.0, smoothstep(0.0, 0.13, edgeDist));
    // Retro cream & tangerine cassette label stripes along top & bottom edges
    float topStripe = aaStep(abs(p.y - 0.80) - 0.09) * step(abs(p.x), halfLen - 0.12);
    float botStripe = aaStep(abs(p.y + 0.80) - 0.09) * step(abs(p.x), halfLen - 0.12);
    shell = mix(shell, vec3(0.95, 0.44, 0.14), topStripe * 0.92);
    shell = mix(shell, vec3(0.93, 0.89, 0.80), botStripe * 0.88);

    // Recessed clear viewing window showing the twin magnetic tape spools!
    float dWin = sdRoundBox(p, vec2(halfLen - 0.05, 0.64), 0.22);
    float winMask = aaStep(dWin);
    if (winMask > 0.001) {
      vec3 winBg = vec3(0.08, 0.085, 0.095);

      // Left & right ferric-brown tape reels positioned cleanly flanking center readout
      vec2 leftCenter = vec2(-halfLen * 0.69, 0.0);
      vec2 rightCenter = vec2(halfLen * 0.69, 0.0);

      for (int i = 0; i < 2; i++) {
        vec2 cPos = (i == 0) ? leftCenter : rightCenter;
        float tapePackR = (i == 0) ? mix(0.56, 0.42, u_progress) : mix(0.42, 0.56, u_progress);
        vec2 rp = p - cPos;
        float dist = length(rp);

        // Ferric-brown magnetic tape pack with concentric groove shimmer
        float packMask = aaStep(dist - tapePackR) * (1.0 - aaStep(dist - 0.34));
        if (packMask > 0.001) {
          float rings = 0.88 + 0.12 * sin(dist * 95.0);
          vec3 ferric = vec3(0.32, 0.18, 0.11) * rings;
          winBg = mix(winBg, ferric, packMask);
        }

        // White 6-tooth rotating plastic spool hub
        float teethM, hubM;
        sdTapeReel(rp, -spin, teethM, hubM);
        winBg = mix(winBg, vec3(0.91, 0.90, 0.86), hubM);
        // Dark hollow center spindle hole
        float holeM = aaStep(dist - 0.17);
        winBg = mix(winBg, vec3(0.05, 0.055, 0.065), holeM);
      }

      // Subtle glossy acrylic window diagonal reflection
      float glassRef = smoothstep(0.30, 0.0, abs(p.x * 0.32 + p.y * 0.8 - 0.25)) * 0.09;
      winBg += vec3(0.85, 0.92, 1.0) * glassRef;

      // Center cassette readout label
      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

      winBg = mix(winBg, vec3(0.95, 0.93, 0.88), lbl * lblFade * 0.92);
      winBg = mix(winBg, vec3(1.0, 0.56, 0.18), doneTxt * doneFade * 0.96);

      shell = mix(shell, winBg, winMask);
    }

    outCol = over(outCol, vec4(shell, pillMask));
  }

  // ----- Tactile Chunky Brushed-Steel Tape Transport Slider -----
  vec2 kp = p - vec2(knobX, 0.0);
  float dKnob = sdRoundBox(kp, vec2(0.36, 0.68), 0.12);
  float dKnobSh = sdRoundBox(kp - vec2(0.05, -0.10), vec2(0.36, 0.68), 0.12);
  outCol = over(outCol, vec4(0.02, 0.02, 0.03, smoothstep(0.20, -0.04, dKnobSh) * 0.50));

  float knobMask = aaStep(dKnob);
  if (knobMask > 0.001) {
    float bevel = smoothstep(0.0, 0.09, -dKnob);
    float brush = brushedMetal(kp * 2.5, 0.0);
    float light = 0.68 + 0.30 * smoothstep(-0.6, 0.6, kp.y) + (brush - 0.5) * 0.10 + u_hover * 0.05;
    vec3 steel = vec3(0.80, 0.81, 0.82) * light * mix(0.65, 1.0, bevel);

    // Classic orange cassette PLAY triangle icon etched into handle
    vec2 tp = kp - vec2(0.02, 0.0);
    float tri = max(abs(tp.y) - (0.17 - tp.x * 0.72), -tp.x - 0.12);
    float triMask = aaStep(tri);
    vec3 triCol = mix(vec3(0.94, 0.42, 0.12), vec3(0.22, 0.95, 0.52), u_done);
    steel = mix(steel, triCol, triMask * 0.95);

    outCol = over(outCol, vec4(steel, knobMask));
  }

  return outCol;
}
`,
};
