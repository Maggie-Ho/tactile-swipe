import type { SwipeSkin } from '../core/types';

export const curtainSkin: SwipeSkin = {
  id: 'curtain',
  name: 'Velvet Stage Curtain',
  zhName: '剧场天鹅绒幕布',
  category: 'Premiere',
  tagline: 'Pleated crimson theater velvet with golden fringe trim unveiling a spotlight stage',
  defaultLabel: 'Draw to premiere',
  defaultDoneLabel: 'SHOWTIME',
  soundPreset: 'curtain',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    letterSpacing: 1.0,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.44,
    letterSpacing: 3.4,
    uppercase: true,
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const cy = metrics.centerY;
    for (let i = 0; i < 12; i++) {
      particles.spawn({
        x: metrics.centerX + (Math.random() - 0.5) * metrics.pillHalfLenPx * 1.7,
        y: cy + (Math.random() - 0.5) * r * 1.1,
        vx: (Math.random() - 0.5) * 32,
        vy: -14 - Math.random() * 26,
        size: 4.5 + Math.random() * 5,
        length: 6,
        angle: Math.random() * Math.PI,
        vAngle: (Math.random() - 0.5) * 4,
        color: i % 2 === 0 ? '#FFE28A' : '#FFF7D6',
        alpha: 0.9,
        maxLife: 0.75 + Math.random() * 0.45,
        gravity: 16,
        drag: 3.2,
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

  // Leading curtain edge sweeps from left across to far right, bunching pleats as it gathers!
  float drawX = mix(-halfLen - 0.25, halfLen + 0.62, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Warm Spotlight Theater Stage Underneath (Left of drawX) -----
    vec3 stageBg = vec3(0.08, 0.065, 0.085);
    // Warm theatrical cone spotlight illuminating center stage
    float spot = exp(-length((p - vec2(0.0, 0.15)) * vec2(0.28, 0.85)) * 1.4);
    stageBg += vec3(0.42, 0.30, 0.14) * spot * (0.55 + 0.45 * u_done);
    // Subtle dark stage floor reflection at bottom
    stageBg *= (0.86 + 0.18 * smoothstep(-1.0, 0.5, p.y));

    // Gleaming warm marquee gold "SHOWTIME"
    float doneTxt = sampleDone(p);
    float shimmer = 1.0 + 0.18 * sin(p.x * 2.5 - u_time * 3.0) * u_done;
    vec3 goldMarquee = vec3(1.0, 0.88, 0.52) * shimmer;
    stageBg = mix(stageBg, goldMarquee, doneTxt * 0.96);

    // Soft shadow cast by drawn velvet curtain onto stage
    float curtainCastSh = smoothstep(drawX - 0.55, drawX + 0.05, p.x);
    stageBg *= mix(1.0, 0.45, curtainCastSh * 0.72);

    // ----- 2. Pleated Crimson Velvet Drapery (Right of drawX) -----
    // Compress horizontal coordinate into remaining right span so pleats physically gather!
    float rightEdge = halfLen + 1.05;
    float span = max(0.35, rightEdge - drawX);
    float uCurtain = clamp((p.x - drawX) / span, 0.0, 1.0);

    // Rich vertical velvet folds (tighten naturally as span shrinks!)
    float foldFreq = 8.5 * TAU;
    float foldWave = sin(uCurtain * foldFreq + sin(p.y * 1.8) * 0.45);
    float foldDepth = 0.5 + 0.5 * foldWave;
    // Velvet sheen: brightest along grazing curved fold shoulders, deepest velvet black in troughs!
    float velvetSheen = pow(1.0 - abs(foldWave), 2.2) * 0.34;
    float napGrain = (vnoise(p * 110.0) - 0.5) * 0.04;

    vec3 crimsonDeep = vec3(0.26, 0.025, 0.045);
    vec3 crimsonRich = vec3(0.68, 0.075, 0.11);
    vec3 velvet = mix(crimsonDeep, crimsonRich, foldDepth) + vec3(0.88, 0.22, 0.24) * velvetSheen + napGrain;
    velvet *= (0.86 + 0.16 * p.y) * mix(0.72, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Shimmering woven golden bullion fringe trim along the leading left edge of the curtain!
    float trimDist = p.x - drawX;
    float trimMask = smoothstep(0.19, 0.14, trimDist) * smoothstep(-0.02, 0.03, trimDist);
    float tasselThreads = 0.75 + 0.25 * sin(p.y * 42.0);
    vec3 goldTrim = vec3(0.92, 0.74, 0.28) * tasselThreads * (0.85 + 0.20 * foldDepth);
    velvet = mix(velvet, goldTrim, trimMask * 0.94);

    // Cream gold-embossed prompt text draped subtly across curtain
    float lbl = sampleLabel(p);
    float lblFade = smoothstep(0.45, 0.05, u_progress);
    velvet = mix(velvet, vec3(0.99, 0.91, 0.72), lbl * lblFade * 0.90);

    // Slightly scalloped leading drapery edge
    float scallop = sin(p.y * 4.0) * 0.035;
    float curtainMask = aaStep((drawX + scallop) - p.x);
    vec3 surfaceCol = mix(stageBg, velvet, curtainMask);

    outCol = over(outCol, vec4(surfaceCol, pillMask));
  }

  // ----- 3. Sculpted Golden Tassel Cord Handle -----
  float handleVis = 1.0 - smoothstep(0.18, 0.65, u_doneElapsed) * u_done * 0.0;
  vec2 hp = p - vec2(drawX + 0.04, 0.0);
  float sway = -u_inertia * 0.22;
  vec2 hpr = rot2(-sway) * hp;

  float dHandle = sdRoundBox(hpr, vec2(0.18, 0.44), 0.14);
  float dHandleSh = sdRoundBox(hpr - vec2(0.05, -0.09), vec2(0.18, 0.44), 0.14);
  outCol = over(outCol, vec4(0.08, 0.02, 0.02, smoothstep(0.18, -0.03, dHandleSh) * 0.44 * handleVis));

  float hMask = aaStep(dHandle) * handleVis;
  if (hMask > 0.001) {
    float ridges = 0.78 + 0.22 * sin(hpr.y * 32.0);
    float bevel = smoothstep(0.0, 0.07, -dHandle);
    float light = 0.72 + 0.30 * smoothstep(-0.18, 0.18, -hpr.x + hpr.y * 0.3) + u_hover * 0.08;
    vec3 goldKnot = vec3(0.94, 0.76, 0.30) * light * ridges * mix(0.68, 1.0, bevel);
    outCol = over(outCol, vec4(goldKnot, hMask));
  }

  return outCol;
}
`,
};
