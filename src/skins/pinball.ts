import type { SwipeSkin } from '../core/types';

export const pinballSkin: SwipeSkin = {
  id: 'pinball',
  name: 'Pinball Plunger',
  zhName: '弹球机弹簧拉杆',
  category: 'Shoot',
  tagline: 'Retro arcade shooter lane, coiled steel spring, mirror-chrome pinball & neon launch',
  defaultLabel: 'Pull to launch ball',
  defaultDoneLabel: 'MULTIBALL ★',
  soundPreset: 'pinball',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.32,
    letterSpacing: 1.0,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.39,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.05,
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (metrics.halfLen - 0.15) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const spd = 48 + Math.random() * 82;
      particles.spawn({
        x,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 4.5 + Math.random() * 4.5,
        length: 6,
        angle: a,
        vAngle: 4,
        color: i % 2 === 0 ? '#FF4D8D' : '#FFE45E',
        alpha: 0.94,
        maxLife: 0.48 + Math.random() * 0.24,
        gravity: 0,
        drag: 4.4,
        shape: 'glint',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.70);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.14;
  float ballX = mix(startX, endX, u_progress);
  float neon = smoothstep(0.0, 0.25, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Retro 1980s pinball cabinet cherry-red trim rails + lacquered maple shooter lane!
    float dLane = sdPill(p, halfLen - 0.06, 0.78);
    float laneMask = aaStep(dLane);
    vec3 cabinet = vec3(0.76, 0.14, 0.20) * (0.86 + 0.18 * p.y);
    cabinet *= mix(0.66, 1.0, smoothstep(0.0, 0.13, edgeDist));

    if (laneMask > 0.001) {
      // Classic midnight-indigo arcade playfield with chevron launch arrows!
      vec3 lane = vec3(0.09, 0.10, 0.22) * (0.88 + 0.18 * smoothstep(0.75, -0.75, p.y));

      // Glowing yellow/magenta arcade shooter chevrons lighting up progressively!
      float chevPitch = 0.65;
      float cx = fract((p.x + halfLen) / chevPitch) - 0.5;
      float chev = smoothstep(0.14, 0.04, abs(cx - abs(p.y) * 0.35)) * step(abs(p.y), 0.52);
      float lit = step(p.x, ballX);
      vec3 chevCol = mix(vec3(0.22, 0.24, 0.40), mix(vec3(1.0, 0.84, 0.18), vec3(1.0, 0.26, 0.58), neon), lit);
      lane = mix(lane, chevCol, chev * 0.65);

      // Coiled steel compression spring stretching behind the launching pinball!
      if (p.x < ballX - 0.42 && p.x > startX - 0.35 && abs(p.y) < 0.28) {
        float span = max(0.3, (ballX - 0.42) - (startX - 0.35));
        float u = (p.x - (startX - 0.35)) / span;
        float coil = sin((u * 12.0 + p.y * 0.6) * TAU);
        float wire = smoothstep(0.45, 0.88, coil) * smoothstep(0.28, 0.20, abs(p.y));
        lane = mix(lane, vec3(0.74, 0.78, 0.84) * (0.7 + 0.35 * smoothstep(-0.2, 0.2, p.y)), wire * 0.90);
      }

      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.06, 0.32, u_doneElapsed) * u_done;

      lane = mix(lane, vec3(0.98, 0.95, 0.82), lbl * lblFade * 0.92);
      lane = mix(lane, vec3(1.0, 0.92, 0.34), doneTxt * doneFade * 0.98);

      cabinet = mix(cabinet, lane, laneMask);
    }

    outCol = over(outCol, vec4(cabinet, pillMask));
  }

  // ----- Gleaming Mirror-Chrome Solid Steel Pinball Sphere -----
  vec2 bp = p - vec2(ballX, 0.0);
  float ballR = 0.56;
  float dBall = sdCircle(bp, ballR);
  float dSh = sdCircle(bp - vec2(0.06, -0.10), ballR);
  outCol = over(outCol, vec4(0.02, 0.02, 0.06, smoothstep(0.18, -0.03, dSh) * 0.54));

  float bMask = aaStep(dBall);
  if (bMask > 0.001) {
    vec2 nXY = bp / ballR;
    float nz = sqrt(max(0.02, 1.0 - dot(nXY, nXY)));
    vec3 N = normalize(vec3(nXY, nz));
    // Fake chrome environment reflection map (bright studio sky + arcade neon horizon!)
    vec3 skyEnv = mix(vec3(0.14, 0.16, 0.30), vec3(0.95, 0.98, 1.0), smoothstep(-0.15, 0.55, N.y));
    skyEnv += vec3(0.98, 0.26, 0.54) * exp(-abs(N.y + 0.15) * 6.0) * 0.45;
    float spec = pow(max(0.0, dot(N, normalize(vec3(-0.4, 0.65, 0.8)))), 28.0);
    vec3 chromeBall = skyEnv + vec3(1.0) * spec * 0.95;
    outCol = over(outCol, vec4(chromeBall, bMask));
  }

  return outCol;
}
`,
};
