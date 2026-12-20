import type { SwipeSkin } from '../core/types';

export const seismographSkin: SwipeSkin = {
  id: 'seismograph',
  name: 'Seismograph Stylus',
  zhName: '地震仪笔针绘波',
  category: 'Record',
  tagline: 'Millimeter graph-paper drum where a brass stylus inks a live seismic waveform trace',
  defaultLabel: 'Trace to record',
  defaultDoneLabel: 'MAG 7.2 · LOGGED',
  soundPreset: 'seismograph',
  completionThreshold: 0.86,
  resetMaxOnCancel: false,
  labelStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 700,
    fontSizeScale: 0.30,
    letterSpacing: 1.0,
    offsetX: 0.04,
  },
  doneStyle: {
    fontFamily: '"SF Mono", "JetBrains Mono", monospace',
    fontWeight: 800,
    fontSizeScale: 0.34,
    letterSpacing: 1.8,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
float seismicWave(float x) {
  float env = 0.18 + 0.55 * exp(-pow((x + 0.2) * 0.75, 2.0)) + 0.28 * exp(-pow((x - 1.4) * 1.1, 2.0));
  return (sin(x * 16.0) * 0.55 + sin(x * 37.0 + 1.2) * 0.30 + sin(x * 61.0) * 0.15) * env;
}

vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.58);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float traceProg = max(u_progress, u_maxProgress);
  float penX = mix(startX, endX, u_progress);
  float tracedX = mix(startX - 0.05, endX + 0.05, traceProg);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float grain = paperGrain(p);

    // Vintage cream thermal/millimeter seismograph chart paper!
    vec3 paper = vec3(0.975, 0.962, 0.924) + grain * 0.024;
    // Fine coral-orange scientific millimeter grid lines
    float minorX = smoothstep(0.06, 0.015, abs(fract(p.x * 3.0) - 0.5));
    float minorY = smoothstep(0.06, 0.015, abs(fract(p.y * 3.0) - 0.5));
    float majorX = smoothstep(0.05, 0.012, abs(fract(p.x * 0.6) - 0.5));
    float majorY = smoothstep(0.05, 0.012, abs(fract(p.y * 0.6) - 0.5));
    paper = mix(paper, vec3(0.92, 0.72, 0.62), max(minorX, minorY) * 0.35);
    paper = mix(paper, vec3(0.86, 0.52, 0.42), max(majorX, majorY) * 0.55);

    // Live inked crimson-burgundy seismic waveform traced cleanly behind the stylus!
    if (p.x > startX - 0.1 && p.x < tracedX && traceProg > 0.015) {
      float y0 = seismicWave(p.x);
      float y1 = seismicWave(p.x + 0.03);
      float slope = (y1 - y0) / 0.03;
      float distToWave = abs(p.y - y0) / sqrt(1.0 + slope * slope);
      float inkLine = smoothstep(0.048, 0.016, distToWave);
      paper = mix(paper, vec3(0.76, 0.13, 0.14), inkLine * 0.92);
    }

    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    paper = mix(paper, vec3(0.22, 0.20, 0.18), lbl * lblFade * 0.85);
    paper = mix(paper, vec3(0.14, 0.14, 0.16), doneTxt * doneFade * 0.94);
    paper *= mix(0.86, 1.0, smoothstep(0.0, 0.12, edgeDist));

    outCol = over(outCol, vec4(paper, pillMask));
  }

  // ----- Precision Brass & Steel Seismograph Recording Stylus -----
  float tipY = seismicWave(penX) * step(0.02, u_progress);
  vec2 sp = p - vec2(penX, tipY);
  float dArm = sdSegment(p, vec2(penX, tipY), vec2(penX - 0.35, 0.82)) - 0.04;
  float dNib = sdCircle(sp, 0.14);
  float dCap = sdRoundBox(p - vec2(penX - 0.35, 0.65), vec2(0.18, 0.24), 0.09);

  float armM = aaStep(dArm);
  if (armM > 0.001) outCol = over(outCol, vec4(vec3(0.76, 0.63, 0.32), armM));
  float capM = aaStep(dCap);
  if (capM > 0.001) outCol = over(outCol, vec4(vec3(0.84, 0.70, 0.34), capM));
  float nibM = aaStep(dNib);
  if (nibM > 0.001) outCol = over(outCol, vec4(vec3(0.78, 0.14, 0.14), nibM));

  return outCol;
}
`,
};
