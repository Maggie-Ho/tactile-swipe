import type { SwipeSkin } from '../core/types';

export const typewriterSkin: SwipeSkin = {
  id: 'typewriter',
  name: 'Typewriter Carriage',
  zhName: '复古打字机回车杆',
  category: 'Send',
  tagline: 'Cast-iron crinkle chassis, cream bond paper, chrome return lever & brass margin DING bell',
  defaultLabel: 'Return to send',
  defaultDoneLabel: 'SENT · DING!',
  soundPreset: 'typewriter',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontFamily: '"Courier New", "SF Mono", monospace',
    fontWeight: 700,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontFamily: '"Courier New", "SF Mono", monospace',
    fontWeight: 800,
    fontSizeScale: 0.38,
    letterSpacing: 1.8,
    uppercase: true,
    offsetX: -0.04,
  },
  onCompleteParticles(particles, metrics) {
    // Crisp ringing soundwave glints around the brass margin bell!
    const r = metrics.pillRadiusPx;
    const x = metrics.centerX + (metrics.halfLen - 0.1) * r;
    const cy = metrics.centerY;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spd = 38 + Math.random() * 52;
      particles.spawn({
        x,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 4.5 + Math.random() * 4,
        length: 6,
        angle: a,
        vAngle: 3,
        color: '#FFE084',
        alpha: 0.9,
        maxLife: 0.48 + Math.random() * 0.2,
        gravity: 0,
        drag: 4.5,
        shape: 'glint',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.70);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float leverX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Vintage crinkle-enamel cast-iron typewriter chassis
    float crinkle = (vnoise(p * 115.0) - 0.5) * 0.075;
    vec3 iron = vec3(0.14, 0.15, 0.155) * (0.90 + 0.14 * p.y) + crinkle;
    iron *= mix(0.65, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Cream cotton bond paper sheet fed over the rubber platen!
    float dPaper = sdRoundBox(p, vec2(halfLen - 0.16, 0.70), 0.08);
    float paperMask = aaStep(dPaper);
    if (paperMask > 0.001) {
      float grain = paperGrain(p);
      vec3 bond = vec3(0.96, 0.94, 0.89) + grain * 0.025;
      // Subtle top platen roller shadow & crisp chrome paper-bail bar across top
      float bailBar = aaStep(abs(p.y - 0.54) - 0.045);
      bond = mix(bond, vec3(0.76, 0.78, 0.81), bailBar * 0.88);

      // Typewriter ribbon ink (classic black/red bi-color ribbon!)
      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.08, 0.32, u_doneElapsed) * u_done;

      bond = mix(bond, vec3(0.15, 0.15, 0.16), lbl * lblFade * 0.90);
      // Red ribbon highlight on SENT · DING!
      bond = mix(bond, vec3(0.78, 0.15, 0.14), doneTxt * doneFade * 0.94);

      iron = mix(iron, bond, paperMask);
    }

    // Expanding brass bell ring ripple on right upon completion!
    if (u_done > 0.5 && u_doneElapsed < 0.85) {
      float ringR = u_doneElapsed * 3.8;
      float ring = exp(-abs(length(p - vec2(endX, 0.0)) - ringR) * 14.0) * (1.0 - u_doneElapsed / 0.85);
      iron = mix(iron, vec3(0.98, 0.82, 0.36), ring * 0.65);
    }

    outCol = over(outCol, vec4(iron, pillMask));
  }

  // ----- Sculpted Chrome Carriage-Return Lever -----
  vec2 lp = p - vec2(leverX, 0.0);
  float dArm = sdRoundBox(rot2(-0.18) * lp, vec2(0.20, 0.74), 0.12);
  float dSh = sdRoundBox(rot2(-0.18) * (lp - vec2(0.06, -0.10)), vec2(0.20, 0.74), 0.12);
  outCol = over(outCol, vec4(0.04, 0.04, 0.04, smoothstep(0.20, -0.03, dSh) * 0.46));

  float aMask = aaStep(dArm);
  if (aMask > 0.001) {
    float bevel = smoothstep(0.0, 0.08, -dArm);
    float spec = exp(-pow((lp.x + 0.04) * 12.0, 2.0)) * 0.36;
    vec3 chrome = vec3(0.84, 0.86, 0.89) * (0.70 + 0.30 * smoothstep(-0.6, 0.6, lp.y) + u_hover * 0.06) * mix(0.62, 1.0, bevel) + vec3(spec);
    outCol = over(outCol, vec4(chrome, aMask));
  }

  return outCol;
}
`,
};
