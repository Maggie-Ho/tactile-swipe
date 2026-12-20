import type { SwipeSkin } from '../core/types';

export const compassSkin: SwipeSkin = {
  id: 'compass',
  name: 'Brass Marine Compass',
  zhName: '航海黄铜罗盘校准',
  category: 'Orient',
  tagline: 'Aged nautical parchment rose, solid brass bezel & magnetic needle locking onto True North',
  defaultLabel: 'Align to True North',
  defaultDoneLabel: 'NORTH · 000°',
  soundPreset: 'compass',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.32,
    letterSpacing: 1.0,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.37,
    letterSpacing: 2.4,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.68);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float compX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float brush = brushedMetal(p * 1.5, 0.0);

    // Antique brushed marine brass bezel housing
    vec3 brass = mix(vec3(0.46, 0.35, 0.14), vec3(0.86, 0.72, 0.34), 0.45 + 0.35 * p.y + (brush - 0.5) * 0.14);
    brass *= mix(0.66, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Recessed vintage parchment nautical chart dial
    float dChart = sdPill(p, halfLen - 0.06, 0.80);
    float chartMask = aaStep(dChart);
    if (chartMask > 0.001) {
      float grain = paperGrain(p);
      vec3 chart = vec3(0.95, 0.91, 0.82) + grain * 0.03;
      chart *= mix(0.82, 1.0, smoothstep(0.0, 0.18, -dChart));

      // Fine nautical azimuth degree ticks along top & bottom borders
      float u = clamp((p.x - startX) / max(0.01, endX - startX), 0.0, 1.0);
      if (p.x > startX && p.x < endX) {
        float tCell = smoothstep(0.12, 0.04, abs(fract(u * 24.0) - 0.5));
        float major = step(0.92, abs(cos(u * 24.0 * PI * 0.25)));
        float tMask = tCell * max(smoothstep(0.68 - major * 0.08, 0.70 - major * 0.08, p.y), smoothstep(0.68 - major * 0.08, 0.70 - major * 0.08, -p.y));
        chart = mix(chart, vec3(0.24, 0.19, 0.14), tMask * 0.72);
      }

      // Faint nautical rhumb lines radiating from center
      float rhumb = smoothstep(0.018, 0.004, abs(p.y));
      chart = mix(chart, vec3(0.58, 0.46, 0.30), rhumb * 0.32);

      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

      chart = mix(chart, vec3(0.22, 0.18, 0.13), lbl * lblFade * 0.88);
      chart = mix(chart, vec3(0.72, 0.15, 0.12), doneTxt * doneFade * 0.94);

      brass = mix(brass, chart, chartMask);
    }

    outCol = over(outCol, vec4(brass, pillMask));
  }

  // ----- Glass-Domed Marine Compass Capsule with Rotating Red/Steel Magnetic Needle -----
  vec2 cp = p - vec2(compX, 0.0);
  float capR = 0.64;
  float dCap = sdCircle(cp, capR);
  float dSh = sdCircle(cp - vec2(0.05, -0.09), capR);
  outCol = over(outCol, vec4(0.14, 0.10, 0.05, smoothstep(0.20, -0.03, dSh) * 0.42));

  float capMask = aaStep(dCap);
  if (capMask > 0.001) {
    float r = length(cp) / capR;
    // Outer brass bezel ring + dark navy liquid compass bowl inside
    float ring = smoothstep(0.78, 0.84, r);
    vec3 bezel = vec3(0.86, 0.72, 0.34) * (0.72 + 0.32 * smoothstep(-capR, capR, cp.y));
    vec3 bowl  = vec3(0.08, 0.13, 0.20) * (0.85 + 0.2 * (1.0 - r));
    vec3 col = mix(bowl, bezel, ring);

    // Magnetic needle rotates smoothly from off-axis (-135°) to lock dead-straight North (0°)!
    float needleAngle = mix(-2.25, 0.0, smoothstep(0.0, 1.0, u_progress)) + u_inertia * 0.25;
    vec2 np = rot2(-needleAngle) * cp;
    // Diamond needle silhouette (red North tip up, brushed steel South tip down)
    float dNeedle = (abs(np.x) * 3.4 + abs(np.y)) - 0.44;
    float nMask = aaStep(dNeedle) * (1.0 - ring);
    vec3 needleCol = mix(vec3(0.84, 0.86, 0.90), vec3(0.92, 0.18, 0.16), step(0.0, np.y));
    col = mix(col, needleCol, nMask);

    // Brass center jewel pivot pin + curved glass dome catchlight
    col = mix(col, vec3(0.95, 0.82, 0.42), aaStep(sdCircle(cp, 0.09)));
    float glassSpec = exp(-length((cp - vec2(-0.18, 0.22)) * 4.5)) * 0.55;
    col += vec3(1.0) * glassSpec * (1.0 - ring);

    outCol = over(outCol, vec4(col, capMask));
  }

  return outCol;
}
`,
};
