import type { SwipeSkin } from '../core/types';

export const espressoSkin: SwipeSkin = {
  id: 'espresso',
  name: 'Espresso Portafilter',
  zhName: '意式咖啡手柄拉萃',
  category: 'Brew',
  tagline: 'Chrome espresso bar, walnut portafilter handle & golden tiger-stripe crema extraction',
  defaultLabel: 'Pull to extract',
  defaultDoneLabel: '9 BAR · BREWED',
  soundPreset: 'espresso',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.33,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.36,
    letterSpacing: 2.0,
    uppercase: true,
    offsetX: -0.05,
  },
  emitParticles(particles, state, prev, metrics) {
    if (!state.dragging || Math.abs(state.progress - prev.progress) < 0.008) return;
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (-metrics.halfLen + 0.16 + state.progress * (metrics.halfLen * 2 - 0.32)) * r;
    particles.spawn({
      x: x + (Math.random() - 0.5) * 10,
      y: metrics.centerY - r * 0.25,
      vx: (Math.random() - 0.5) * 20,
      vy: -24 - Math.random() * 34,
      size: 4.5 + Math.random() * 5.0,
      length: 5,
      angle: 0,
      vAngle: 0,
      color: 'rgba(252, 240, 224, 0.38)',
      alpha: 0.55,
      maxLife: 0.75 + Math.random() * 0.4,
      gravity: -22,
      drag: 2.4,
      shape: 'spark',
    });
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.68);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float leverX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float brush = brushedMetal(p * 1.5, 0.0);

    // Mirror-brushed Italian espresso machine stainless steel housing
    vec3 chrome = vec3(0.79, 0.80, 0.82) * (0.86 + 0.18 * p.y + (brush - 0.5) * 0.09);
    chrome *= mix(0.68, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed extraction glass window
    float dWin = sdPill(p, halfLen - 0.08, 0.78);
    float winMask = aaStep(dWin);
    if (winMask > 0.001) {
      // Dark roasted espresso backdrop transitioning into lush golden tiger-stripe crema behind leverX!
      vec3 darkRoast = vec3(0.11, 0.065, 0.045) * (0.85 + 0.2 * smoothstep(0.75, -0.75, p.y));

      float cremaFill = smoothstep(leverX + 0.10, leverX - 0.20, p.x) * step(0.02, u_progress);
      float tiger = fbm(vec2(p.x * 3.2 - u_time * 0.35, p.y * 5.8 + 1.4));
      float microFoam = (vnoise(p * 75.0) - 0.5) * 0.06;
      vec3 espressoDeep = vec3(0.24, 0.11, 0.05);
      vec3 goldenCrema  = vec3(0.84, 0.56, 0.26);
      vec3 crema = mix(espressoDeep, goldenCrema, smoothstep(0.22, 0.78, tiger * 0.7 + (p.y * 0.35 + 0.35))) + microFoam;

      vec3 liquid = mix(darkRoast, crema, cremaFill);
      // Warm glass top reflection band
      liquid += vec3(0.95, 0.88, 0.78) * exp(-pow((p.y - 0.54) * 7.5, 2.0)) * 0.16;

      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

      liquid = mix(liquid, vec3(0.95, 0.87, 0.75), lbl * lblFade * 0.90);
      liquid = mix(liquid, vec3(1.0, 0.96, 0.86), doneTxt * doneFade * 0.96);

      chrome = mix(chrome, liquid, winMask);
    }

    outCol = over(outCol, vec4(chrome, pillMask));
  }

  // ----- Heavy Chrome Group-Head Collar & Turned Walnut Portafilter Handle -----
  vec2 hp = p - vec2(leverX, 0.0);
  float dCollar = sdRoundBox(hp, vec2(0.22, 0.70), 0.10);
  float dWood   = sdRoundBox(hp - vec2(-0.10, 0.0), vec2(0.16, 0.44), 0.12);
  float dSh = sdRoundBox(hp - vec2(0.05, -0.09), vec2(0.24, 0.70), 0.10);
  outCol = over(outCol, vec4(0.05, 0.03, 0.02, smoothstep(0.18, -0.03, dSh) * 0.48));

  float cMask = aaStep(dCollar);
  if (cMask > 0.001) {
    float light = 0.70 + 0.32 * smoothstep(-0.6, 0.6, hp.y) + u_hover * 0.06;
    vec3 metal = vec3(0.84, 0.85, 0.88) * light * mix(0.66, 1.0, smoothstep(0.0, 0.08, -dCollar));
    outCol = over(outCol, vec4(metal, cMask));
  }
  float wMask = aaStep(dWood);
  if (wMask > 0.001) {
    float grain = vnoise(vec2(hp.x * 16.0, hp.y * 8.0));
    vec3 walnut = mix(vec3(0.26, 0.14, 0.07), vec3(0.48, 0.28, 0.14), grain * 0.6 + 0.4 * smoothstep(-0.4, 0.4, hp.y));
    outCol = over(outCol, vec4(walnut, wMask));
  }

  return outCol;
}
`,
};
