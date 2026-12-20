import type { SwipeSkin } from '../core/types';

export const blindsSkin: SwipeSkin = {
  id: 'blinds',
  name: 'Venetian Blinds',
  zhName: '百叶窗拉绳采光',
  category: 'Morning',
  tagline: 'Horizontal matte window slats tilting open to flood the room with warm morning sunbeams',
  defaultLabel: 'Open the blinds',
  defaultDoneLabel: 'GOOD MORNING',
  soundPreset: 'blinds',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.37,
    letterSpacing: 2.2,
    uppercase: true,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.58);

  float startX = -halfLen + 0.14;
  float endX = halfLen - 0.14;
  float pullX = mix(startX, endX, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- Warm Sunlit Morning Sky Behind the Blinds -----
    vec3 sky = mix(vec3(0.98, 0.78, 0.44), vec3(0.55, 0.82, 0.98), smoothstep(-0.8, 0.9, p.y));
    // Diagonal golden morning sunbeam shafts streaming through!
    float rays = 0.5 + 0.5 * sin((p.x * 1.4 - p.y * 2.2) * 3.0);
    sky += vec3(0.28, 0.22, 0.10) * rays * u_progress;

    float doneTxt = sampleDone(p);
    sky = mix(sky, vec3(0.18, 0.25, 0.36), doneTxt * smoothstep(0.35, 0.88, u_progress) * 0.92);

    // ----- Rotating Horizontal Matte-White Venetian Blind Slats -----
    // As u_progress goes 0 -> 1, each horizontal slat tilts edge-on (slat thickness shrinks from 0.94 to 0.16!)
    float numSlats = 5.5;
    float slatCoord = (p.y + 1.0) * 0.5 * numSlats;
    float cellY = fract(slatCoord) - 0.5;
    float openAngle = smoothstep(0.0, 0.96, u_progress);
    float slatHalfH = mix(0.46, 0.075, openAngle);

    float slatMask = aaStep(abs(cellY) - slatHalfH);
    // Warm sunlit top edge vs cool shaded underside of each slat
    float slatGrad = smoothstep(-slatHalfH, slatHalfH, cellY);
    vec3 slatShadow = mix(vec3(0.42, 0.46, 0.52), vec3(0.76, 0.79, 0.82), openAngle);
    vec3 slatLit    = mix(vec3(0.84, 0.85, 0.87), vec3(1.0, 0.97, 0.90), openAngle);
    vec3 slatCol = mix(slatShadow, slatLit, slatGrad);

    // Subtle vertical woven lift-cord ladder string
    float ladder = smoothstep(0.035, 0.01, abs(abs(p.x) - halfLen * 0.55));
    slatCol = mix(slatCol, vec3(0.68, 0.65, 0.60), ladder * 0.55);

    // Prompt text softly visible on closed blinds
    float lbl = sampleLabel(p);
    slatCol = mix(slatCol, vec3(0.20, 0.24, 0.30), lbl * (1.0 - smoothstep(0.15, 0.65, u_progress)) * 0.86);

    vec3 surface = mix(sky, slatCol, slatMask);
    surface *= mix(0.82, 1.0, smoothstep(0.0, 0.12, edgeDist));
    outCol = over(outCol, vec4(surface, pillMask));
  }

  // ----- Turned Natural-Beechwood Blind Cord Tassel Handle -----
  vec2 tp = p - vec2(pullX, 0.0);
  float dCord = sdSegment(tp, vec2(0.0, 0.0), vec2(0.0, 0.85)) - 0.03;
  float dBell = sdRoundBox(tp, vec2(0.22, 0.36), 0.18);
  float dSh = sdRoundBox(tp - vec2(0.05, -0.09), vec2(0.22, 0.36), 0.18);
  outCol = over(outCol, vec4(0.08, 0.08, 0.10, smoothstep(0.18, -0.03, dSh) * 0.38));

  float cordM = aaStep(dCord);
  if (cordM > 0.001) outCol = over(outCol, vec4(vec3(0.92, 0.89, 0.82), cordM));

  float bellM = aaStep(dBell);
  if (bellM > 0.001) {
    float light = 0.72 + 0.30 * smoothstep(-0.22, 0.22, -tp.x + tp.y * 0.3);
    vec3 beech = vec3(0.84, 0.67, 0.44) * light * mix(0.68, 1.0, smoothstep(0.0, 0.08, -dBell));
    outCol = over(outCol, vec4(beech, bellM));
  }

  return outCol;
}
`,
};
