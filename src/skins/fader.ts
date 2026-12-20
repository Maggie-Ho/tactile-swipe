import type { SwipeSkin } from '../core/types';

export const faderSkin: SwipeSkin = {
  id: 'fader',
  name: 'Studio Console Fader',
  zhName: '录音室调音台推子',
  category: 'Audio',
  tagline: 'Brushed studio aluminum channel strip, live segmented LED VU meter & concave fader cap',
  defaultLabel: 'Push to 0 dB',
  defaultDoneLabel: '0 dB · LIVE',
  soundPreset: 'fader',
  completionThreshold: 0.86,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.30,
    letterSpacing: 1.4,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.35,
    letterSpacing: 2.2,
    uppercase: true,
    offsetX: -0.05,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.66);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.16;
  float faderX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float brush = brushedMetal(p * 1.4, 0.0);

    // Matte slate studio console anodized faceplate
    vec3 slate = vec3(0.22, 0.235, 0.255) * (0.90 + 0.13 * p.y + (brush - 0.5) * 0.08);
    slate *= mix(0.68, 1.0, smoothstep(0.0, 0.13, edgeDist));
    // Crisp top silver bevel hairline
    slate += vec3(0.22) * smoothstep(0.11, 0.015, edgeDist) * smoothstep(-0.2, 0.8, p.y) * 0.5;

    // Laser-etched dB calibration tick marks along top & bottom edges
    float trackNorm = clamp((p.x - startX) / max(0.01, endX - startX), 0.0, 1.0);
    if (p.x > startX - 0.1 && p.x < endX + 0.1) {
      float tickFreq = 20.0;
      float tCell = abs(fract(trackNorm * tickFreq) - 0.5);
      float isMajor = step(0.92, cos(trackNorm * tickFreq * PI * 0.5) * cos(trackNorm * tickFreq * PI * 0.5));
      float tickH = mix(0.06, 0.11, isMajor);
      float tickMask = smoothstep(0.11, 0.04, tCell) * smoothstep(tickH, tickH - 0.02, abs(abs(p.y) - 0.78));
      slate = mix(slate, vec3(0.66, 0.69, 0.73), tickMask * 0.72);
    }

    // Center recessed fader dust-guard slot
    float dSlot = sdRoundBox(p, vec2(halfLen - 0.10, 0.11), 0.05);
    float slotMask = aaStep(dSlot);
    slate = mix(slate, vec3(0.055, 0.06, 0.07), slotMask * 0.94);

    // Live segmented LED VU meter bar running cleanly beneath the fader slot (y ≈ -0.45)
    float segCount = 24.0;
    if (p.x > startX && p.x < endX && abs(p.y + 0.48) < 0.09) {
      float segF = trackNorm * segCount;
      float segIdx = floor(segF);
      float segFrac = fract(segF);
      float segPad = step(0.16, segFrac) * step(segFrac, 0.84);
      float segMask = segPad * smoothstep(0.085, 0.055, abs(p.y + 0.48));
      float lit = step(segIdx / segCount, max(0.02, u_progress));

      // Classic broadcast VU color scale: emerald green -> warm amber -> peak coral red
      vec3 ledOff = vec3(0.11, 0.12, 0.135);
      vec3 ledOn = segIdx < 15.0
        ? vec3(0.16, 0.92, 0.48)
        : (segIdx < 20.5 ? vec3(0.98, 0.76, 0.14) : vec3(0.98, 0.24, 0.22));
      // Subtle live peak flutter when done
      float pulse = 1.0 + u_done * 0.12 * sin(u_time * 9.0 + segIdx * 0.6);
      vec3 ledCol = mix(ledOff, ledOn * pulse, lit);
      slate = mix(slate, ledCol, segMask);
    }

    // Readout text positioned slightly above center slot (y ≈ +0.18)
    float lbl = sampleLabel(p - vec2(0.0, 0.10));
    float doneTxt = sampleDone(p - vec2(0.0, 0.10));
    float lblFade = 1.0 - smoothstep(0.0, 0.22, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.08, 0.34, u_doneElapsed) * u_done;

    slate = mix(slate, vec3(0.84, 0.86, 0.89), lbl * lblFade * 0.85);
    slate = mix(slate, vec3(0.32, 0.96, 0.60), doneTxt * doneFade * 0.95);

    outCol = over(outCol, vec4(slate, pillMask));
  }

  // ----- Sculpted 3D Concave Brushed-Aluminum Console Fader Cap -----
  vec2 fp = p - vec2(faderX, 0.0);
  float dCap = sdRoundBox(fp, vec2(0.42, 0.72), 0.10);

  // Grounded drop shadow
  float dCapSh = sdRoundBox(fp - vec2(0.07, -0.11), vec2(0.42, 0.72), 0.10);
  outCol = over(outCol, vec4(0.02, 0.025, 0.035, smoothstep(0.22, -0.04, dCapSh) * 0.54));

  float capMask = aaStep(dCap);
  if (capMask > 0.001) {
    float bevel = smoothstep(0.0, 0.09, -dCap);
    // Signature sculpted concave finger saddle (bright outer left/right wings, shaded center valley!)
    float saddle = cos(clamp(fp.x / 0.42, -1.0, 1.0) * PI);
    float wingLight = 0.72 - 0.24 * saddle + 0.16 * smoothstep(-0.6, 0.6, fp.y) + u_hover * 0.05;
    float brushC = brushedMetal(fp * 2.6, 1.57);

    vec3 capCol = vec3(0.80, 0.82, 0.85) * (wingLight + (brushC - 0.5) * 0.08) * mix(0.62, 1.0, bevel);
    // Crisp high-contrast black/white console center hairline indicator
    float hairline = aaStep(sdRoundBox(fp, vec2(0.032, 0.62), 0.015));
    vec3 lineCol = mix(vec3(0.12, 0.13, 0.15), vec3(0.18, 0.96, 0.54), u_done * 0.9);
    capCol = mix(capCol, lineCol, hairline * 0.92);

    outCol = over(outCol, vec4(capCol, capMask));
  }

  return outCol;
}
`,
};
