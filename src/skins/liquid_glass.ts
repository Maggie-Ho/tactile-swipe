import type { SwipeSkin } from '../core/types';

export const liquidGlassSkin: SwipeSkin = {
  id: 'liquid_glass',
  name: 'Liquid Glass Lens',
  zhName: '液态折射玻璃',
  category: 'Modern UI',
  tagline: 'VisionOS-inspired optical glass droplet with real WebGL2 lens refraction & RGB dispersion',
  defaultLabel: 'Slide to confirm',
  defaultDoneLabel: 'Confirmed ✓',
  soundPreset: 'ui_glass',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.36,
    letterSpacing: 0.8,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec3 sampleGlassTrack(vec2 q, float halfLen, float progress, float done, float doneElapsed) {
  // Soft iridescent pearl-frost backdrop with gentle ambient aurora tint
  float flow = 0.5 + 0.5 * sin(q.x * 0.55 + q.y * 0.8 + progress * 2.2);
  vec3 base = mix(vec3(0.86, 0.90, 0.96), vec3(0.95, 0.92, 0.97), flow);
  // Subtle sky-to-lavender specular gradient
  base += vec3(0.05, 0.09, 0.14) * smoothstep(-0.8, 0.8, q.y);
  // Soft luminous cyan-emerald wash fills smoothly behind the glass lens
  float fillMask = smoothstep(mix(-halfLen, halfLen, progress) + 0.3, mix(-halfLen, halfLen, progress) - 0.5, q.x) * step(0.02, progress);
  vec3 tintFill = mix(vec3(0.68, 0.86, 1.0), vec3(0.60, 0.94, 0.84), done);
  base = mix(base, tintFill, fillMask * 0.42);

  float lbl = sampleLabel(q);
  float doneTxt = sampleDone(q);
  float lblFade = 1.0 - smoothstep(0.0, 0.22, doneElapsed) * done;
  float doneFade = smoothstep(0.08, 0.34, doneElapsed) * done;

  base = mix(base, vec3(0.16, 0.20, 0.28), lbl * lblFade * 0.82);
  base = mix(base, vec3(0.06, 0.38, 0.32), doneTxt * doneFade * 0.94);
  return base;
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.1, 0.46);

  float startX = -halfLen + 0.12;
  float endX = halfLen - 0.12;
  float thumbX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    vec3 track = sampleGlassTrack(p, halfLen, u_progress, u_done, u_doneElapsed);

    // Recessed frosted glass inner rim + razor-sharp white specular top border
    float topRim = smoothstep(0.10, 0.015, edgeDist) * smoothstep(-0.3, 0.8, p.y);
    float botRim = smoothstep(0.10, 0.015, edgeDist) * smoothstep(0.3, -0.8, p.y);
    track += vec3(0.45, 0.50, 0.58) * topRim * 0.85;
    track -= vec3(0.10, 0.12, 0.16) * botRim * 0.55;

    outCol = over(outCol, vec4(track, pillMask));
  }

  // ----- 3D Curved Liquid-Glass Refractive Lens Capsule Thumb -----
  // Stretches subtly with drag velocity like real liquid surface tension!
  float stretch = 1.0 + clamp(abs(u_velocity) * 0.045, 0.0, 0.14);
  vec2 tp = p - vec2(thumbX, 0.0);
  vec2 lensSize = vec2(0.76 * stretch, 0.78 / sqrt(stretch));
  float dLens = sdRoundBox(tp, lensSize, 0.68);

  // Soft luminous caustic shadow beneath the floating glass droplet
  float dSh = sdRoundBox(tp - vec2(0.04, -0.10), lensSize, 0.68);
  outCol = over(outCol, vec4(0.14, 0.22, 0.36, smoothstep(0.24, -0.04, dSh) * 0.26));

  float lensMask = aaStep(dLens);
  if (lensMask > 0.001) {
    // Compute convex spherical glass normal across the capsule thumb
    vec2 normXY = clamp(tp / lensSize, -1.0, 1.0);
    float r2 = dot(normXY, normXY);
    float rimFactor = smoothstep(0.20, 0.96, sqrt(r2));

    // REAL WebGL2 optical magnification + RGB chromatic dispersion on the text underneath!
    vec2 refractVec = -normXY * rimFactor * 0.22;
    vec3 colR = sampleGlassTrack(p + refractVec * 1.18, halfLen, u_progress, u_done, u_doneElapsed);
    vec3 colG = sampleGlassTrack(p + refractVec * 1.00, halfLen, u_progress, u_done, u_doneElapsed);
    vec3 colB = sampleGlassTrack(p + refractVec * 0.82, halfLen, u_progress, u_done, u_doneElapsed);
    vec3 refracted = vec3(colR.r, colG.g, colB.b);

    // Fresnel glass rim glow + crisp top-left studio window specular arc!
    float fresnel = pow(rimFactor, 2.4);
    float topSpec = exp(-pow((normXY.y - 0.58) * 4.5, 2.0)) * smoothstep(0.95, 0.15, abs(normXY.x)) * 0.68;
    float botCaustic = exp(-pow((normXY.y + 0.66) * 5.2, 2.0)) * 0.32;

    vec3 prismEdge = 0.5 + 0.5 * cos(atan(normXY.y, normXY.x) * 2.0 + vec3(0.0, 2.1, 4.2));
    vec3 glassCol = mix(refracted * 1.04, vec3(0.99, 0.995, 1.0), 0.06 + fresnel * 0.48);
    glassCol += prismEdge * fresnel * 0.30;
    glassCol += vec3(1.0) * (topSpec + botCaustic * 0.72);

    // Subtle crisp glass chevron arrow inside center of droplet (fades while magnifying text)
    vec2 ap = tp - vec2(0.03, 0.0);
    float dArr = min(
      sdSegment(ap, vec2(-0.12, 0.18), vec2(0.08, 0.0)),
      sdSegment(ap, vec2(-0.12, -0.18), vec2(0.08, 0.0))
    ) - 0.042;
    float midFade = 1.0 - smoothstep(0.08, 0.24, u_progress) * (1.0 - smoothstep(0.80, 0.95, u_progress)) * 0.75;
    glassCol = mix(glassCol, vec3(0.14, 0.22, 0.34), aaStep(dArr) * midFade * (1.0 - u_done * 0.75) * 0.68);

    outCol = over(outCol, vec4(glassCol, lensMask));
  }

  return outCol;
}
`,
};
