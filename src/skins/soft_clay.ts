import type { SwipeSkin } from '../core/types';

export const softClaySkin: SwipeSkin = {
  id: 'soft_clay',
  name: 'Ceramic Soft Clay',
  zhName: '柔光陶瓷黏土',
  category: 'Modern UI',
  tagline: 'Sculpted warm-porcelain pebble shell with carved ambient-occlusion groove & soft silicone cushion puck',
  defaultLabel: 'Slide to confirm',
  defaultDoneLabel: 'CONFIRMED ✓',
  soundPreset: 'ui_soft',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 550,
    fontSizeScale: 0.33,
    letterSpacing: 0.35,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 650,
    fontSizeScale: 0.35,
    letterSpacing: 0.9,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);

  // Clean studio drop shadow (NO glowing white halo on dark UI!)
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.07, 0.62);

  float startX = -halfLen + 0.10;
  float endX = halfLen - 0.10;
  float thumbX = mix(startX, endX, u_progress);
  float doneT = smoothstep(0.0, 0.30, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float pore = (vnoise(p * 130.0) - 0.5) * 0.012;

    // Warm satin porcelain outer shell (#ECEAE5) with smooth 3D rounded ceramic curvature
    vec3 shell = vec3(0.922, 0.916, 0.902) + pore;
    float outerRim = smoothstep(0.22, 0.0, edgeDist);
    shell += vec3(0.065, 0.065, 0.060) * outerRim * smoothstep(-0.2, 0.9, p.y);
    shell -= vec3(0.135, 0.138, 0.142) * outerRim * smoothstep(0.2, -0.9, p.y);

    // Deeply sculpted concave soft-clay interior channel
    float dGroove = sdPill(p, halfLen - 0.03, 0.80);
    float gMask = aaStep(dGroove);
    if (gMask > 0.001) {
      float gEdge = clamp(-dGroove, 0.0, 1.0);
      vec3 groove = vec3(0.848, 0.844, 0.834) + pore * 0.7;

      // Analytical soft ambient occlusion: warm shaded upper cove + luminous bounced lower cove
      float topAO = smoothstep(0.38, 0.0, gEdge) * smoothstep(-0.15, 0.95, p.y);
      float botBounce = smoothstep(0.24, 0.0, gEdge) * smoothstep(0.15, -0.95, p.y);
      groove -= vec3(0.125, 0.126, 0.128) * topAO;
      groove += vec3(0.085, 0.085, 0.082) * botBounce;

      // Translucent soft-gel liquid cushion blooming smoothly inside the carved channel
      float fillM = smoothstep(thumbX + 0.22, thumbX - 0.24, p.x) * step(0.015, u_progress);
      vec3 sageGel = mix(vec3(0.70, 0.82, 0.94), vec3(0.64, 0.88, 0.79), clamp(u_progress * 0.5 + doneT * 0.5, 0.0, 1.0));
      // Preserve carved AO shadows through the translucent gel!
      vec3 shadedGel = sageGel - vec3(0.10, 0.10, 0.11) * topAO + vec3(0.06, 0.07, 0.06) * botBounce;
      groove = mix(groove, shadedGel, max(fillM * 0.84, doneT * 0.90));

      shell = mix(shell, groove, gMask);
    }

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;

    shell = mix(shell, vec3(0.32, 0.34, 0.38), lbl * lblFade * 0.88);
    shell = mix(shell, vec3(0.09, 0.38, 0.31), doneTxt * doneT * 0.94);

    outCol = over(outCol, vec4(shell, pillMask));
  }

  // ----- Sculpted Soft-Silicone Domed Cushion Puck -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float pressScale = 1.0 - u_press * 0.035;
  float rT = 0.74 * pressScale;
  float dThumb = sdCircle(tp, rT);

  // Soft studio contact & directional shadow resting inside the carved groove
  float dSh = sdCircle(tp - vec2(0.04, -0.085 * (1.0 - u_press * 0.45)), rT);
  outCol = over(outCol, vec4(0.32, 0.34, 0.38, smoothstep(0.24, -0.03, dSh) * 0.42));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    vec2 nxy = tp / rT;
    float r = clamp(length(nxy), 0.0, 1.0);
    float nz = sqrt(max(0.01, 1.0 - r * r));
    vec3 N = normalize(vec3(nxy, nz));
    vec3 L = normalize(vec3(-0.35, 0.65, 0.72));
    float diff = clamp(dot(N, L), 0.0, 1.0);
    float spec = pow(clamp(dot(N, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 18.0);

    // Warm satin silicone shading with subtle subsurface rim bounce
    vec3 puck = vec3(0.87, 0.868, 0.862) + vec3(0.115, 0.115, 0.112) * diff + vec3(0.08) * spec;
    // Subtle translucent colored edge glow inherited from groove fill
    vec3 tintRim = mix(vec3(0.56, 0.72, 0.96), vec3(0.32, 0.84, 0.66), doneT);
    puck = mix(puck, tintRim, pow(r, 3.0) * (0.14 + 0.18 * u_progress));

    // Recessed glowing pearl status bead (cobalt -> tranquil jade) with subtle inner rim shadow
    float beadR = 0.16;
    float dBead = sdCircle(tp, beadR);
    float beadRim = smoothstep(px * 3.0, px * 0.4, abs(dBead));
    puck = mix(puck, vec3(0.72, 0.72, 0.71), beadRim * 0.55);
    vec3 beadCol = mix(vec3(0.34, 0.52, 0.92), vec3(0.12, 0.72, 0.54), doneT);
    // Tiny specular pinpoint inside the pearl bead
    float beadSpec = exp(-dot(tp - vec2(-0.045, 0.045), tp - vec2(-0.045, 0.045)) * 220.0);
    puck = mix(puck, beadCol + vec3(0.45) * beadSpec, aaStep(dBead) * 0.94);

    outCol = over(outCol, vec4(puck, tMask));
  }

  return outCol;
}
`,
};
