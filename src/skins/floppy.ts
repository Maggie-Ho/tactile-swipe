import type { SwipeSkin } from '../core/types';

export const floppySkin: SwipeSkin = {
  id: 'floppy',
  name: 'Floppy Disk Shutter',
  zhName: '3.5寸软盘金属滑盖',
  category: 'Save',
  tagline: 'Cobalt 3.5-inch floppy shell, spring-loaded brushed steel shutter & spinning Mylar disk',
  defaultLabel: 'Slide shutter to save',
  defaultDoneLabel: 'SAVED · 1.44MB',
  soundPreset: 'floppy',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 700,
    fontSizeScale: 0.31,
    letterSpacing: 0.8,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.35,
    letterSpacing: 2.0,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.66);

  float startX = -halfLen + 0.35;
  float endX = halfLen - 0.12;
  float shutterX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    float mattePlastic = (vnoise(p * 110.0) - 0.5) * 0.025;

    // Iconic 1990s cobalt-blue 3.5" floppy diskette molded ABS shell
    vec3 floppyBlue = vec3(0.14, 0.30, 0.62) * (0.90 + 0.14 * p.y) + mattePlastic;
    floppyBlue *= mix(0.70, 1.0, smoothstep(0.0, 0.13, edgeDist));

    // Classic horizontal grip ribs on the far right shell shoulder
    if (p.x > halfLen - 0.15) {
      float ribs = smoothstep(0.35, 0.65, sin(p.y * 28.0));
      floppyBlue *= (0.86 + 0.18 * ribs);
    }

    // Recessed shutter travel bay exposing the dark glossy magnetic Mylar disk platter!
    float dBay = sdRoundBox(p, vec2(halfLen - 0.18, 0.78), 0.16);
    float bayMask = aaStep(dBay);
    if (bayMask > 0.001) {
      // Deep dark glossy magnetic Mylar film with concentric iridescent read-head tracks!
      float rad = length(p - vec2(0.0, -2.4));
      float trackSheen = 0.5 + 0.5 * sin(rad * 42.0 - u_progress * 10.0);
      vec3 mylar = vec3(0.09, 0.085, 0.095) + vec3(0.07, 0.09, 0.12) * trackSheen;
      mylar *= mix(0.68, 1.0, smoothstep(0.0, 0.16, -dBay));

      // Crisp retro monospace cyan-white "SAVED · 1.44MB" inside the exposed magnetic window!
      float doneTxt = sampleDone(p);
      float doneVis = smoothstep(0.15, 0.65, u_progress);
      mylar = mix(mylar, vec3(0.45, 0.95, 0.85), doneTxt * doneVis * 0.95);

      floppyBlue = mix(floppyBlue, mylar, bayMask);
    }

    // Prompt text on the shell/shutter area
    float lbl = sampleLabel(p);
    float lblFade = 1.0 - smoothstep(0.0, 0.25, u_progress);
    floppyBlue = mix(floppyBlue, vec3(0.94, 0.96, 0.99), lbl * lblFade * 0.88);

    outCol = over(outCol, vec4(floppyBlue, pillMask));
  }

  // ----- Spring-Loaded Brushed Stainless-Steel Floppy Metal Shutter -----
  vec2 sp = p - vec2(shutterX, 0.0);
  float dShutter = sdRoundBox(sp, vec2(0.64, 0.78), 0.12);
  // Iconic vertical rectangular read/write cutout slot inside the steel shutter!
  float dCutout = sdRoundBox(sp - vec2(-0.18, 0.0), vec2(0.16, 0.52), 0.04);
  float dMetal = max(dShutter, -dCutout);

  float dSh = sdRoundBox(sp - vec2(0.05, -0.09), vec2(0.64, 0.78), 0.12);
  outCol = over(outCol, vec4(0.02, 0.05, 0.12, smoothstep(0.18, -0.03, dSh) * 0.44));

  float metalMask = aaStep(dMetal);
  if (metalMask > 0.001) {
    float brush = brushedMetal(sp * 2.4, 1.57);
    float bevel = smoothstep(0.0, 0.08, -dMetal);
    float light = 0.72 + 0.28 * smoothstep(-0.7, 0.7, sp.y) + (brush - 0.5) * 0.12 + u_hover * 0.06;
    vec3 steel = vec3(0.81, 0.84, 0.87) * light * mix(0.66, 1.0, bevel);
    // Embossed tiny arrow stamp on the steel shutter
    float arrow = aaStep(sdSegment(sp, vec2(0.12, 0.0), vec2(0.36, 0.0)) - 0.03);
    steel = mix(steel, steel * 0.55, arrow * 0.6);
    outCol = over(outCol, vec4(steel, metalMask));
  }

  return outCol;
}
`,
};
