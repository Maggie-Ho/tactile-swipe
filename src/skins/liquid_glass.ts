import type { SwipeSkin } from '../core/types';

export const liquidGlassSkin: SwipeSkin = {
  id: 'liquid_glass',
  name: 'Liquid Glass Lens',
  zhName: '液态折射玻璃',
  category: 'Modern UI',
  tagline: 'iOS 26 / visionOS curved optical droplet with real-time bokeh refraction, RGB dispersion & surface tension',
  defaultLabel: 'Slide to unlock',
  defaultDoneLabel: 'UNLOCKED',
  soundPreset: 'ui_glass',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousIdleAnimation: true,
  labelStyle: {
    fontWeight: 500,
    fontSizeScale: 0.33,
    letterSpacing: 0.5,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 650,
    fontSizeScale: 0.35,
    letterSpacing: 1.4,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
// Rich atmospheric studio glass backdrop sampled both directly and through curved optical refraction
vec3 sampleGlassScene(vec2 q, float halfLen, float progress, float done, float doneElapsed, float t) {
  // Deep translucent twilight sapphire glass bed so refraction reads unmistakably on dark & light UIs
  float nx = q.x / max(1.0, halfLen);
  vec3 col = mix(vec3(0.065, 0.095, 0.175), vec3(0.115, 0.145, 0.255), 0.5 + 0.5 * q.y);

  // Softly drifting luminous aurora bokeh orbs behind the glass (dramatically bend under the lens!)
  vec2 orb1 = vec2(-halfLen * 0.52 + sin(t * 0.55) * 0.28, 0.34 + cos(t * 0.42) * 0.14);
  vec2 orb2 = vec2( halfLen * 0.18 + cos(t * 0.48) * 0.32, -0.32 + sin(t * 0.52) * 0.16);
  vec2 orb3 = vec2( halfLen * 0.72 + sin(t * 0.38) * 0.24, 0.22 + cos(t * 0.45) * 0.18);

  float g1 = exp(-dot(q - orb1, q - orb1) * 0.62);
  float g2 = exp(-dot(q - orb2, q - orb2) * 0.55);
  float g3 = exp(-dot(q - orb3, q - orb3) * 0.68);

  vec3 c1 = mix(vec3(0.24, 0.64, 1.00), vec3(0.16, 0.90, 0.74), done);
  vec3 c2 = mix(vec3(0.62, 0.38, 0.98), vec3(0.22, 0.78, 0.96), done);
  vec3 c3 = mix(vec3(0.22, 0.82, 0.96), vec3(0.36, 0.96, 0.68), done);

  col += c1 * g1 * 0.46 + c2 * g2 * 0.38 + c3 * g3 * 0.36;

  // Delicate translucent optical micro-grid lines behind the glass so lens curvature is crystal clear
  float gridX = exp(-abs(fract(q.x * 1.35 + 0.5) - 0.5) * 34.0);
  float gridY = exp(-abs(fract(q.y * 1.35 + 0.5) - 0.5) * 34.0);
  col += vec3(0.65, 0.82, 1.0) * max(gridX, gridY) * 0.055;

  // Silky luminous cyan-teal liquid progress veil trailing behind the glass droplet
  float leadX = mix(-halfLen + 0.12, halfLen - 0.12, progress);
  float fillMask = smoothstep(leadX + 0.28, leadX - 0.42, q.x) * step(0.015, progress);
  vec3 wash = mix(vec3(0.20, 0.58, 0.96), vec3(0.14, 0.84, 0.66), done);
  col = mix(col, col + wash * 0.34, fillMask);

  // Crisp optical typography suspended under the glass surface
  float lbl = sampleLabel(q);
  float doneTxt = sampleDone(q);
  float lblFade = 1.0 - smoothstep(0.0, 0.20, doneElapsed) * done;
  float doneFade = smoothstep(0.06, 0.32, doneElapsed) * done;

  // Gentle traveling light glint across prompt letters
  float sweepX = mix(-halfLen - 0.5, halfLen + 0.5, fract(t * 0.34 + 0.2));
  float glint = exp(-pow((q.x - sweepX) * 1.15, 2.0));
  vec3 lblCol = mix(vec3(0.78, 0.85, 0.96), vec3(1.0, 1.0, 1.0), glint * 0.85);

  col = mix(col, lblCol, lbl * lblFade * 0.92);
  col = mix(col, vec3(0.92, 1.0, 0.97), doneTxt * doneFade * 0.98);

  // Subtle architectural glass diagonal studio reflection
  float diag = exp(-pow((nx * 0.85 - q.y * 0.42 + 0.18) * 3.8, 2.0));
  col += vec3(0.85, 0.92, 1.0) * diag * 0.06;

  return col;
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.10, 0.70);

  float startX = -halfLen + 0.18;
  float endX = halfLen - 0.18;
  float thumbX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    vec3 track = sampleGlassScene(p, halfLen, u_progress, u_done, u_doneElapsed, u_time);

    // Subtle recessed inner dark glass thickness along outer edge
    float thickness = smoothstep(0.16, 0.0, edgeDist);
    track *= mix(1.0, 0.78, thickness * 0.65);

    // Razor-sharp 1.5px visionOS specular glass rim (bright top arc, cool cyan bottom bounce)
    float rimLine = smoothstep(px * 3.2, px * 0.4, edgeDist);
    float topArc = smoothstep(-0.15, 0.88, p.y);
    float botArc = smoothstep(0.15, -0.88, p.y);
    track += vec3(0.92, 0.96, 1.0) * rimLine * (0.28 + 0.62 * topArc);
    track += vec3(0.32, 0.68, 1.0) * rimLine * botArc * 0.42;

    // Subtle inner top glass meniscus highlight
    float innerMeniscus = smoothstep(0.14, 0.03, edgeDist) * smoothstep(0.35, 0.95, p.y);
    track += vec3(0.75, 0.88, 1.0) * innerMeniscus * 0.14;

    outCol = over(outCol, vec4(track, pillMask));
  }

  // ----- 3D Curved Liquid-Glass Refractive Lens Capsule Thumb -----
  // Viscous surface tension stretches with drag speed & subtly depresses on press
  float stretch = 1.0 + clamp(abs(u_velocity) * 0.055, 0.0, 0.18);
  float pressScale = 1.0 - u_press * 0.035;
  vec2 tp = p - vec2(thumbX, 0.0);
  vec2 lensSize = vec2(0.84 * stretch, 0.78 / sqrt(stretch)) * pressScale;
  float lensR = min(lensSize.x, lensSize.y) * 0.96;
  float dLens = sdRoundBox(tp, lensSize, lensR);

  // Real luminous caustic shadow beneath the floating crystal droplet
  float dSh = sdRoundBox(tp - vec2(0.03, -0.10), lensSize * 0.98, lensR);
  outCol = over(outCol, vec4(0.02, 0.05, 0.12, smoothstep(0.24, -0.04, dSh) * 0.52));
  // Subtle concentrated caustic light spot inside the shadow
  float causticSpot = exp(-dot((tp - vec2(0.0, -0.58)) * vec2(1.4, 3.2), (tp - vec2(0.0, -0.58)) * vec2(1.4, 3.2)));
  outCol = over(outCol, vec4(0.55, 0.86, 1.0, causticSpot * smoothstep(0.32, -0.05, dSh) * 0.24));

  float lensMask = aaStep(dLens);
  if (lensMask > 0.001) {
    // True convex thick-glass lens surface normal
    vec2 normXY = clamp(tp / lensSize, -1.0, 1.0);
    float r = clamp(length(normXY), 0.0, 1.0);
    float rimPow = smoothstep(0.18, 0.98, r);

    // Barrel optical magnification at center + strong curved edge refraction with RGB chromatic split!
    vec2 magVec = -tp * 0.18 * (1.0 - rimPow * 0.45);
    vec2 edgeBend = -normXY * pow(rimPow, 1.8) * 0.26;
    vec2 refractVec = magVec + edgeBend;

    vec3 colR = sampleGlassScene(p + refractVec * 1.24, halfLen, u_progress, u_done, u_doneElapsed, u_time);
    vec3 colG = sampleGlassScene(p + refractVec * 1.00, halfLen, u_progress, u_done, u_doneElapsed, u_time);
    vec3 colB = sampleGlassScene(p + refractVec * 0.78, halfLen, u_progress, u_done, u_doneElapsed, u_time);
    vec3 refracted = vec3(colR.r, colG.g, colB.b);

    // Optical clarity boost + subtle cool crystal transmission
    vec3 glassCol = refracted * 1.12 + vec3(0.03, 0.05, 0.09);

    // Dark total-internal-reflection ring right inside the outer Fresnel edge (key to real glass realism!)
    float tirBand = exp(-pow((r - 0.85) * 9.5, 2.0));
    glassCol *= (1.0 - tirBand * 0.34);

    // Sharp Fresnel perimeter rim + iridescent dispersion tint
    float fresnel = pow(rimPow, 3.2);
    float edgeRim = smoothstep(px * 3.4, px * 0.4, -dLens);
    vec3 prism = 0.55 + 0.45 * cos(atan(normXY.y, normXY.x) * 2.0 + vec3(0.0, 2.0, 4.1));
    glassCol = mix(glassCol, vec3(0.95, 0.98, 1.0), fresnel * 0.38);
    glassCol += prism * fresnel * 0.34;
    glassCol += vec3(1.0, 0.99, 1.0) * edgeRim * (0.35 + 0.65 * smoothstep(-0.3, 0.8, normXY.y));

    // Crisp studio window curved specular crescent along top-left & subtle lower bounce crescent
    float topCrescent = exp(-pow((normXY.y - 0.62) * 5.8, 2.0)) * smoothstep(0.88, 0.12, abs(normXY.x));
    float botBounce = exp(-pow((normXY.y + 0.70) * 6.5, 2.0)) * smoothstep(0.82, 0.15, abs(normXY.x));
    glassCol += vec3(1.0) * topCrescent * 0.72;
    glassCol += vec3(0.55, 0.86, 1.0) * botBounce * 0.38;

    // Subtle thin-stroke glass chevron (dissolves cleanly while magnifying mid-track text, morphs to check at done)
    float midClear = 1.0 - smoothstep(0.06, 0.22, u_progress) * (1.0 - smoothstep(0.80, 0.94, u_progress)) * 0.90;
    vec2 ap = tp - vec2(0.02, 0.0);
    float dChev = min(
      sdSegment(ap, vec2(-0.10, 0.19), vec2(0.10, 0.0)),
      sdSegment(ap, vec2(-0.10, -0.19), vec2(0.10, 0.0))
    ) - 0.032;
    float dCheck = min(
      sdSegment(tp, vec2(-0.19, -0.01), vec2(-0.04, -0.16)),
      sdSegment(tp, vec2(-0.04, -0.16), vec2(0.21, 0.16))
    ) - 0.036;
    float iconMask = mix(aaStep(dChev) * midClear, aaStep(dCheck), u_done);
    vec3 iconCol = mix(vec3(0.96, 0.99, 1.0), vec3(0.52, 1.0, 0.84), u_done);
    glassCol = mix(glassCol, iconCol, iconMask * 0.88);

    outCol = over(outCol, vec4(glassCol, lensMask));
  }

  return outCol;
}
`,
  onCompleteParticles(particles, metrics) {
    const cx = metrics.centerX + metrics.pillHalfLenPx - metrics.pillRadiusPx * 0.18;
    const cy = metrics.centerY;
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
      const spd = 45 + Math.random() * 110;
      particles.spawn({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        size: 2.2 + Math.random() * 2.4,
        length: 6,
        angle: ang,
        vAngle: 0,
        color: i % 2 === 0 ? '#a8ecff' : '#96ffd8',
        alpha: 0.9,
        maxLife: 0.55 + Math.random() * 0.25,
        gravity: 30,
        drag: 0.92,
        shape: 'glint',
      });
    }
  },
};
