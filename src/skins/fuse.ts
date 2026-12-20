import type { SwipeSkin } from '../core/types';

export const fuseSkin: SwipeSkin = {
  id: 'fuse',
  name: 'Glass Tube Fuse',
  zhName: '玻璃保险管通电',
  category: 'Circuit',
  tagline: 'Clear glass electronics fuse energizing a thin tungsten filament to incandescent amber',
  defaultLabel: 'Clip to energize',
  defaultDoneLabel: '250V · LIVE',
  soundPreset: 'fuse',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.32,
    letterSpacing: 1.2,
    uppercase: true,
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
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.68);

  float startX = -halfLen + 0.18;
  float endX = halfLen - 0.18;
  float clipX = mix(startX, endX, u_progress);

  float heat = smoothstep(0.15, 1.0, u_progress);
  float live = smoothstep(0.0, 0.25, u_doneElapsed) * u_done;
  float pulse = 0.92 + 0.08 * sin(u_time * 16.0);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Clear dark-backed borosilicate glass electronics fuse tube
    vec3 tube = mix(vec3(0.08, 0.095, 0.12), vec3(0.14, 0.16, 0.20), 0.5 + 0.5 * p.y);

    // ----- Internal Zig-Zag Tungsten Filament Wire Energizing Left-to-Right! -----
    float waveY = sin(p.x * 11.0) * 0.14;
    float wireDist = abs(p.y - waveY);
    float energizedPart = smoothstep(clipX + 0.12, clipX - 0.12, p.x);
    float wireGlowPower = max(energizedPart * heat, live) * pulse;

    // Warm incandescent amber-orange bloom flooding the entire glass tube!
    float tubeBloom = exp(-wireDist * 2.2) * wireGlowPower;
    tube += vec3(1.0, 0.45, 0.08) * tubeBloom * 0.62;
    tube += vec3(1.0, 0.88, 0.52) * exp(-wireDist * 14.0) * wireGlowPower * 0.95;

    // Physical metallic tungsten wire core (cold silver -> incandescent white-gold!)
    float wireMask = aaStep(wireDist - 0.032) * step(abs(p.x), halfLen - 0.05);
    vec3 wireCol = mix(vec3(0.56, 0.60, 0.64), vec3(1.0, 0.97, 0.82), wireGlowPower);
    tube = mix(tube, wireCol, wireMask);

    // Polished chrome metal fuse end-cap ferrules on both far left & far right caps!
    float ferrule = smoothstep(halfLen - 0.24, halfLen - 0.14, abs(p.x));
    float fBrush = brushedMetal(p * 2.4, 0.0);
    vec3 chromeCap = vec3(0.80, 0.82, 0.85) * (0.72 + 0.30 * p.y + (fBrush - 0.5) * 0.10);
    tube = mix(tube, chromeCap, ferrule);

    // Cylindrical glass tube top & bottom bright reflection stripes!
    float topRef = exp(-pow((p.y - 0.68) * 9.0, 2.0)) * 0.42 * (1.0 - ferrule * 0.5);
    float botRef = exp(-pow((p.y + 0.72) * 11.0, 2.0)) * 0.20 * (1.0 - ferrule * 0.5);
    tube += vec3(0.92, 0.96, 1.0) * (topRef + botRef);
    tube *= mix(0.70, 1.0, smoothstep(0.0, 0.12, edgeDist));

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    tube = mix(tube, vec3(0.88, 0.92, 0.96), lbl * lblFade * 0.90);
    tube = mix(tube, vec3(1.0, 0.95, 0.72), doneTxt * doneFade * 0.98);

    outCol = over(outCol, vec4(tube, pillMask));
  }

  // ----- Spring-Copper Fuse Contact Clip Sliding Along Glass Tube -----
  vec2 cp = p - vec2(clipX, 0.0);
  float dClip = sdRoundBox(cp, vec2(0.24, 0.86), 0.09);
  float dSh = sdRoundBox(cp - vec2(0.05, -0.09), vec2(0.24, 0.86), 0.09);
  outCol = over(outCol, vec4(0.04, 0.02, 0.01, smoothstep(0.18, -0.03, dSh) * 0.44));

  float cMask = aaStep(dClip);
  if (cMask > 0.001) {
    float bevel = smoothstep(0.0, 0.07, -dClip);
    vec3 copper = vec3(0.86, 0.50, 0.26) * (0.72 + 0.30 * smoothstep(-0.8, 0.8, cp.y) + u_hover * 0.06) * mix(0.66, 1.0, bevel);
    // Cutout center window showing the glowing filament right behind the copper clip!
    float windowCut = aaStep(sdRoundBox(cp, vec2(0.11, 0.44), 0.05));
    outCol = over(outCol, vec4(copper, cMask * (1.0 - windowCut * 0.85)));
  }

  return outCol;
}
`,
};
