import type { SwipeSkin } from '../core/types';

export const radarSkin: SwipeSkin = {
  id: 'radar',
  name: 'Sonar Radar Sweep',
  zhName: '声呐雷达扫描锁定',
  category: 'Scan',
  tagline: 'Phosphor-green CRT sonar grid, glowing sweep beam illuminating targets to lock-on',
  defaultLabel: 'Sweep to scan',
  defaultDoneLabel: 'TARGET LOCKED',
  soundPreset: 'radar',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 700,
    fontSizeScale: 0.31,
    letterSpacing: 1.4,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 800,
    fontSizeScale: 0.36,
    letterSpacing: 2.2,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.09, 0.72);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.14;
  float beamX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Deep CRT phosphor-black monitor screen with subtle scanlines!
    float scanline = 0.90 + 0.10 * sin(p.y * 85.0);
    vec3 crt = vec3(0.025, 0.075, 0.045) * scanline;

    // Fine sonar coordinate grid & range rings
    float gridX = smoothstep(0.025, 0.006, abs(fract(p.x * 1.2) - 0.5));
    float gridY = smoothstep(0.025, 0.006, abs(fract(p.y * 1.5) - 0.5));
    crt += vec3(0.05, 0.32, 0.14) * max(gridX, gridY) * 0.55;

    // Glowing phosphor persistence trail decaying behind the scanning beam!
    float trailDist = beamX - p.x;
    float trail = (trailDist > 0.0) ? exp(-trailDist * 0.85) : 0.0;
    crt += vec3(0.06, 0.72, 0.30) * trail * 0.42;

    // 3 glowing radar target blips lighting up as the beam sweeps past them!
    vec2 b1 = vec2(-halfLen * 0.48, 0.32);
    vec2 b2 = vec2(0.25, -0.34);
    vec2 b3 = vec2(halfLen * 0.58, 0.24);
    for (int i = 0; i < 3; i++) {
      vec2 bp = (i == 0) ? b1 : ((i == 1) ? b2 : b3);
      float passed = smoothstep(bp.x - 0.08, bp.x + 0.12, beamX);
      float ping = 0.65 + 0.35 * sin(u_time * 6.0 + float(i) * 2.0);
      float dBlip = length(p - bp);
      float dotBlip = exp(-dBlip * 12.0) * passed * ping;
      float ringBlip = smoothstep(0.03, 0.006, abs(dBlip - 0.22)) * passed * u_done;
      crt += vec3(0.24, 1.0, 0.48) * (dotBlip * 1.2 + ringBlip * 0.75);
    }

    // Crisp vertical glowing phosphor scan beam line
    float beamCore = exp(-abs(p.x - beamX) * 22.0);
    crt += vec3(0.45, 1.0, 0.65) * beamCore * 0.95;

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.06, 0.32, u_doneElapsed) * u_done;

    crt = mix(crt, vec3(0.38, 0.96, 0.56), lbl * lblFade * 0.88);
    crt = mix(crt, vec3(0.68, 1.0, 0.76), doneTxt * doneFade * 0.98);

    // Matte dark-olive military CRT bezel rim
    float bezel = smoothstep(0.14, 0.04, edgeDist);
    crt = mix(crt, vec3(0.12, 0.15, 0.13) * (0.85 + 0.18 * p.y), bezel);

    outCol = over(outCol, vec4(crt, pillMask));
  }

  // ----- Tactical Knurled Radar Sweep Cursor Handle -----
  vec2 hp = p - vec2(beamX, 0.0);
  float dHandle = sdRoundBox(hp, vec2(0.18, 0.78), 0.09);
  float hMask = aaStep(dHandle);
  if (hMask > 0.001) {
    vec3 col = vec3(0.16, 0.22, 0.18) * (0.78 + 0.24 * smoothstep(-0.7, 0.7, hp.y));
    float slit = aaStep(sdRoundBox(hp, vec2(0.04, 0.58), 0.02));
    col = mix(col, vec3(0.32, 1.0, 0.54), slit);
    outCol = over(outCol, vec4(col, hMask));
  }

  return outCol;
}
`,
};
