import type { SwipeSkin } from '../core/types';

export const eclipseSkin: SwipeSkin = {
  id: 'eclipse',
  name: 'Solar Eclipse',
  zhName: '日食月影日冕环',
  category: 'Eclipse',
  tagline: 'Cratered lunar disc crossing the golden sun to ignite a glowing diamond-ring corona',
  defaultLabel: 'Slide to eclipse',
  defaultDoneLabel: 'TOTALITY',
  soundPreset: 'eclipse',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.34,
    offsetX: -0.02,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.40,
    letterSpacing: 4.0,
    uppercase: true,
    offsetX: -0.08,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.68);

  float startX = -halfLen + 0.08;
  float sunX   = halfLen - 0.10;
  float moonX  = mix(startX, sunX, u_progress);
  float totality = smoothstep(0.68, 0.98, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Sky transitions seamlessly from bright sunlit golden-azure to deep cosmic starry twilight!
    vec3 daySky   = mix(vec3(0.98, 0.80, 0.48), vec3(0.32, 0.62, 0.92), smoothstep(-0.7, 0.8, p.y));
    vec3 nightSky = mix(vec3(0.04, 0.05, 0.11), vec3(0.08, 0.10, 0.22), 0.5 + 0.5 * p.y);
    vec3 sky = mix(daySky, nightSky, smoothstep(0.15, 0.95, u_progress));

    // Tiny twinkling cosmic stars emerging as totality deepens!
    float starGrid = hash21(floor(p * 26.0));
    float starDot = smoothstep(0.985, 0.999, starGrid) * smoothstep(0.45, 0.95, u_progress);
    sky += vec3(0.90, 0.95, 1.0) * starDot * (0.6 + 0.4 * sin(u_time * 4.0 + starGrid * 40.0));

    // ----- Radiant Sun Disc & Animated Solar Corona on Right -----
    vec2 sp = p - vec2(sunX, 0.0);
    float sunDist = length(sp);
    float sunR = 0.64;

    // Shimmering solar corona streamers erupting dramatically at totality!
    float ang = atan(sp.y, sp.x);
    float rays = 0.65 + 0.35 * sin(ang * 12.0 + u_time * 1.4) * cos(ang * 7.0 - u_time * 0.9);
    float corona = exp(-max(0.0, sunDist - sunR) * 3.0) * (0.35 + 1.05 * totality * rays);
    sky += vec3(1.0, 0.72, 0.28) * corona * 0.75;
    sky += vec3(1.0, 0.96, 0.86) * exp(-max(0.0, sunDist - sunR) * 10.0) * totality * 1.1;

    // Bright golden sun photosphere
    float sunMask = aaStep(sunDist - sunR);
    vec3 sunCol = mix(vec3(1.0, 0.84, 0.32), vec3(1.0, 0.98, 0.88), smoothstep(sunR, 0.0, sunDist));
    sky = mix(sky, sunCol, sunMask);

    // ----- Text Readouts -----
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.45, 0.82, u_progress);
    float doneFade = smoothstep(0.68, 0.98, u_progress);

    sky = mix(sky, vec3(0.16, 0.20, 0.30), lbl * lblFade * 0.85);
    sky = mix(sky, vec3(0.98, 0.93, 0.76), doneTxt * doneFade * 0.96);

    // ----- Cratered Dark Lunar Disc Sliding Over the Sun -----
    vec2 mp = p - vec2(moonX, 0.0);
    float moonR = 0.63;
    float dMoon = length(mp) - moonR;
    float moonMask = aaStep(dMoon);
    if (moonMask > 0.001) {
      float mr = clamp(length(mp) / moonR, 0.0, 1.0);
      float craters = fbm(mp * 6.5) * 0.55 + vnoise(mp * 16.0) * 0.45;
      // Moon starts cool lit slate, darkens into dramatic obsidian silhouette during totality!
      vec3 moonDay = mix(vec3(0.32, 0.35, 0.42), vec3(0.58, 0.62, 0.68), craters * (0.5 + 0.5 * smoothstep(-moonR, moonR, mp.y)));
      vec3 moonTotality = vec3(0.035, 0.04, 0.07) * (0.8 + 0.4 * craters);
      vec3 moonCol = mix(moonDay, moonTotality, totality * 0.92);

      // Luminous golden-white diamond-ring rim catchlight at totality!
      float rim = smoothstep(0.84, 0.99, mr) * totality;
      float diamond = exp(-length(mp - vec2(0.42, 0.44)) * 6.5) * totality;
      moonCol += vec3(1.0, 0.88, 0.55) * rim * 0.95 + vec3(1.0, 0.98, 0.92) * diamond * 1.4;

      sky = mix(sky, moonCol, moonMask);
    }

    sky *= mix(0.75, 1.0, smoothstep(0.0, 0.12, edgeDist));
    outCol = over(outCol, vec4(sky, pillMask));
  }

  return outCol;
}
`,
};
