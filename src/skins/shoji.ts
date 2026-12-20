import type { SwipeSkin } from '../core/types';

export const shojiSkin: SwipeSkin = {
  id: 'shoji',
  name: 'Cedar Shoji Screen',
  zhName: '日式障子纸推拉门',
  category: 'Enter',
  tagline: 'Hinoki cedar kumiko lattice & glowing washi door sliding open to a moonlit garden',
  defaultLabel: 'Slide shoji open',
  defaultDoneLabel: 'WELCOME · 禅',
  soundPreset: 'shoji',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  labelStyle: {
    fontWeight: 650,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 700,
    fontSizeScale: 0.38,
    letterSpacing: 2.8,
    uppercase: true,
    offsetX: -0.04,
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);
  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.03 + u_hover * 0.08, 0.62);

  // Shoji sliding door edge glides smoothly from left across to far right!
  float doorX = mix(-halfLen - 0.10, halfLen + 0.42, u_progress);

  if (pillMask > 0.001) {
    float edgeDist = clamp(-dPill, 0.0, 1.0);

    // ----- 1. Serene Moonlit Japanese Night Garden Beyond the Open Shoji (Left of doorX) -----
    vec3 nightGarden = mix(vec3(0.05, 0.09, 0.14), vec3(0.11, 0.19, 0.28), 0.5 + 0.5 * p.y);
    // Luminous soft full moon glowing in the left sky
    float moonD = length(p - vec2(-halfLen + 0.55, 0.25));
    nightGarden += vec3(0.95, 0.92, 0.78) * (aaStep(moonD - 0.34) * 0.9 + exp(-moonD * 2.2) * 0.32);
    // Subtle dark swaying bamboo stalks silhouetted against moonlit sky
    float stalk1 = smoothstep(0.06, 0.02, abs(p.x + 1.15 + p.y * 0.12));
    float stalk2 = smoothstep(0.05, 0.02, abs(p.x - 0.95 - p.y * 0.08));
    nightGarden = mix(nightGarden, vec3(0.03, 0.07, 0.08), max(stalk1, stalk2) * 0.72);

    float doneTxt = sampleDone(p);
    nightGarden = mix(nightGarden, vec3(0.98, 0.94, 0.80), doneTxt * smoothstep(0.18, 0.65, u_progress) * 0.96);

    // ----- 2. Translucent Warm Washi Paper + Hinoki Cedar Kumiko Lattice Door (Right of doorX) -----
    float dx = p.x - doorX;
    float grain = paperGrain(vec2(dx, p.y));
    vec3 washi = vec3(0.955, 0.928, 0.858) + grain * 0.035;
    // Warm golden paper lantern backlit glow radiating subtly through the washi paper!
    washi += vec3(0.10, 0.06, 0.01) * (1.0 - abs(p.y) * 0.5);

    // Crisp Hinoki cedar kumiko wood lattice grid translating smoothly WITH the door!
    float vBar = smoothstep(0.065, 0.035, abs(fract(dx * 0.85) - 0.5));
    float hBar = smoothstep(0.065, 0.035, abs(fract((p.y + 0.5) * 1.0) - 0.5));
    float leadingFrame = smoothstep(0.24, 0.18, dx) * step(0.0, dx);
    float woodMask = max(max(vBar, hBar), leadingFrame);
    vec3 cedar = vec3(0.68, 0.50, 0.31) * (0.88 + 0.14 * vnoise(vec2(dx * 12.0, p.y * 12.0)));
    vec3 shojiDoor = mix(washi, cedar, woodMask * 0.95);

    // Recessed traditional oval bronze finger-pull handle (hikite) on the leading wood stile!
    float hikite = aaStep(sdRoundBox(vec2(dx - 0.12, p.y), vec2(0.07, 0.24), 0.06));
    shojiDoor = mix(shojiDoor, vec3(0.20, 0.16, 0.12), hikite * 0.92);

    float lbl = sampleLabel(p);
    shojiDoor = mix(shojiDoor, vec3(0.24, 0.18, 0.12), lbl * (1.0 - smoothstep(0.35, 0.75, u_progress)) * 0.88);

    float doorMask = aaStep(-dx);
    // Cast soft edge shadow of shoji door frame onto night garden
    float frameSh = smoothstep(-0.32, 0.0, dx) * (1.0 - doorMask);
    nightGarden *= (1.0 - frameSh * 0.45);

    vec3 surface = mix(nightGarden, shojiDoor, doorMask);
    // Subtle dark wood perimeter door track framing top & bottom
    float trackRail = smoothstep(0.12, 0.02, edgeDist);
    surface = mix(surface, vec3(0.28, 0.19, 0.12), trackRail * 0.78);

    outCol = over(outCol, vec4(surface, pillMask));
  }

  return outCol;
}
`,
};
