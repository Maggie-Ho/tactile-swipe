import type { SwipeSkin } from '../core/types';

export const auroraSkin: SwipeSkin = {
  id: 'aurora',
  name: 'Polar Aurora Curtain',
  zhName: '极光天幕展开',
  category: 'Glow',
  tagline: 'Arctic starry night sky lit by rippling emerald-violet northern lights ribbons',
  defaultLabel: 'Unfurl the aurora',
  defaultDoneLabel: 'BOREALIS ✦',
  soundPreset: 'aurora',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.40,
    letterSpacing: 3.4,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.72);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float starX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Deep arctic midnight indigo polar sky
    vec3 sky = mix(vec3(0.03, 0.05, 0.11), vec3(0.06, 0.11, 0.20), 0.5 + 0.5 * p.y);

    // Crisp twinkling arctic stars
    float sg = hash21(floor(p * 24.0));
    float stars = smoothstep(0.982, 0.998, sg) * (0.65 + 0.35 * sin(u_time * 3.5 + sg * 50.0));
    sky += vec3(0.85, 0.94, 1.0) * stars;

    // ----- Rippling Shimmering Northern Lights Curtain Unfurling Behind starX! -----
    float reveal = smoothstep(starX + 0.35, starX - 0.55, p.x) * step(0.02, u_progress);
    float wave1 = sin(p.x * 1.6 - u_time * 1.1 + fbm(vec2(p.x * 0.9, u_time * 0.3)) * 2.5);
    float wave2 = sin(p.x * 2.8 + u_time * 0.8 + p.y * 1.4);
    float ribbon = exp(-abs(p.y - wave1 * 0.28) * 3.2) * (0.65 + 0.35 * wave2);
    float streaks = 0.65 + 0.35 * sin(p.x * 18.0 + p.y * 4.0 - u_time * 2.0);

    vec3 emerald = vec3(0.10, 0.96, 0.62);
    vec3 violet  = vec3(0.54, 0.24, 0.98);
    vec3 auroraCol = mix(emerald, violet, smoothstep(-0.2, 0.75, p.y));
    sky += auroraCol * ribbon * streaks * reveal * (0.85 + 0.35 * u_done);

    // Subtle snow-dusted pine horizon silhouette at very bottom
    float ridge = -0.78 + 0.12 * sin(p.x * 2.4) + 0.06 * sin(p.x * 9.0);
    sky = mix(sky, vec3(0.03, 0.05, 0.08), aaStep(p.y - ridge) * 0.82);

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.24, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    sky = mix(sky, vec3(0.84, 0.94, 0.98), lbl * lblFade * 0.88);
    sky = mix(sky, vec3(0.95, 1.0, 0.96), doneTxt * doneFade * 0.98);
    sky *= mix(0.72, 1.0, smoothstep(0.0, 0.13, edgeDist));

    outCol = over(outCol, vec4(sky, pillMask));
  }

  // ----- Crystalline Glowing Polar Star Slider Handle -----
  vec2 sp = p - vec2(starX, 0.0);
  float dStar = sdCircle(sp, 0.44);
  float halo = exp(-length(sp) * 2.4) * (0.45 + 0.35 * u_progress);
  outCol = over(outCol, vec4(vec3(0.24, 0.98, 0.76), halo * 0.55));

  float sMask = aaStep(dStar);
  if (sMask > 0.001) {
    float r = length(sp) / 0.44;
    vec3 crystal = mix(vec3(0.24, 0.92, 0.78), vec3(0.96, 1.0, 0.99), smoothstep(0.95, 0.15, r));
    // Crisp 4-point north-star core inside crystal orb
    float star4 = exp(-abs(sp.x) * 14.0) * exp(-abs(sp.y) * 3.5) + exp(-abs(sp.y) * 14.0) * exp(-abs(sp.x) * 3.5);
    crystal += vec3(1.0) * star4 * 0.85;
    outCol = over(outCol, vec4(crystal, sMask));
  }

  return outCol;
}
`,
};
