import type { SwipeSkin } from '../core/types';

export const iosShimmerSkin: SwipeSkin = {
  id: 'ios_shimmer',
  name: 'iOS Shimmer Slide',
  zhName: '苹果流光滑动解锁',
  category: 'Modern UI',
  tagline: 'Authentic frosted vibrancy glass, razor-thin specular rim, cascading chevrons & ceramic knob',
  defaultLabel: 'slide to unlock',
  defaultDoneLabel: 'UNLOCKED',
  soundPreset: 'ui_glass',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousIdleAnimation: true,
  labelStyle: {
    fontWeight: 500,
    fontSizeScale: 0.34,
    letterSpacing: 0.4,
    offsetX: 0.06,
  },
  doneStyle: {
    fontWeight: 650,
    fontSizeScale: 0.35,
    letterSpacing: 1.2,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float px = u_pxSize;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.09, 0.72);

  float startX = -halfLen + 0.08;
  float endX = halfLen - 0.08;
  float thumbX = mix(startX, endX, u_progress);
  float doneT = smoothstep(0.0, 0.30, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float frost = (vnoise(p * 115.0) - 0.5) * 0.014;

    // Deep layered Apple dark vibrancy frosted glass (subtle cool blue-slate depth, never flat grey!)
    vec3 track = mix(vec3(0.075, 0.085, 0.112), vec3(0.145, 0.162, 0.205), smoothstep(-0.95, 0.95, p.y)) + frost;
    // Ambient top sky-band reflection typical of iOS Control Center / Lock Screen controls
    float glassBand = smoothstep(0.05, 0.92, p.y) * 0.075;
    track += vec3(0.75, 0.84, 1.0) * glassBand;

    // Subtle recessed inner lip shadow
    track *= mix(0.78, 1.0, smoothstep(0.0, 0.16, edgeDist));

    // Silky Apple-green satin fill smoothly expanding behind the thumb
    float fillMask = smoothstep(thumbX + 0.18, thumbX - 0.22, p.x) * step(0.015, u_progress);
    vec3 appleGreen = mix(vec3(0.08, 0.50, 0.28), vec3(0.16, 0.72, 0.42), 0.5 + 0.5 * p.y);
    // Subtle specular wave crest right behind the thumb
    float crest = exp(-abs(p.x - thumbX) * 5.0) * step(0.02, u_progress) * (1.0 - u_done);
    track = mix(track, appleGreen, max(fillMask * 0.78, doneT * 0.92));
    track += vec3(0.35, 0.95, 0.62) * crest * 0.22;

    // Razor-sharp 1.5px iOS glass hairline perimeter border (bright silver top, crisp subtle bottom)
    float rim = smoothstep(px * 3.0, px * 0.4, edgeDist);
    vec3 rimCol = mix(vec3(0.42, 0.48, 0.58), vec3(0.62, 1.0, 0.78), doneT);
    track = mix(track, rimCol, rim * (0.34 + 0.54 * smoothstep(-0.2, 0.85, p.y)));

    // Animated traveling Apple metallic light-sweep across the prompt typography
    float phase = fract(u_time * 0.42 + 0.18);
    float sweepX = mix(-halfLen - 0.7, halfLen + 0.7, phase);
    float shimmer = exp(-pow((p.x - sweepX) * 1.15, 2.0));

    float lbl = sampleLabel(p);
    float lblFade = smoothstep(0.50, 0.0, u_progress) * (1.0 - u_done);
    vec3 lblCol = mix(vec3(0.56, 0.61, 0.70), vec3(1.0, 1.0, 1.0), shimmer);
    track = mix(track, lblCol, lbl * lblFade * 0.95);

    // Three delicate cascading micro-chevrons on the right end echoing native iOS affordance
    float chevVis = smoothstep(0.35, 0.0, u_progress) * (1.0 - u_done);
    if (chevVis > 0.01) {
      for (int i = 0; i < 3; i++) {
        float cx = halfLen - 0.62 + float(i) * 0.22;
        vec2 cp = p - vec2(cx, 0.0);
        float dC = min(
          sdSegment(cp, vec2(-0.06, 0.13), vec2(0.06, 0.0)),
          sdSegment(cp, vec2(-0.06, -0.13), vec2(0.06, 0.0))
        ) - 0.022;
        float wave = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(u_time * 3.2 - float(i) * 0.9), 2.0);
        track = mix(track, vec3(0.92, 0.96, 1.0), aaStep(dC) * wave * chevVis * 0.62);
      }
    }

    // Crisp silk diagonal flash across the completed emerald bar
    float doneFlash = exp(-pow((p.x - p.y * 0.45 - (-halfLen - 0.8 + u_doneElapsed * 8.5)) * 1.3, 2.0)) * u_done;
    track += vec3(0.82, 1.0, 0.90) * doneFlash * 0.26;

    float doneTxt = sampleDone(p);
    track = mix(track, vec3(0.97, 1.0, 0.98), doneTxt * doneT * 0.98);

    outCol = over(outCol, vec4(track, pillMask));
  }

  // ----- Precision Machined Apple Ceramic-Glass Circular Thumb -----
  vec2 tp = p - vec2(thumbX, 0.0);
  float rT = 0.80 * (1.0 - u_press * 0.035);
  float dThumb = sdCircle(tp, rT);
  float dSh = sdCircle(tp - vec2(0.02, -0.08), rT);
  outCol = over(outCol, vec4(0.01, 0.02, 0.04, smoothstep(0.24, -0.03, dSh) * 0.52));

  float tMask = aaStep(dThumb);
  if (tMask > 0.001) {
    float r = length(tp) / rT;
    // Satin white anodized ceramic dome with soft overhead studio specular & delicate silver chamfer ring
    float verticalGrad = smoothstep(-rT, rT, tp.y);
    vec3 ceramic = mix(vec3(0.89, 0.91, 0.94), vec3(0.995, 0.997, 1.0), verticalGrad);
    // Subtle concentric satin recess ring for hardware precision
    float recessRing = exp(-pow((r - 0.78) * 18.0, 2.0));
    ceramic -= vec3(0.055, 0.06, 0.07) * recessRing;
    // Top specular glass crescent on the thumb
    float spec = exp(-pow((tp.y / rT - 0.56) * 5.0, 2.0)) * smoothstep(0.85, 0.1, abs(tp.x / rT));
    ceramic += vec3(0.10) * spec;

    // Razor-thin precision chevron -> smooth green checkmark on completion
    float dChev = min(
      sdSegment(tp - vec2(0.02, 0.0), vec2(-0.10, 0.20), vec2(0.11, 0.0)),
      sdSegment(tp - vec2(0.02, 0.0), vec2(-0.10, -0.20), vec2(0.11, 0.0))
    ) - 0.036;
    float dCheck = min(
      sdSegment(tp, vec2(-0.20, -0.02), vec2(-0.04, -0.18)),
      sdSegment(tp, vec2(-0.04, -0.18), vec2(0.23, 0.17))
    ) - 0.040;
    vec3 iconCol = mix(vec3(0.12, 0.14, 0.19), vec3(0.09, 0.62, 0.34), doneT);
    float iconMask = mix(aaStep(dChev), aaStep(dCheck), doneT);
    ceramic = mix(ceramic, iconCol, iconMask * 0.94);

    outCol = over(outCol, vec4(ceramic, tMask));
  }

  return outCol;
}
`,
  onCompleteParticles(particles, metrics) {
    const cx = metrics.centerX + metrics.pillHalfLenPx - metrics.pillRadiusPx * 0.08;
    const cy = metrics.centerY;
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10 + 0.2;
      const spd = 38 + Math.random() * 82;
      particles.spawn({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.0 + Math.random() * 2.0,
        length: 5,
        angle: ang,
        vAngle: 0,
        color: i % 2 === 0 ? '#86efac' : '#ffffff',
        alpha: 0.85,
        maxLife: 0.48 + Math.random() * 0.2,
        gravity: 20,
        drag: 0.91,
        shape: 'glint',
      });
    }
  },
};
