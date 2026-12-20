import type { SwipeSkin } from '../core/types';

export const throttleSkin: SwipeSkin = {
  id: 'throttle',
  name: 'Jet Afterburner',
  zhName: '战斗机加力推力杆',
  category: 'Thrust',
  tagline: 'Fighter cockpit titanium quadrant igniting a glowing Mach shock-diamond jet plume',
  defaultLabel: 'Push to afterburner',
  defaultDoneLabel: 'MACH 2.0 · MAX AB',
  soundPreset: 'throttle',
  completionThreshold: 0.87,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.30,
    letterSpacing: 1.2,
    uppercase: true,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.35,
    letterSpacing: 2.2,
    uppercase: true,
    offsetX: -0.06,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.74);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.18;
  float leverX = mix(startX, endX, u_progress);
  float ab = smoothstep(0.60, 0.98, u_progress);
  float flicker = 0.90 + 0.10 * sin(u_time * 38.0);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float brush = brushedMetal(p * 1.5, 0.0);

    // Matte military fighter-jet titanium cockpit panel
    vec3 cockpit = vec3(0.145, 0.16, 0.185) * (0.90 + 0.14 * p.y + (brush - 0.5) * 0.09);
    cockpit *= mix(0.66, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // Recessed twin throttle rails + luminous afterburner thrust exhaust plume trailing left!
    float dBay = sdPill(p, halfLen - 0.10, 0.72);
    float bayMask = aaStep(dBay);
    if (bayMask > 0.001) {
      vec3 bay = vec3(0.06, 0.07, 0.09);

      // Mach shock-diamond violet-blue & incandescent orange afterburner flame plume!
      if (p.x < leverX && u_progress > 0.04) {
        float dx = leverX - p.x;
        float width = 0.44 * exp(-dx * 0.25) + 0.08;
        float core = exp(-pow(p.y / max(0.05, width), 2.0));
        // Mach shock diamond standing pressure waves!
        float diamonds = pow(max(0.0, sin(dx * 5.2 - u_time * 22.0)), 4.0) * exp(-abs(p.y) * 5.5);
        vec3 outerPlume = mix(vec3(0.95, 0.40, 0.08), vec3(0.28, 0.52, 1.0), ab);
        vec3 innerCore  = vec3(0.92, 0.96, 1.0);
        bay += outerPlume * core * (0.45 + 0.55 * u_progress) * flicker;
        bay += innerCore * diamonds * (0.45 + 0.75 * ab) * flicker;
      }

      // Cockpit detent notch ticks (IDLE | MIL | MAX AB)
      float u = clamp((p.x - startX) / max(0.01, endX - startX), 0.0, 1.0);
      if (p.x > startX && p.x < endX) {
        float tick = smoothstep(0.09, 0.03, abs(fract(u * 12.0) - 0.5));
        float tickY = smoothstep(0.56, 0.68, abs(p.y));
        vec3 tickCol = mix(vec3(0.70, 0.74, 0.78), vec3(1.0, 0.45, 0.14), step(0.68, u));
        bay = mix(bay, tickCol, tick * tickY * 0.85);
      }

      float lbl = sampleLabel(p);
      float doneTxt = sampleDone(p);
      float lblFade = 1.0 - smoothstep(0.0, 0.20, u_doneElapsed) * u_done;
      float doneFade = smoothstep(0.06, 0.30, u_doneElapsed) * u_done;

      bay = mix(bay, vec3(0.86, 0.90, 0.95), lbl * lblFade * 0.90);
      bay = mix(bay, vec3(0.88, 0.96, 1.0), doneTxt * doneFade * 0.98);

      cockpit = mix(cockpit, bay, bayMask);
    }

    outCol = over(outCol, vec4(cockpit, pillMask));
  }

  // ----- Twin Ribbed Fighter-Jet Split Throttle Grip Levers -----
  vec2 lp = p - vec2(leverX, 0.0);
  float dGripTop = sdRoundBox(lp - vec2(0.0, 0.34), vec2(0.28, 0.28), 0.09);
  float dGripBot = sdRoundBox(lp - vec2(0.0, -0.34), vec2(0.28, 0.28), 0.09);
  float dBridge  = sdRoundBox(lp, vec2(0.18, 0.36), 0.05);
  float dAll = min(dBridge, min(dGripTop, dGripBot));

  float dSh = sdRoundBox(lp - vec2(0.06, -0.09), vec2(0.28, 0.64), 0.10);
  outCol = over(outCol, vec4(0.01, 0.02, 0.04, smoothstep(0.18, -0.03, dSh) * 0.54));

  float gMask = aaStep(dAll);
  if (gMask > 0.001) {
    float ribs = 0.82 + 0.18 * sin(lp.y * 36.0);
    float light = 0.70 + 0.30 * smoothstep(-0.6, 0.6, lp.y) + u_hover * 0.06;
    vec3 grip = vec3(0.26, 0.29, 0.33) * light * ribs;
    // Glowing fighter red/amber afterburner thumb switch dot
    float abDot = aaStep(sdCircle(lp - vec2(0.08, 0.34), 0.09));
    grip = mix(grip, mix(vec3(0.85, 0.20, 0.16), vec3(0.35, 0.82, 1.0), u_done), abDot);
    outCol = over(outCol, vec4(grip, gMask));
  }

  return outCol;
}
`,
};
