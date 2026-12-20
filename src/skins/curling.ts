import type { SwipeSkin } from '../core/types';

export const curlingSkin: SwipeSkin = {
  id: 'curling',
  name: 'Curling Ice Stone',
  zhName: '冰壶滑行进垒',
  category: 'Slide',
  tagline: 'Pebbled Olympic curling ice, concentric target house rings & granite stone to bullseye',
  defaultLabel: 'Slide to the button',
  defaultDoneLabel: 'BULLSEYE ◎',
  soundPreset: 'curling',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.33,
    offsetX: 0.02,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.39,
    letterSpacing: 2.6,
    uppercase: true,
    offsetX: -0.08,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.58);

  float startX = -halfLen + 0.12;
  float buttonX = halfLen - 0.02;
  float stoneX = mix(startX, buttonX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Olympic pebbled curling ice sheet!
    float pebble = (vnoise(p * 82.0) - 0.5) * 0.045;
    vec3 ice = vec3(0.92, 0.965, 0.99) + pebble;
    // Crisp blue center hog/tee guide line painted under clear ice
    float centerLine = smoothstep(0.025, 0.006, abs(p.y));
    ice = mix(ice, vec3(0.18, 0.44, 0.78), centerLine * 0.25);

    // Concentric red-white-blue Olympic curling target house rings on the right!
    float dTarget = length(p - vec2(buttonX, 0.0));
    float blueRing = aaStep(dTarget - 0.95) * (1.0 - aaStep(dTarget - 0.65));
    float redRing  = aaStep(dTarget - 0.44) * (1.0 - aaStep(dTarget - 0.22));
    ice = mix(ice, vec3(0.14, 0.40, 0.78), blueRing * 0.85);
    ice = mix(ice, vec3(0.84, 0.18, 0.20), redRing * 0.88);

    // Subtle frosted skate/broom sweep shimmer behind the sliding stone!
    float sweep = smoothstep(stoneX + 0.05, stoneX - 0.25, p.x) * exp(-abs(p.y) * 2.8) * u_progress;
    ice += vec3(0.08, 0.12, 0.16) * sweep * 0.45;

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    ice = mix(ice, vec3(0.12, 0.24, 0.40), lbl * lblFade * 0.88);
    ice = mix(ice, vec3(0.10, 0.34, 0.68), doneTxt * doneFade * 0.96);
    ice *= mix(0.84, 1.0, smoothstep(0.0, 0.12, edgeDist));

    outCol = over(outCol, vec4(ice, pillMask));
  }

  // ----- Polished Scottish Granite Curling Stone with Red Gooseneck Handle -----
  vec2 sp = p - vec2(stoneX, 0.0);
  float stoneR = 0.62;
  float dStone = sdCircle(sp, stoneR);
  float dSh = sdCircle(sp - vec2(0.05, -0.09), stoneR);
  outCol = over(outCol, vec4(0.08, 0.16, 0.26, smoothstep(0.18, -0.03, dSh) * 0.40));

  float sMask = aaStep(dStone);
  if (sMask > 0.001) {
    float r = length(sp) / stoneR;
    // Speckled grey Scottish granite body + golden/yellow striking band + glossy top!
    float speckle = vnoise(sp * 58.0) * 0.55 + vnoise(sp * 130.0) * 0.45;
    vec3 granite = vec3(0.42, 0.45, 0.49) * (0.72 + 0.45 * speckle);
    float band = smoothstep(0.74, 0.82, r) * smoothstep(0.96, 0.88, r);
    granite = mix(granite, vec3(0.84, 0.72, 0.28), band * 0.75);
    // Curved stone lighting
    granite *= (0.78 + 0.28 * smoothstep(-stoneR, stoneR, sp.y));

    // Iconic red curling handle rotating gently with the stone's curl!
    vec2 hp = rot2(-u_progress * 1.4) * sp;
    float dGrip = sdRoundBox(hp - vec2(0.06, 0.0), vec2(0.28, 0.11), 0.07);
    float dBase = sdCircle(hp, 0.20);
    granite = mix(granite, vec3(0.88, 0.16, 0.16) * (0.8 + 0.25 * smoothstep(-0.15, 0.15, hp.y)), aaStep(min(dGrip, dBase)));

    outCol = over(outCol, vec4(granite, sMask));
  }

  return outCol;
}
`,
};
