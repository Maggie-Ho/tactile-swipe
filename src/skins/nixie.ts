import type { SwipeSkin } from '../core/types';

export const nixieSkin: SwipeSkin = {
  id: 'nixie',
  name: 'Nixie Tube Counter',
  zhName: '辉光管数字点亮',
  category: 'Count',
  tagline: 'Vintage glass Nixie tubes with hexagonal anode mesh & glowing neon-orange cathodes',
  defaultLabel: 'Charge nixie tubes',
  defaultDoneLabel: '1984 · LIT',
  soundPreset: 'nixie',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 600,
    fontSizeScale: 0.32,
    letterSpacing: 1.8,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 700,
    fontSizeScale: 0.42,
    letterSpacing: 3.4,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.09, 0.74);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float barX = mix(startX, endX, u_progress);
  float pulse = 0.94 + 0.06 * sin(u_time * 24.0);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Smoked dark glass Soviet IN-14 Nixie vacuum tube enclosure!
    vec3 glass = vec3(0.06, 0.045, 0.04) * (0.90 + 0.14 * p.y);

    // Authentic delicate hexagonal anode wire mesh grid inside the Nixie glass!
    vec2 mUV = p * 9.5;
    float mesh1 = smoothstep(0.09, 0.02, abs(fract(mUV.x + mUV.y * 0.58) - 0.5));
    float mesh2 = smoothstep(0.09, 0.02, abs(fract(mUV.x - mUV.y * 0.58) - 0.5));
    float hexMesh = max(mesh1, mesh2);
    glass += vec3(0.14, 0.11, 0.10) * hexMesh * 0.35;

    // Warm neon-orange cathode plasma discharge flooding behind the energized barX!
    float energized = smoothstep(barX + 0.20, barX - 0.25, p.x) * step(0.02, u_progress);
    float glowField = exp(-abs(p.y) * 1.9) * energized * pulse;
    glass += vec3(0.96, 0.32, 0.04) * glowField * 0.42;

    // Glowing Nixie neon-orange cathode lettering with double halo bloom!
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.06, 0.32, u_doneElapsed) * u_done;

    // Unlit prompt glows softly like pre-heated cathode wire
    vec3 warmFilament = vec3(1.0, 0.52, 0.16);
    glass = mix(glass, warmFilament, lbl * lblFade * (0.55 + 0.45 * energized));

    // Incandescent bright neon-orange Nixie discharge on 1984 · LIT!
    float haloTxt = sampleDone(p + vec2(0.03, 0.0)) + sampleDone(p - vec2(0.03, 0.0)) + sampleDone(p + vec2(0.0, 0.03)) + sampleDone(p - vec2(0.0, 0.03));
    glass += vec3(1.0, 0.34, 0.04) * haloTxt * doneFade * 0.35 * pulse;
    glass = mix(glass, vec3(1.0, 0.82, 0.38), doneTxt * doneFade * 0.98);

    // Subtle glass vacuum tube specular top reflection + brass socket end caps
    glass += vec3(0.95, 0.88, 0.82) * exp(-pow((p.y - 0.68) * 9.0, 2.0)) * 0.24;
    glass *= mix(0.68, 1.0, smoothstep(0.0, 0.13, edgeDist));

    outCol = over(outCol, vec4(glass, pillMask));
  }

  // ----- Aged Copper High-Voltage Bus Selector Slider -----
  vec2 cp = p - vec2(barX, 0.0);
  float dBar = sdRoundBox(cp, vec2(0.20, 0.78), 0.09);
  float dSh = sdRoundBox(cp - vec2(0.05, -0.09), vec2(0.20, 0.78), 0.09);
  outCol = over(outCol, vec4(0.04, 0.01, 0.0, smoothstep(0.18, -0.03, dSh) * 0.48));

  float bMask = aaStep(dBar);
  if (bMask > 0.001) {
    float bevel = smoothstep(0.0, 0.07, -dBar);
    vec3 copper = vec3(0.84, 0.48, 0.24) * (0.72 + 0.30 * smoothstep(-0.7, 0.7, cp.y) + u_hover * 0.06) * mix(0.64, 1.0, bevel);
    // Warm neon indicator slit on copper bar
    float slit = aaStep(sdRoundBox(cp, vec2(0.045, 0.42), 0.02));
    copper = mix(copper, vec3(1.0, 0.62, 0.16), slit * (0.4 + 0.6 * u_progress));
    outCol = over(outCol, vec4(copper, bMask));
  }

  return outCol;
}
`,
};
