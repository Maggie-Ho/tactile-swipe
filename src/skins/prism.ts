import type { SwipeSkin } from '../core/types';

export const prismSkin: SwipeSkin = {
  id: 'prism',
  name: 'Crystal Light Prism',
  zhName: '光学三棱镜分光',
  category: 'Refract',
  tagline: 'Obsidian optical bench where a sliding crystal prism fans white light into a rainbow',
  defaultLabel: 'Slide to refract',
  defaultDoneLabel: 'SPECTRUM',
  soundPreset: 'prism',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.03,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.40,
    letterSpacing: 3.4,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
float sdEquilateralTri(vec2 p, float r) {
  const float k = 1.7320508;
  p.x = abs(p.x) - r;
  p.y = p.y + r / k;
  if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
  p.x -= clamp(p.x, -2.0 * r, 0.0);
  return -length(p) * sign(p.y);
}

vec3 spectralColor(float t) {
  // Smooth vibrant optical rainbow from violet (0) to crimson (1)
  return clamp(0.55 + 0.45 * cos(TAU * (t * 0.82 + vec3(0.0, 0.33, 0.67))), 0.0, 1.0);
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.72);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.18;
  float prismX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Deep obsidian darkroom optical bench
    vec3 bench = vec3(0.045, 0.052, 0.075) * (0.90 + 0.14 * p.y);
    bench *= mix(0.70, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // ----- 1. Pure White Incident Laser Beam Entering from Right into Prism -----
    if (p.x > prismX) {
      float beamDist = abs(p.y);
      float core = exp(-beamDist * 24.0);
      float glow = exp(-beamDist * 6.0) * 0.35;
      bench += vec3(0.95, 0.98, 1.0) * (core + glow) * (0.55 + 0.45 * u_progress);
    }

    // ----- 2. Full-Spectrum Dispersed Rainbow Fan Radiating Left Behind the Prism! -----
    if (p.x < prismX && u_progress > 0.02) {
      float dx = prismX - p.x;
      float fanHalfH = 0.08 + dx * 0.24;
      float normY = p.y / max(0.05, fanHalfH);
      if (abs(normY) < 1.35) {
        float tSpec = clamp(normY * 0.5 + 0.5, 0.0, 1.0);
        vec3 rainbow = spectralColor(1.0 - tSpec);
        float fanMask = smoothstep(1.25, 0.65, abs(normY)) * smoothstep(0.0, 0.15, dx);
        float intensity = (0.48 + 0.48 * u_done) * fanMask;
        bench += rainbow * intensity;
      }
    }

    // Readout text
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.15, 0.55, u_progress);
    float doneFade = smoothstep(0.45, 0.92, u_progress);

    bench = mix(bench, vec3(0.84, 0.90, 0.98), lbl * lblFade * 0.88);
    bench = mix(bench, vec3(1.0, 0.99, 0.97), doneTxt * doneFade * 0.96);

    outCol = over(outCol, vec4(bench, pillMask));
  }

  // ----- 3. Faceted Optical Crystal Glass Triangular Prism -----
  vec2 tp = p - vec2(prismX, -0.06);
  float dPrism = sdEquilateralTri(tp, 0.56) - 0.04;
  float pMask = aaStep(dPrism);
  if (pMask > 0.001) {
    float edgeGlow = smoothstep(0.14, 0.0, -dPrism);
    float facet = smoothstep(-0.35, 0.35, tp.x - tp.y * 0.5);
    vec3 crystal = mix(vec3(0.65, 0.84, 1.0), vec3(0.95, 0.99, 1.0), facet * 0.6 + edgeGlow * 0.7);
    // Prismatic internal dispersion glint inside the crystal!
    vec3 internalRain = spectralColor(clamp(tp.y * 0.9 + 0.5, 0.0, 1.0));
    crystal = mix(crystal, internalRain, 0.25 + 0.22 * u_progress);
    outCol = over(outCol, vec4(crystal, pMask * 0.86));
  }

  return outCol;
}
`,
};
