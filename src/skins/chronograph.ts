import type { SwipeSkin } from '../core/types';

export const chronographSkin: SwipeSkin = {
  id: 'chronograph',
  name: 'Diver Watch Bezel',
  zhName: '潜水表棘轮表圈',
  category: 'Time',
  tagline: 'Ocean-blue ceramic dive bezel, 60-click Swiss ratchet detents & glowing Super-LumiNova',
  defaultLabel: 'Rotate bezel to set',
  defaultDoneLabel: '00:00 · SET',
  soundPreset: 'chronograph',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.31,
    letterSpacing: 1.2,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.37,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.70);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float pipX = mix(startX, endX, u_progress);
  float lumeGlow = smoothstep(0.0, 0.25, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Coin-edge fluted stainless steel watch bezel rim!
    float flutes = 0.78 + 0.22 * sin(p.x * 34.0 + u_progress * 45.0);
    vec3 steelRim = vec3(0.76, 0.79, 0.83) * flutes * (0.86 + 0.18 * p.y);
    steelRim *= mix(0.68, 1.0, smoothstep(0.0, 0.12, edgeDist));

    // Deep glossy ocean-blue ceramic dive bezel insert
    float dInsert = sdPill(p, halfLen - 0.06, 0.82);
    float insertMask = aaStep(dInsert);
    if (insertMask > 0.001) {
      vec3 ceramic = mix(vec3(0.045, 0.14, 0.29), vec3(0.09, 0.26, 0.48), 0.5 + 0.5 * p.y);
      // Glossy sapphire-ceramic angled specular highlight
      float gloss = smoothstep(0.32, 0.0, abs(p.x * 0.28 + p.y * 0.85 - 0.30)) * 0.14;
      ceramic += vec3(0.78, 0.90, 1.0) * gloss;

      // Crisp 60-minute dive-watch platinum calibration hash ticks along top & bottom!
      float span = endX - startX;
      if (p.x > startX - 0.1 && p.x < endX + 0.1) {
        float u = (p.x - startX) / max(0.01, span);
        float tick = smoothstep(0.12, 0.04, abs(fract(u * 25.0) - 0.5));
        float major = step(0.92, abs(cos(u * 25.0 * PI * 0.2)));
        float tickH = 0.10 + major * 0.08;
        float tickY = max(smoothstep(0.76 - tickH, 0.78 - tickH, p.y), smoothstep(0.76 - tickH, 0.78 - tickH, -p.y));
        vec3 indexCol = mix(vec3(0.86, 0.90, 0.94), vec3(0.32, 0.98, 0.92), lumeGlow * major);
        ceramic = mix(ceramic, indexCol, tick * tickY * 0.88);
      }

      // Readout text
      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

      ceramic = mix(ceramic, vec3(0.92, 0.95, 0.99), lbl * lblFade * 0.90);
      ceramic = mix(ceramic, vec3(0.38, 0.98, 0.92), doneTxt * doneFade * 0.98);
      // Subtle Super-LumiNova cyan halo when set!
      ceramic += vec3(0.10, 0.85, 0.82) * exp(-abs(p.y) * 2.4) * lumeGlow * 0.18;

      steelRim = mix(steelRim, ceramic, insertMask);
    }

    outCol = over(outCol, vec4(steelRim, pillMask));
  }

  // ----- Iconic Luminous Dive Bezel Pip & Red-Accented Crown Marker -----
  vec2 pp = p - vec2(pipX, 0.0);
  float dMarker = sdRoundBox(pp, vec2(0.32, 0.72), 0.16);
  float dSh = sdRoundBox(pp - vec2(0.05, -0.09), vec2(0.32, 0.72), 0.16);
  outCol = over(outCol, vec4(0.02, 0.05, 0.12, smoothstep(0.18, -0.03, dSh) * 0.48));

  float mMask = aaStep(dMarker);
  if (mMask > 0.001) {
    float bevel = smoothstep(0.0, 0.08, -dMarker);
    vec3 steel = vec3(0.82, 0.85, 0.89) * (0.72 + 0.28 * smoothstep(-0.6, 0.6, pp.y) + u_hover * 0.06) * mix(0.65, 1.0, bevel);
    // Glowing cyan Super-LumiNova center pearl inside red-ringed bezel pip!
    float redRing = aaStep(sdCircle(pp, 0.21));
    float pearl = aaStep(sdCircle(pp, 0.145));
    steel = mix(steel, vec3(0.88, 0.18, 0.16), redRing);
    vec3 lume = mix(vec3(0.88, 0.98, 0.94), vec3(0.36, 1.0, 0.94), 0.4 + 0.6 * lumeGlow);
    steel = mix(steel, lume, pearl);
    outCol = over(outCol, vec4(steel, mMask));
  }

  return outCol;
}
`,
};
