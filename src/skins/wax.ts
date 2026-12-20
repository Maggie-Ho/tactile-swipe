import type { SwipeSkin } from '../core/types';

/**
 * Draws an ornate minimal wax-seal crest ring + star heightmap for 3D embossed sealing wax.
 */
function renderWaxCrestHeightmap(ctx: CanvasRenderingContext2D, size: number): void {
  const c = size * 0.5;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  // Raised double outer ring
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = size * 0.045;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.39, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = size * 0.018;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.31, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp 8-point royal compass star in center
  ctx.fillStyle = '#f4f4f4';
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? size * 0.23 : size * 0.085;
    const x = c + Math.cos(a) * rad;
    const y = c + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export const waxSkin: SwipeSkin = {
  id: 'wax',
  name: 'Wax Seal Roller',
  zhName: '复古红蜡火漆印',
  category: 'Seal',
  tagline: 'Cotton vellum envelope, glossy molten crimson wax trail & embossed brass wax medallion',
  defaultLabel: 'Glide to seal',
  defaultDoneLabel: 'SEALED',
  soundPreset: 'wax',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.34,
    letterSpacing: 1.0,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.38,
    letterSpacing: 3.4,
    uppercase: true,
    offsetX: -0.05,
  },
  renderEmblemHeightmap: renderWaxCrestHeightmap,
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.09, 0.62);

  float startX = -halfLen + 0.12;
  float endX = halfLen - 0.16;
  float stampX = mix(startX, endX, u_progress);
  float stamped = smoothstep(0.0, 0.35, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float grain = paperGrain(p);
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Fine warm parchment envelope cardstock
    vec3 vellum = vec3(0.955, 0.928, 0.878) + grain * 0.032;
    vellum *= (0.93 + 0.08 * p.y) * mix(0.86, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Delicate gold-foil inset envelope border
    float goldBorder = smoothstep(0.025, 0.004, abs(edgeDist - 0.16));
    vellum = mix(vellum, vec3(0.78, 0.64, 0.36), goldBorder * 0.72);

    // Subtle envelope horizontal flap seam
    float seam = smoothstep(0.022, 0.0, abs(p.y));
    vellum *= (1.0 - seam * 0.07);

    // Glossy molten crimson sealing-wax ribbon laid down behind the roller!
    float waxEnd = stampX;
    float wobble = (fbm(vec2(p.x * 3.2, p.y * 2.5 + 1.4)) - 0.5) * 0.16;
    float dRibbon = sdSegment(p, vec2(startX, 0.0), vec2(waxEnd, 0.0)) - (0.34 + wobble * 0.35);
    float ribbonMask = aaStep(dRibbon) * step(0.02, u_progress);

    // Soft cast shadow under thick molten wax ribbon
    float dRibSh = sdSegment(p - vec2(0.03, -0.07), vec2(startX, 0.0), vec2(waxEnd, 0.0)) - 0.35;
    vellum *= (1.0 - smoothstep(0.16, -0.02, dRibSh) * 0.25 * step(0.02, u_progress));

    // Prompt text on parchment
    float lbl = sampleLabel(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    vellum = mix(vellum, vec3(0.32, 0.24, 0.19), lbl * lblFade * 0.85);

    if (ribbonMask > 0.001) {
      float innerDepth = clamp(-dRibbon / 0.34, 0.0, 1.0);
      float dome = sqrt(max(0.0, 1.0 - pow(1.0 - innerDepth, 2.0)));
      float gloss = pow(max(0.0, 1.0 - abs(p.y - 0.14) * 3.8), 4.0) * 0.42;
      vec3 crimson = mix(vec3(0.46, 0.06, 0.08), vec3(0.76, 0.12, 0.14), dome);
      crimson += vec3(0.95, 0.62, 0.58) * gloss;

      // Embossed gold-ink "SEALED" printed cleanly on the crimson wax ribbon once sealed
      float doneTxt = sampleDone(p);
      crimson = mix(crimson, vec3(0.98, 0.86, 0.52), doneTxt * stamped * 0.94);

      vellum = mix(vellum, crimson, ribbonMask);
    }

    // Done text also softly legible if wider than ribbon
    float doneTxtOuter = sampleDone(p) * (1.0 - ribbonMask);
    vellum = mix(vellum, vec3(0.62, 0.12, 0.14), doneTxtOuter * stamped * 0.88);

    outCol = over(outCol, vec4(vellum, pillMask));
  }

  // ----- 3D Raised Crimson Wax Medallion & Brass Stamp Handle -----
  vec2 sp = p - vec2(stampX, 0.0);
  // Organic wavy hand-poured wax rim!
  float ang = atan(sp.y, sp.x);
  float waxWobble = 0.045 * sin(ang * 5.0 + 0.6) + 0.03 * cos(ang * 3.0 - 1.1);
  float sealR = 0.72 + waxWobble;
  float dSeal = length(sp) - sealR;

  // Cast shadow of raised wax medallion
  float dSealSh = length(sp - vec2(0.04, -0.09)) - sealR;
  outCol = over(outCol, vec4(0.18, 0.04, 0.04, smoothstep(0.22, -0.04, dSealSh) * 0.38));

  float sealMask = aaStep(dSeal);
  if (sealMask > 0.001) {
    float rNorm = clamp(length(sp) / sealR, 0.0, 1.0);
    // Raised thick outer wax torus lip + pressed inner emblem basin
    float torusLip = smoothstep(0.65, 0.88, rNorm) * smoothstep(1.0, 0.86, rNorm);

    vec2 eUV = vec2(sp.x / (sealR * 1.8) + 0.5, 0.5 - sp.y / (sealR * 1.8));
    float h = sampleEmblem(eUV);
    vec2 hGrad = sampleEmblemGrad(eUV, 0.006);

    vec3 N = normalize(vec3(-hGrad.x * 0.38 + sp.x * torusLip * 0.9, -hGrad.y * 0.38 + sp.y * torusLip * 0.9, 1.0));
    vec3 L = normalize(vec3(-0.45, 0.68, 0.82));
    float diff = max(dot(N, L), 0.0);
    float spec = pow(max(dot(N, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 28.0);

    vec3 waxDark = vec3(0.42, 0.05, 0.07);
    vec3 waxMid  = vec3(0.76, 0.11, 0.13);
    vec3 waxCol = mix(waxDark, waxMid, 0.30 + diff * 0.70) + vec3(0.09, 0.02, 0.02) * h;
    waxCol += vec3(0.95, 0.62, 0.58) * spec * 0.68;
    waxCol += vec3(0.18, 0.05, 0.05) * torusLip * 0.5;

    // Subtle golden crest shimmer right on completion
    float goldDust = smoothstep(0.3, 0.9, h) * stamped;
    waxCol = mix(waxCol, vec3(0.95, 0.78, 0.38), goldDust * 0.45);

    outCol = over(outCol, vec4(waxCol, sealMask));
  }

  return outCol;
}
`,
};
