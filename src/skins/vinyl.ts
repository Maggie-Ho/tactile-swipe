import type { SwipeSkin } from '../core/types';

export const vinylSkin: SwipeSkin = {
  id: 'vinyl',
  name: 'Vinyl Tonearm Drop',
  zhName: '黑胶唱机落针',
  category: 'Spin',
  tagline: 'Micro-grooved jet-black 12-inch vinyl, red record label & chrome S-curve tonearm',
  defaultLabel: 'Cue tonearm to spin',
  defaultDoneLabel: '33 RPM · HI-FI',
  soundPreset: 'vinyl',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.31,
    letterSpacing: 1.0,
    offsetX: 0.05,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.36,
    letterSpacing: 2.4,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.72);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.18;
  float armX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 12-Inch Micro-Grooved Black Vinyl Record Spinning Smoothly -----
    vec2 center = vec2(halfLen + 0.35, -3.4);
    vec2 vp = p - center;
    float rad = length(vp);
    float ang = atan(vp.y, vp.x) + u_done * u_doneElapsed * 0.8 + u_progress * 0.6;

    // Fine concentric LP vinyl micro-grooves + classic anisotropic V-shaped specular sheen!
    float grooves = 0.5 + 0.5 * sin(rad * 125.0);
    float sheenBand = pow(max(0.0, cos((atan(vp.y, vp.x) - 1.75) * 3.0)), 6.0) * 0.24;
    float glint = pow(max(0.0, sin(ang * 2.0)), 8.0) * 0.05;

    vec3 vinyl = vec3(0.075, 0.078, 0.085) * (0.86 + 0.28 * grooves) + vec3(0.65, 0.68, 0.75) * (sheenBand + glint);

    // Iconic crimson-red center record label peeking cleanly on the far right curve!
    float labelMask = aaStep(length(p - vec2(halfLen + 0.55, 0.0)) - 1.15);
    vec3 redLabel = vec3(0.76, 0.16, 0.14) * (0.88 + 0.14 * p.y);
    vinyl = mix(vinyl, redLabel, labelMask * 0.94);

    // Warm vacuum-tube amber glow illuminating the platter once the needle drops!
    float warmGlow = smoothstep(0.0, 0.35, u_doneElapsed) * u_done;
    vinyl += vec3(0.92, 0.50, 0.12) * exp(-abs(p.y) * 2.2) * warmGlow * 0.18;
    vinyl *= mix(0.68, 1.0, smoothstep(0.0, 0.13, edgeDist));

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    vinyl = mix(vinyl, vec3(0.92, 0.90, 0.86), lbl * lblFade * 0.88);
    vinyl = mix(vinyl, vec3(1.0, 0.86, 0.48), doneTxt * doneFade * 0.98);

    outCol = over(outCol, vec4(vinyl, pillMask));
  }

  // ----- Machined Chrome Turntable Tonearm Headshell & Phono Cartridge -----
  vec2 hp = p - vec2(armX, 0.0);
  float dShell = sdRoundBox(rot2(-0.12) * hp, vec2(0.32, 0.66), 0.12);
  float dSh = sdRoundBox(rot2(-0.12) * (hp - vec2(0.05, -0.09)), vec2(0.32, 0.66), 0.12);
  outCol = over(outCol, vec4(0.02, 0.02, 0.03, smoothstep(0.18, -0.03, dSh) * 0.50));

  float sMask = aaStep(dShell);
  if (sMask > 0.001) {
    float brush = brushedMetal(hp * 2.5, 0.2);
    float bevel = smoothstep(0.0, 0.08, -dShell);
    vec3 chrome = vec3(0.82, 0.84, 0.87) * (0.70 + 0.30 * smoothstep(-0.6, 0.6, hp.y) + (brush - 0.5) * 0.12) * mix(0.64, 1.0, bevel);
    // Warm glowing amber phono cartridge indicator jewel
    float jewel = aaStep(sdCircle(hp - vec2(0.0, -0.34), 0.095));
    vec3 jewelCol = mix(vec3(0.35, 0.22, 0.10), vec3(1.0, 0.72, 0.18), 0.3 + 0.7 * u_done);
    chrome = mix(chrome, jewelCol, jewel);
    outCol = over(outCol, vec4(chrome, sMask));
  }

  return outCol;
}
`,
};
