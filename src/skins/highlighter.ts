import type { SwipeSkin } from '../core/types';

export const highlighterSkin: SwipeSkin = {
  id: 'highlighter',
  name: 'Neon Highlighter',
  zhName: '荧光马克笔划重点',
  category: 'Highlight',
  tagline: 'Ruled notebook paper, chisel-tip highlighter marker & luminous translucent ink stroke',
  defaultLabel: 'Swipe to highlight',
  defaultDoneLabel: 'HIGHLIGHTED',
  soundPreset: 'highlighter',
  completionThreshold: 0.85,
  resetMaxOnCancel: false,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.35,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.36,
    letterSpacing: 1.8,
    uppercase: true,
    offsetX: -0.02,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.02 + u_hover * 0.08, 0.56);

  float startX = -halfLen + 0.25;
  float endX = halfLen + 0.15;
  float tipX = mix(startX, endX, u_progress);
  float flyOff = smoothstep(0.10, 0.55, u_doneElapsed) * u_done;
  float drawTipX = tipX + flyOff * 1.5;

  if (pillMask > 0.001) {
    float grain = paperGrain(p);
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // Warm cream ruled notebook paper
    vec3 paper = vec3(0.978, 0.968, 0.938) + grain * 0.022;
    paper *= mix(0.92, 1.0, smoothstep(0.0, 0.12, edgeDist));

    // Delicate pale-blue horizontal notebook ruling lines
    float ruleLines = smoothstep(0.028, 0.006, abs(fract((p.y + 0.42) * 1.45) - 0.5));
    paper = mix(paper, vec3(0.72, 0.82, 0.93), ruleLines * 0.52);

    // Classic thin vertical coral notebook margin line on left
    float marginLine = smoothstep(0.024, 0.006, abs(p.x - (-halfLen + 0.65)));
    paper = mix(paper, vec3(0.92, 0.56, 0.56), marginLine * 0.45);

    // ----- Translucent Neon-Yellow Chisel-Tip Marker Ink Stroke -----
    float strokeEnd = mix(startX - 0.15, endX + 0.35, max(u_progress, u_maxProgress));
    float strokeStart = -halfLen + 0.22;
    // Slight organic felt-tip edge wobble & slanted chisel start/end caps
    float wobble = (fbm(vec2(p.x * 3.0, 4.1)) - 0.5) * 0.07;
    float slantX = p.x - p.y * 0.18;
    float inStrokeX = smoothstep(strokeStart - 0.06, strokeStart + 0.04, slantX)
                    * smoothstep(strokeEnd + 0.05, strokeEnd - 0.06, slantX);
    float inStrokeY = smoothstep(0.46, 0.38, abs(p.y + wobble));
    float strokeMask = inStrokeX * inStrokeY * step(0.015, max(u_progress, u_maxProgress));

    // Realistic darker pooled pigment right at start/end of marker stroke!
    float pool = exp(-abs(slantX - strokeStart) * 9.0) * 0.28 + exp(-abs(slantX - strokeEnd) * 9.0) * 0.24;
    vec3 neonYellow = vec3(0.99, 0.96, 0.22);
    // Multiply-style realistic fluorescent highlighter ink blend over paper!
    vec3 highlightedPaper = mix(paper, paper * vec3(1.02, 0.99, 0.36) + neonYellow * 0.26, strokeMask * (0.86 + pool));

    // Dark fountain-pen ink text sits cleanly ON TOP of paper & shines crisply through fluorescent ink!
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);
    float lblFade = 1.0 - smoothstep(0.04, 0.28, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.14, 0.42, u_doneElapsed) * u_done;

    vec3 penInk = vec3(0.16, 0.17, 0.20);
    highlightedPaper = mix(highlightedPaper, penInk, lbl * lblFade * 0.92);
    highlightedPaper = mix(highlightedPaper, vec3(0.11, 0.12, 0.14), doneTxt * doneFade * 0.95);

    outCol = over(outCol, vec4(highlightedPaper, pillMask));
  }

  // ----- 3D Angled Stabilo-Inspired Chisel-Tip Highlighter Marker -----
  float penVis = 1.0 - smoothstep(0.25, 0.78, flyOff);
  if (penVis > 0.001) {
    float angle = 0.28 - clamp(u_velocity, -2.5, 2.5) * 0.035;
    vec2 mp = rot2(-angle) * (p - vec2(drawTipX, 0.16));

    // Chisel felt nib at bottom-right touching the paper line
    float dNib = sdRoundBox(mp - vec2(0.0, -0.22), vec2(0.14, 0.16), 0.04);
    // Matte black plastic grip collar
    float dCollar = sdRoundBox(mp - vec2(-0.18, 0.06), vec2(0.28, 0.24), 0.06);
    // Iconic flat-sided neon-yellow highlighter barrel
    float dBarrel = sdRoundBox(mp - vec2(-0.56, 0.44), vec2(0.46, 0.34), 0.10);

    // Soft cast drop shadow
    vec2 mpSh = rot2(-angle) * (p - vec2(drawTipX + 0.08, 0.04));
    float dSh = min(sdRoundBox(mpSh - vec2(-0.18, 0.06), vec2(0.28, 0.24), 0.06),
                    sdRoundBox(mpSh - vec2(-0.56, 0.44), vec2(0.46, 0.34), 0.10));
    outCol = over(outCol, vec4(0.12, 0.11, 0.09, smoothstep(0.24, -0.04, dSh) * 0.28 * penVis));

    // Felt chisel tip
    float nibMask = aaStep(dNib) * penVis;
    if (nibMask > 0.001) {
      vec3 nibCol = vec3(0.95, 0.94, 0.18) * (0.85 + 0.18 * smoothstep(-0.15, 0.15, mp.x));
      outCol = over(outCol, vec4(nibCol, nibMask));
    }
    // Black plastic collar
    float collarMask = aaStep(dCollar) * penVis;
    if (collarMask > 0.001) {
      float spec = 0.65 + 0.35 * smoothstep(-0.2, 0.2, mp.y) + exp(-pow((mp.x + 0.12) * 9.0, 2.0)) * 0.22;
      outCol = over(outCol, vec4(vec3(0.16, 0.17, 0.19) * spec, collarMask));
    }
    // Matte neon-yellow plastic body with subtle white highlight ridge
    float barrelMask = aaStep(dBarrel) * penVis;
    if (barrelMask > 0.001) {
      float bevel = smoothstep(0.0, 0.09, -dBarrel);
      float ridge = exp(-pow((mp.y - 0.56) * 10.0, 2.0)) * 0.22;
      vec3 bodyCol = vec3(0.98, 0.89, 0.14) * (0.82 + 0.22 * bevel + u_hover * 0.04) + vec3(ridge);
      outCol = over(outCol, vec4(bodyCol, barrelMask));
    }
  }

  return outCol;
}
`,
};
