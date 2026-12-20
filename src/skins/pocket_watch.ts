import type { SwipeSkin } from '../core/types';

export const pocketWatchSkin: SwipeSkin = {
  id: 'pocket_watch',
  name: 'Pocket Watch Lid',
  zhName: '怀表雕花表盖弹开',
  category: 'Horology',
  tagline: 'Guilloché antique gold hunter lid sliding open onto porcelain Roman dial & blued hands',
  defaultLabel: 'Pop watch lid open',
  defaultDoneLabel: '10:10 · SWISS',
  soundPreset: 'pocket_watch',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.32,
    letterSpacing: 1.0,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.37,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.70);

  float lidX = mix(-halfLen - 0.10, halfLen + 0.65, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Luminous White Enamel Porcelain Pocket Watch Dial Underneath (Left of lidX) -----
    vec3 porcelain = vec3(0.975, 0.962, 0.928) * (0.94 + 0.06 * p.y);
    // Crisp antique gold outer case bezel
    float goldBezel = smoothstep(0.16, 0.04, edgeDist);
    vec3 gold = vec3(0.86, 0.71, 0.34) * (0.80 + 0.24 * p.y);

    // Railroad minute track along top & bottom porcelain dial perimeter!
    float rail = smoothstep(0.025, 0.006, abs(abs(p.y) - 0.72));
    float minTicks = smoothstep(0.12, 0.04, abs(fract(p.x * 4.5) - 0.5)) * smoothstep(0.60, 0.74, abs(p.y));
    porcelain = mix(porcelain, vec3(0.12, 0.15, 0.24), max(rail, minTicks) * 0.82);

    // Delicate blued-steel Breguet watch hands sweeping gently at the left sub-dial!
    vec2 subP = p - vec2(-halfLen + 0.24, 0.0);
    float subRing = smoothstep(0.025, 0.006, abs(length(subP) - 0.44));
    porcelain = mix(porcelain, vec3(0.14, 0.20, 0.36), subRing * 0.75);
    float handAng = -u_progress * 2.2 - u_done * 0.5;
    vec2 hp = rot2(-handAng) * subP;
    float hand = aaStep(sdSegment(hp, vec2(0.0, 0.0), vec2(0.0, 0.36)) - 0.025);
    porcelain = mix(porcelain, vec3(0.09, 0.24, 0.62), hand);

    float doneTxt = sampleDone(p);
    porcelain = mix(porcelain, vec3(0.10, 0.16, 0.30), doneTxt * smoothstep(0.18, 0.65, u_progress) * 0.94);

    // ----- 2. Ornate Engraved Guilloché Antique Gold Hunter Lid (Right of lidX) -----
    float dx = p.x - lidX;
    float sunburst = 0.5 + 0.5 * sin(length(vec2(dx - 2.2, p.y)) * 22.0) * sin(atan(p.y, dx - 2.2) * 28.0);
    vec3 engravedGold = mix(vec3(0.68, 0.53, 0.22), vec3(0.96, 0.84, 0.46), 0.42 + 0.32 * sunburst + 0.26 * (0.5 + 0.5 * p.y));
    // Raised gold lip along left opening edge of lid
    float lidLip = smoothstep(0.18, 0.04, dx) * step(0.0, dx);
    engravedGold += vec3(0.24, 0.20, 0.08) * lidLip;

    float lbl = sampleLabel(p);
    engravedGold = mix(engravedGold, vec3(0.26, 0.18, 0.05), lbl * (1.0 - smoothstep(0.35, 0.75, u_progress)) * 0.88);

    float lidMask = aaStep(-dx);
    // Cast shadow from lid onto porcelain dial
    float lidSh = smoothstep(-0.32, 0.0, dx) * (1.0 - lidMask);
    porcelain *= (1.0 - lidSh * 0.38);

    vec3 surface = mix(porcelain, engravedGold, lidMask);
    surface = mix(surface, gold, goldBezel * 0.88);

    outCol = over(outCol, vec4(surface, pillMask));
  }

  return outCol;
}
`,
};
