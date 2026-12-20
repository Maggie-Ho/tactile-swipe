import type { SwipeSkin } from '../core/types';

export const dominoSkin: SwipeSkin = {
  id: 'domino',
  name: 'Domino Chain',
  zhName: '象牙骨牌连锁推倒',
  category: 'Cascade',
  tagline: 'Walnut tabletop lined with 8 spotted ivory domino tiles toppling in sequence',
  defaultLabel: 'Tip to trigger',
  defaultDoneLabel: 'TRIGGERED',
  soundPreset: 'domino',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.33,
    offsetX: 0.03,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.40,
    letterSpacing: 3.0,
    uppercase: true,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.68);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Rich dark walnut game-table surface
    float grain = vnoise(vec2(p.x * 2.4, p.y * 28.0)) * 0.6 + vnoise(vec2(p.x * 7.0, p.y * 60.0)) * 0.4;
    vec3 walnut = mix(vec3(0.20, 0.13, 0.09), vec3(0.32, 0.21, 0.14), grain);
    walnut *= (0.90 + 0.12 * p.y) * mix(0.68, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed green baize / tabletop felt inlay track
    float dTrack = sdPill(p, halfLen - 0.08, 0.78);
    float trackMask = aaStep(dTrack);
    vec3 felt = vec3(0.11, 0.24, 0.18) * (0.92 + 0.12 * vnoise(p * 80.0)) * mix(0.75, 1.0, smoothstep(0.0, 0.18, -dTrack));
    walnut = mix(walnut, felt, trackMask);

    // Text readouts cleanly placed in upper baize band above the domino row!
    float lbl = sampleLabel(p - vec2(0.0, 0.28));
    float doneTxt = sampleDone(p - vec2(0.0, 0.26));
    float lblFade = 1.0 - smoothstep(0.10, 0.45, u_progress);
    float doneFade = smoothstep(0.45, 0.92, u_progress);

    walnut = mix(walnut, vec3(0.95, 0.92, 0.84), lbl * lblFade * 0.92);
    walnut = mix(walnut, vec3(0.98, 0.88, 0.54), doneTxt * doneFade * 0.98);

    outCol = over(outCol, vec4(walnut, pillMask));
  }

  // ----- 8 Spotted Ivory Domino Tiles Toppling in a Cascading Wave Along Lower Rail! -----
  float startX = -halfLen + 0.02;
  float endX = halfLen - 0.22;
  float span = endX - startX;

  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float tileX = startX + (fi / 7.0) * span;
    float triggerStart = (fi / 8.0) * 0.82;
    float fall = smoothstep(triggerStart, triggerStart + 0.20, u_progress);

    float halfW = mix(0.10, 0.30, fall);
    float halfH = mix(0.32, 0.22, fall);
    float cx = tileX + fall * 0.22;
    float tilt = -fall * 0.05;

    vec2 dp = rot2(-tilt) * (p - vec2(cx, -0.34));
    float dTile = sdRoundBox(dp, vec2(halfW, halfH), 0.05);

    float shOff = mix(0.08, 0.035, fall);
    float dSh = sdRoundBox(dp - vec2(shOff, -shOff), vec2(halfW, halfH), 0.05);
    outCol = over(outCol, vec4(0.03, 0.06, 0.04, smoothstep(0.12, -0.02, dSh) * 0.36));

    float tMask = aaStep(dTile);
    if (tMask > 0.001) {
      float bevel = smoothstep(0.0, 0.045, -dTile);
      float light = 0.80 + 0.22 * smoothstep(-halfH, halfH, dp.y) + (1.0 - fall) * 0.06;
      vec3 ivory = vec3(0.96, 0.94, 0.87) * light * mix(0.76, 1.0, bevel);

      if (fall > 0.25) {
        float divLine = smoothstep(0.018, 0.005, abs(dp.x)) * step(abs(dp.y), halfH * 0.78);
        ivory = mix(ivory, vec3(0.68, 0.56, 0.28), divLine * fall);
        float pip1 = aaStep(sdCircle(dp - vec2(-0.13, 0.08), 0.04));
        float pip2 = aaStep(sdCircle(dp - vec2(-0.13, -0.08), 0.04));
        float pip3 = aaStep(sdCircle(dp - vec2(0.13, 0.0), 0.04));
        float pips = max(max(pip1, pip2), pip3);
        ivory = mix(ivory, vec3(0.12, 0.12, 0.14), pips * smoothstep(0.25, 0.65, fall));
      }

      outCol = over(outCol, vec4(ivory, tMask));
    }
  }

  return outCol;
}
`,
};
