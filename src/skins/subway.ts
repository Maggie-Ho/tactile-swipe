import type { SwipeSkin } from '../core/types';

export const subwaySkin: SwipeSkin = {
  id: 'subway',
  name: 'Metro Turnstile',
  zhName: '地铁三辊闸通行',
  category: 'Pass',
  tagline: 'Brushed stainless transit gate with animated LED chevron arrows & NFC green pass',
  defaultLabel: 'Push gate to pass',
  defaultDoneLabel: 'PASS · GO ▶',
  soundPreset: 'subway',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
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
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.66);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float barX = mix(startX, endX, u_progress);
  float cleared = smoothstep(0.0, 0.22, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float brush = brushedMetal(p * 1.5, 0.0);

    // Brushed stainless-steel modern metro station fare-gate housing
    vec3 steel = vec3(0.75, 0.78, 0.81) * (0.88 + 0.15 * p.y + (brush - 0.5) * 0.09);
    steel *= mix(0.68, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Recessed glossy dark-glass LED status indicator bay
    float dBay = sdPill(p, halfLen - 0.08, 0.76);
    float bayMask = aaStep(dBay);
    if (bayMask > 0.001) {
      vec3 glass = vec3(0.07, 0.09, 0.11);

      // Animated transit chevron LED arrows sweeping rightward (amber -> emerald on PASS!)
      float chevPitch = 0.72;
      float cx = fract((p.x - u_time * 0.7) / chevPitch) - 0.5;
      float chev = smoothstep(0.11, 0.03, abs(cx - abs(p.y) * 0.35)) * step(abs(p.y), 0.54);
      vec3 ledCol = mix(vec3(0.98, 0.68, 0.12), vec3(0.14, 0.96, 0.54), max(cleared, step(p.x, barX) * 0.7));
      glass = mix(glass, ledCol, chev * 0.38);

      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.06, 0.30, u_doneElapsed) * u_done;

      glass = mix(glass, vec3(0.95, 0.96, 0.98), lbl * lblFade * 0.90);
      glass = mix(glass, vec3(0.24, 1.0, 0.60), doneTxt * doneFade * 0.98);
      // Subtle emerald glass aura when gate opens!
      glass += vec3(0.08, 0.85, 0.45) * exp(-abs(p.y) * 2.4) * cleared * 0.22;

      steel = mix(steel, glass, bayMask);
    }

    outCol = over(outCol, vec4(steel, pillMask));
  }

  // ----- Gleaming Cylindrical Stainless-Steel Metro Turnstile Arm Bar -----
  vec2 bp = p - vec2(barX, 0.0);
  float dBar = sdRoundBox(bp, vec2(0.22, 0.82), 0.14);
  float dSh = sdRoundBox(bp - vec2(0.06, -0.09), vec2(0.22, 0.82), 0.14);
  outCol = over(outCol, vec4(0.02, 0.04, 0.06, smoothstep(0.18, -0.03, dSh) * 0.48));

  float bMask = aaStep(dBar);
  if (bMask > 0.001) {
    float cyl = 0.62 + 0.40 * cos(clamp(bp.x / 0.22, -1.0, 1.0) * 1.45);
    float spec = exp(-pow((bp.x + 0.05) * 14.0, 2.0)) * 0.42;
    vec3 chromeBar = vec3(0.82, 0.85, 0.89) * cyl + vec3(spec);
    // Illuminated transit LED accent ring around center of turnstile bar
    float ledRing = aaStep(abs(bp.y) - 0.11);
    chromeBar = mix(chromeBar, mix(vec3(0.98, 0.68, 0.12), vec3(0.18, 0.98, 0.56), cleared), ledRing * 0.92);
    outCol = over(outCol, vec4(chromeBar, bMask));
  }

  return outCol;
}
`,
};
