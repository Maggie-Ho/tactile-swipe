import type { SwipeSkin } from '../core/types';

export const boltSkin: SwipeSkin = {
  id: 'bolt',
  name: 'Industrial Slide Bolt',
  zhName: '工业滚花插销',
  category: 'Security',
  tagline: 'Brushed anodized aluminum, diamond-knurled brass bolt, compressing spring & LED lock',
  defaultLabel: 'Slide to arm',
  defaultDoneLabel: 'ARMED',
  soundPreset: 'bolt',
  completionThreshold: 0.87,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.32,
    letterSpacing: 1.4,
    uppercase: true,
    offsetX: 0.01,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 3.0,
    uppercase: true,
    offsetX: -0.06,
  },
  onCompleteParticles(particles, metrics) {
    // Crisp emerald LED bloom glints around the locked right indicator
    const r = metrics.pillRadiusPx;
    const ledX = metrics.centerX + (metrics.halfLen + 0.24) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 28 + Math.random() * 44;
      particles.spawn({
        x: ledX,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 4 + Math.random() * 4,
        length: 5,
        angle: Math.random() * Math.PI,
        vAngle: (Math.random() - 0.5) * 4,
        color: i % 2 === 0 ? '#3DF595' : '#C8FFE0',
        alpha: 0.9,
        maxLife: 0.38 + Math.random() * 0.2,
        gravity: 0,
        drag: 5.5,
        shape: 'glint',
      });
    }
  },
  fragmentShader: /* glsl */ `
float sdHexScrew(vec2 p, float r) {
  return length(p) - r;
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);

  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.74);

  float startX = -halfLen + 0.05;
  float endX = halfLen - 0.55;
  float boltX = mix(startX, endX, u_progress);
  float ledX = halfLen + 0.22;
  float armedGlow = smoothstep(0.0, 0.16, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    // ----- 1. Brushed Anodized Gunmetal Housing -----
    float brush = brushedMetal(p * 1.35, 0.0);
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Machined 45-degree chamfer bevel around pill perimeter
    float chamfer = smoothstep(0.0, 0.15, edgeDist);
    float chamferHighlight = smoothstep(0.16, 0.02, edgeDist) * (0.55 + 0.45 * p.y);

    vec3 gunmetal = vec3(0.195, 0.21, 0.23) * (0.90 + 0.14 * p.y + (brush - 0.5) * 0.11);
    gunmetal *= mix(0.62, 1.0, chamfer);
    gunmetal += vec3(0.24, 0.26, 0.28) * chamferHighlight * 0.45;

    // Subtle machined plate seam line inset from edge
    float seam = smoothstep(0.025, 0.0, abs(edgeDist - 0.17));
    gunmetal *= (1.0 - seam * 0.28);

    // 4 tiny recessed stainless hex screws near top/bottom flanks
    for (int sx = -1; sx <= 1; sx += 2) {
      for (int sy = -1; sy <= 1; sy += 2) {
        vec2 scPos = vec2(float(sx) * (halfLen - 0.55), float(sy) * 0.64);
        vec2 sp = p - scPos;
        float dSc = sdHexScrew(sp, 0.105);
        float scMask = aaStep(dSc);
        if (scMask > 0.001) {
          float scLight = 0.65 + 0.35 * smoothstep(-0.1, 0.1, sp.y - sp.x * 0.4);
          vec3 scCol = vec3(0.42, 0.45, 0.48) * scLight;
          // Recessed Allen hex socket in center
          float hexSocket = aaStep(length(sp) - 0.052);
          scCol = mix(scCol, vec3(0.09, 0.10, 0.11), hexSocket * 0.85);
          gunmetal = mix(gunmetal, scCol, scMask);
        }
      }
    }

    // ----- 2. Deep Machined Steel Slide Slot & Compressing Helical Spring -----
    float slotHalfLen = (endX - startX) * 0.5 + 0.18;
    float slotCenterX = (startX + endX) * 0.5;
    float dSlot = sdPill(p - vec2(slotCenterX, 0.0), slotHalfLen, 0.28);
    float slotMask = aaStep(dSlot);

    // Outer chamfer highlight below the recessed slot
    float slotRim = smoothstep(0.08, 0.0, dSlot) * (1.0 - slotMask);
    gunmetal += vec3(0.14, 0.15, 0.16) * slotRim * smoothstep(0.1, -0.3, p.y);

    if (slotMask > 0.001) {
      // Dark interior machined rail
      vec3 cavity = vec3(0.065, 0.072, 0.082) * (0.78 + 0.35 * smoothstep(0.28, -0.25, p.y));
      // Subtle center guide rod
      float rod = smoothstep(0.12, 0.04, abs(p.y));
      cavity += vec3(0.13, 0.14, 0.16) * rod * (0.65 + 0.35 * smoothstep(-0.1, 0.1, p.y));

      // Compressing helical stainless spring coils between boltX and right end of slot!
      float springRight = endX + 0.36;
      float springSpan = max(0.32, springRight - (boltX + 0.42));
      if (p.x > boltX + 0.32 && p.x < springRight && abs(p.y) < 0.22) {
        float tSpring = (p.x - (boltX + 0.32)) / springSpan;
        float coils = 10.0;
        float wave = sin(tSpring * coils * TAU);
        // Diagonal slanted wire coils
        float slant = sin((tSpring * coils + p.y * 0.55) * TAU);
        float wire = smoothstep(0.45, 0.88, slant) * smoothstep(0.22, 0.16, abs(p.y));
        float wireSpec = 0.55 + 0.45 * smoothstep(-0.18, 0.18, p.y) + 0.2 * max(0.0, wave);
        vec3 steelWire = vec3(0.58, 0.62, 0.66) * wireSpec;
        cavity = mix(cavity, steelWire, wire * 0.88);
      }

      // Faint laser-etched technical status readout inside/across panel
      gunmetal = mix(gunmetal, cavity, slotMask);
    }

    // Laser-etched matte stencil label on top/center of the gunmetal housing
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.10, 0.35, u_doneElapsed) * u_done;

    // Slight dimmed etching over slot so text remains super readable
    vec3 etchCol = vec3(0.76, 0.79, 0.82);
    gunmetal = mix(gunmetal, etchCol, lbl * lblFade * 0.84);

    vec3 armedCol = vec3(0.34, 0.98, 0.60);
    gunmetal = mix(gunmetal, armedCol, doneTxt * doneFade * 0.94);

    // ----- 3. Glass-Domed Status LED on Right Bezel -----
    vec2 lp = p - vec2(ledX, 0.0);
    float dLedOuter = sdCircle(lp, 0.31);
    float dLedGlass = sdCircle(lp, 0.225);
    float ledRingMask = aaStep(dLedOuter);
    float ledGlassMask = aaStep(dLedGlass);

    if (ledRingMask > 0.001) {
      float ringLight = 0.65 + 0.35 * smoothstep(-0.25, 0.25, lp.y - lp.x * 0.4);
      vec3 bezel = vec3(0.46, 0.49, 0.53) * ringLight;
      gunmetal = mix(gunmetal, bezel, ledRingMask);
    }

    if (ledGlassMask > 0.001) {
      float lr = clamp(length(lp) / 0.225, 0.0, 1.0);
      float dome = sqrt(max(0.0, 1.0 - lr * lr));
      // Unlit moody ruby glass vs powered luminous emerald LED
      vec3 unlitLed = vec3(0.32, 0.06, 0.07) * (0.45 + 0.75 * dome);
      vec3 litLed = mix(vec3(0.06, 0.65, 0.32), vec3(0.68, 1.0, 0.80), pow(dome, 1.4));
      vec3 ledCol = mix(unlitLed, litLed, armedGlow);
      // Crisp specular glass catchlight dot at top-left
      float specDot = exp(-length((lp - vec2(-0.07, 0.075)) * 12.0));
      ledCol += vec3(0.85) * specDot * 0.78;
      gunmetal = mix(gunmetal, ledCol, ledGlassMask);
    }

    // Volumetric emerald LED glow spilling onto nearby brushed aluminum!
    float ledDist = length(lp);
    float ledBloom = exp(-ledDist * 2.2) * armedGlow;
    gunmetal += vec3(0.10, 0.92, 0.46) * ledBloom * 0.52;

    outCol = over(outCol, vec4(gunmetal, pillMask));
  }

  // ----- 4. 3D Diamond-Knurled Brass Mechanical Slide Knob -----
  vec2 kp = p - vec2(boltX, 0.0);
  float dKnobOuter = sdRoundBox(kp, vec2(0.58, 0.66), 0.26);
  float dKnobInner = sdRoundBox(kp, vec2(0.47, 0.55), 0.19);

  // Soft grounded metallic cast shadow onto gunmetal housing
  float dKnobSh = sdRoundBox(kp - vec2(0.05, -0.11), vec2(0.58, 0.66), 0.26);
  float knobShA = smoothstep(0.22, -0.04, dKnobSh) * 0.52;
  outCol = over(outCol, vec4(0.02, 0.03, 0.04, knobShA));

  float outerMask = aaStep(dKnobOuter);
  if (outerMask > 0.001) {
    // Chamfered satin steel outer collar
    float collarLight = 0.60 + 0.38 * smoothstep(-0.6, 0.6, kp.y) - 0.12 * smoothstep(-0.5, 0.5, kp.x);
    float bevel = smoothstep(0.0, 0.10, -dKnobOuter);
    vec3 collarCol = vec3(0.55, 0.58, 0.62) * collarLight * mix(0.65, 1.0, bevel);

    // Raised diamond-knurled warm brass grip pad inside collar
    float innerMask = aaStep(dKnobInner);
    if (innerMask > 0.001) {
      // Crisp 45-degree diamond knurling pyramids!
      float k1 = sin((kp.x + kp.y) * 26.0);
      float k2 = sin((kp.x - kp.y) * 26.0);
      float knurl = k1 * k2;
      float knurlShade = 0.72 + 0.28 * knurl;
      float knurlSpec = pow(max(0.0, knurl), 3.0) * 0.35;

      float padBevel = smoothstep(0.0, 0.08, -dKnobInner);
      float padLight = 0.78 + 0.24 * smoothstep(-0.5, 0.5, kp.y) + u_hover * 0.06 - u_press * 0.05;

      vec3 brassDark = vec3(0.46, 0.36, 0.16);
      vec3 brassBright = vec3(0.88, 0.74, 0.38);
      vec3 brassCol = mix(brassDark, brassBright, clamp(knurlShade * padLight, 0.0, 1.0));
      brassCol += vec3(0.32, 0.28, 0.14) * knurlSpec;
      brassCol *= mix(0.62, 1.0, padBevel);

      // Bold vertical tactile center grip notch + subtle illuminated accent stripe
      float notch = aaStep(sdRoundBox(kp, vec2(0.055, 0.32), 0.028));
      vec3 notchCol = mix(vec3(0.18, 0.14, 0.08), vec3(0.24, 0.96, 0.56), armedGlow * 0.85);
      brassCol = mix(brassCol, notchCol, notch * 0.85);

      collarCol = mix(collarCol, brassCol, innerMask);
    }

    // Subtle green reflection on right edge of brass knob when locked next to LED
    float knobLedReflect = exp(-length(p - vec2(ledX, 0.0)) * 1.9) * armedGlow;
    collarCol += vec3(0.10, 0.88, 0.45) * knobLedReflect * 0.35;

    outCol = over(outCol, vec4(collarCol, outerMask));
  }

  return outCol;
}
`,
};
