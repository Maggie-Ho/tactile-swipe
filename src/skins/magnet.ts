import type { SwipeSkin } from '../core/types';

export const magnetSkin: SwipeSkin = {
  id: 'magnet',
  name: 'Neodymium Magnet Dock',
  zhName: '钕磁铁吸附对接',
  category: 'Connect',
  tagline: 'Ceramic magnetic rail, two-tone N-S bar magnet, live cyan flux lines & magnetic snap',
  defaultLabel: 'Snap to connect',
  defaultDoneLabel: 'CONNECTED',
  soundPreset: 'magnet',
  completionThreshold: 0.82,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.02,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 2.4,
    uppercase: true,
    offsetX: -0.06,
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const dockX = metrics.centerX + (metrics.halfLen - 0.14) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const spd = 45 + Math.random() * 65;
      particles.spawn({
        x: dockX,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 4.5 + Math.random() * 4.5,
        length: 6,
        angle: a,
        vAngle: 4,
        color: i % 2 === 0 ? '#42D8FF' : '#FFFFFF',
        alpha: 0.92,
        maxLife: 0.40 + Math.random() * 0.22,
        gravity: 0,
        drag: 5.2,
        shape: 'glint',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.1, 0.60);

  float startX = -halfLen + 0.14;
  float dockX  = halfLen - 0.04;
  float endX   = dockX - 0.62;
  // Subtle magnetic pull acceleration curve near the docking target!
  float magPull = u_progress + smoothstep(0.65, 1.0, u_progress) * 0.04 * (1.0 - u_done);
  float magX = mix(startX, endX, clamp(magPull, 0.0, 1.0));
  float connected = smoothstep(0.0, 0.24, u_doneElapsed) * u_done;

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    // Clean matte ceramic-white magnetic rail housing
    vec3 ceramic = vec3(0.945, 0.952, 0.965) * (0.94 + 0.06 * p.y);
    ceramic *= mix(0.86, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed subtle silver guide groove
    float dGroove = sdPill(p, halfLen - 0.18, 0.72);
    float grooveMask = aaStep(dGroove);
    vec3 track = mix(vec3(0.87, 0.89, 0.92), vec3(0.92, 0.94, 0.97), smoothstep(0.7, -0.7, p.y));
    ceramic = mix(ceramic, track, grooveMask * 0.75);

    // ----- Live Curved Cyan Magnetic Flux Field Lines Between Magnet & Dock! -----
    float gap = max(0.08, dockX - (magX + 0.56));
    float fluxStrength = smoothstep(0.28, 0.92, u_progress) * (1.0 - smoothstep(0.15, 0.55, u_doneElapsed) * u_done);
    if (fluxStrength > 0.01 && p.x > magX + 0.40 && p.x < dockX) {
      float u = (p.x - (magX + 0.40)) / max(0.05, dockX - (magX + 0.40));
      float arch = sin(u * PI);
      // 3 symmetric curved dipole field arcs
      float lines = 0.0;
      for (int k = -1; k <= 1; k++) {
        float targetY = float(k) * (0.28 + 0.26 * arch);
        lines += exp(-abs(p.y - targetY) * 26.0);
      }
      float pulse = 0.65 + 0.35 * sin(u * 14.0 - u_time * 12.0);
      ceramic = mix(ceramic, vec3(0.08, 0.74, 0.98), clamp(lines * fluxStrength * pulse * 0.85, 0.0, 0.92));
    }

    // Expanding magnetic snap shockwave pulse ring on lock-in!
    if (u_done > 0.5 && u_doneElapsed < 0.7) {
      float ringR = u_doneElapsed * 4.5;
      float ring = exp(-abs(length(p - vec2(dockX - 0.1, 0.0)) - ringR) * 14.0) * (1.0 - u_doneElapsed / 0.7);
      ceramic = mix(ceramic, vec3(0.10, 0.72, 0.98), ring * 0.65);
    }

    // Prompt & Connected readouts
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.06, 0.32, u_doneElapsed) * u_done;

    ceramic = mix(ceramic, vec3(0.24, 0.28, 0.36), lbl * lblFade * 0.86);
    ceramic = mix(ceramic, vec3(0.06, 0.48, 0.78), doneTxt * doneFade * 0.94);

    // ----- Recessed Chrome Magnetic Docking Receiver on Right -----
    vec2 dp = p - vec2(dockX, 0.0);
    float dDock = sdRoundBox(dp, vec2(0.24, 0.58), 0.11);
    float dockMask = aaStep(dDock);
    if (dockMask > 0.001) {
      float brushD = brushedMetal(dp * 2.5, 1.57);
      float lightD = 0.66 + 0.34 * smoothstep(-0.5, 0.5, dp.y) + (brushD - 0.5) * 0.12;
      vec3 chromeDock = vec3(0.76, 0.80, 0.86) * lightD;
      // Glowing cyan magnetic lock indicator bar inside dock when snapped!
      float lockBar = aaStep(sdRoundBox(dp - vec2(0.05, 0.0), vec2(0.055, 0.36), 0.03));
      chromeDock = mix(chromeDock, mix(vec3(0.22, 0.26, 0.32), vec3(0.14, 0.86, 1.0), connected), lockBar);
      ceramic = mix(ceramic, chromeDock, dockMask);
    }

    outCol = over(outCol, vec4(ceramic, pillMask));
  }

  // ----- 3D Brushed Two-Tone Red/Blue N-S Neodymium Bar Magnet -----
  vec2 mp = p - vec2(magX, 0.0);
  float dMag = sdRoundBox(mp, vec2(0.54, 0.56), 0.14);

  // Soft cast drop shadow
  float dMagSh = sdRoundBox(mp - vec2(0.05, -0.10), vec2(0.54, 0.56), 0.14);
  outCol = over(outCol, vec4(0.08, 0.12, 0.18, smoothstep(0.20, -0.04, dMagSh) * 0.36));

  float magMask = aaStep(dMag);
  if (magMask > 0.001) {
    float bevel = smoothstep(0.0, 0.09, -dMag);
    float brushM = brushedMetal(mp * 2.4, 0.0);
    float lightM = 0.78 + 0.24 * smoothstep(-0.5, 0.5, mp.y) + (brushM - 0.5) * 0.08 + u_hover * 0.05;

    // Classic N (crimson red, left) / S (cobalt blue, right) neodymium magnet halves separated by a brushed steel band!
    float isBlue = smoothstep(-0.02, 0.02, mp.x);
    vec3 redPole  = vec3(0.86, 0.22, 0.22);
    vec3 bluePole = vec3(0.16, 0.44, 0.86);
    vec3 magCol = mix(redPole, bluePole, isBlue) * lightM * mix(0.68, 1.0, bevel);

    // Metallic brushed chrome pole tip on the right face + center divider seam
    float chromeTip = smoothstep(0.36, 0.40, mp.x);
    float centerBand = smoothstep(0.045, 0.02, abs(mp.x));
    magCol = mix(magCol, vec3(0.84, 0.87, 0.91) * lightM, max(chromeTip, centerBand));

    outCol = over(outCol, vec4(magCol, magMask));
  }

  return outCol;
}
`,
};
