import type { SwipeSkin } from '../core/types';

export const microscopeSkin: SwipeSkin = {
  id: 'microscope',
  name: 'Optical Focus Rack',
  zhName: '显微镜调焦旋钮',
  category: 'Focus',
  tagline: 'Out-of-focus glass specimen slide snapping into razor-sharp optical microscope clarity',
  defaultLabel: 'Slide to focus',
  defaultDoneLabel: 'IN FOCUS · 40X',
  soundPreset: 'microscope',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.36,
    letterSpacing: 2.2,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
float sampleBlurredDone(vec2 p, float blur) {
  if (blur < 0.005) return sampleDone(p);
  float acc = 0.0;
  acc += sampleDone(p) * 0.24;
  acc += sampleDone(p + vec2(blur, 0.0)) * 0.12;
  acc += sampleDone(p - vec2(blur, 0.0)) * 0.12;
  acc += sampleDone(p + vec2(0.0, blur)) * 0.12;
  acc += sampleDone(p - vec2(0.0, blur)) * 0.12;
  acc += sampleDone(p + vec2(blur * 0.7, blur * 0.7)) * 0.07;
  acc += sampleDone(p - vec2(blur * 0.7, blur * 0.7)) * 0.07;
  acc += sampleDone(p + vec2(blur * 0.7, -blur * 0.7)) * 0.07;
  acc += sampleDone(p - vec2(blur * 0.7, -blur * 0.7)) * 0.07;
  return acc;
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.64);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float knobX = mix(startX, endX, u_progress);

  // Optical defocus shrinks smoothly to 0.0 (razor sharp!) as progress -> 1.0!
  float defocus = pow(1.0 - smoothstep(0.0, 0.96, u_progress), 1.6);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Matte black scientific microscope objective frame
    vec3 frame = vec3(0.13, 0.15, 0.17) * (0.90 + 0.14 * p.y);
    frame *= mix(0.68, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Illuminated turquoise backlit specimen viewport
    float dView = sdPill(p, halfLen - 0.08, 0.80);
    float viewMask = aaStep(dView);
    if (viewMask > 0.001) {
      vec3 bg = mix(vec3(0.04, 0.12, 0.16), vec3(0.08, 0.24, 0.30), 1.0 - length(p * vec2(0.22, 0.75)));

      // Delicate glowing microscopic diatom/cellular rings snapping from dreamy bokeh into razor-sharp rings!
      float ringSoft = mix(0.015, 0.24, defocus);
      float c1 = smoothstep(ringSoft, 0.0, abs(length(p - vec2(-1.35, 0.12)) - 0.38));
      float c2 = smoothstep(ringSoft, 0.0, abs(length(p - vec2(1.45, -0.10)) - 0.32));
      float c3 = smoothstep(ringSoft, 0.0, abs(length(p - vec2(0.20, 0.28)) - 0.22));
      bg += vec3(0.24, 0.88, 0.84) * (c1 + c2 + c3) * mix(0.55, 0.24, defocus);

      // Precision etched optical reticle crosshairs snapping into sharp focus!
      float retSoft = mix(0.014, 0.12, defocus);
      float crossH = smoothstep(retSoft, 0.0, abs(p.y)) * step(abs(p.x), halfLen - 0.3);
      float crossV = smoothstep(retSoft, 0.0, abs(p.x)) * step(abs(p.y), 0.52);
      bg += vec3(0.55, 0.95, 0.92) * max(crossH, crossV) * mix(0.32, 0.08, defocus);

      // Prompt label fades out as optical text resolves from heavy blur into razor-sharp IN FOCUS · 40X!
      float lbl = sampleLabel(p);
      float lblFade = 1.0 - smoothstep(0.15, 0.65, u_progress);
      bg = mix(bg, vec3(0.76, 0.94, 0.96), lbl * lblFade * 0.88);

      float sharpDone = sampleBlurredDone(p, defocus * 0.22);
      float doneAlpha = smoothstep(0.20, 0.88, u_progress);
      bg = mix(bg, vec3(0.66, 1.0, 0.90), sharpDone * doneAlpha * 0.96);

      frame = mix(frame, bg, viewMask);
    }

    outCol = over(outCol, vec4(frame, pillMask));
  }

  // ----- Knurled Brass & Matte-Black Coaxial Microscope Focus Wheel -----
  vec2 kp = p - vec2(knobX, 0.0);
  float dWheel = sdRoundBox(kp, vec2(0.28, 0.76), 0.12);
  float dSh = sdRoundBox(kp - vec2(0.05, -0.09), vec2(0.28, 0.76), 0.12);
  outCol = over(outCol, vec4(0.02, 0.04, 0.06, smoothstep(0.18, -0.03, dSh) * 0.46));

  float wMask = aaStep(dWheel);
  if (wMask > 0.001) {
    float knurl = 0.72 + 0.28 * sin(kp.y * 36.0 + u_progress * 32.0);
    float bevel = smoothstep(0.0, 0.08, -dWheel);
    vec3 brass = vec3(0.84, 0.70, 0.34) * knurl * (0.76 + 0.26 * smoothstep(-0.25, 0.25, -kp.x)) * mix(0.64, 1.0, bevel);
    outCol = over(outCol, vec4(brass, wMask));
  }

  return outCol;
}
`,
};
