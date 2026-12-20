import type { SwipeSkin } from '../core/types';

export const matchSkin: SwipeSkin = {
  id: 'match',
  name: 'Strike Matchstick',
  zhName: '划火柴点火',
  category: 'Launch',
  tagline: 'Red-phosphorus striker grit, wood matchstick, ember sparks & live WebGL flame',
  defaultLabel: 'Strike to launch',
  defaultDoneLabel: 'IGNITED',
  soundPreset: 'match',
  completionThreshold: 0.85,
  resetMaxOnCancel: true,
  continuousDoneAnimation: true,
  labelStyle: {
    fontWeight: 600,
    fontSizeScale: 0.34,
    offsetX: 0.04,
  },
  doneStyle: {
    fontWeight: 800,
    fontSizeScale: 0.44,
    letterSpacing: 3.0,
    uppercase: true,
    offsetX: -0.05,
  },
  emitParticles(particles, state, prev, metrics) {
    const r = metrics.pillRadiusPx;
    const startX = metrics.centerX - (metrics.halfLen - 0.16) * r;
    const endX = metrics.centerX + (metrics.halfLen - 0.18) * r;
    const headX = startX + state.progress * (endX - startX);
    const cy = metrics.centerY;

    if (state.dragging) {
      const delta = Math.abs(state.progress - prev.progress);
      if (delta < 0.004) return;
      const count = Math.min(4, Math.max(1, Math.round(delta * 95)));
      for (let i = 0; i < count; i++) {
        const speed = 55 + Math.random() * 125;
        const spreadAngle = Math.PI + (Math.random() - 0.5) * 1.15;
        particles.spawn({
          x: headX + (Math.random() - 0.5) * 6,
          y: cy + (Math.random() - 0.5) * 8,
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed - 24,
          size: 2.2 + Math.random() * 2.4,
          length: 6 + Math.random() * 7,
          angle: 0,
          vAngle: 0,
          color: Math.random() < 0.55 ? '#FF9F2E' : '#FF5A1F',
          alpha: 0.96,
          maxLife: 0.32 + Math.random() * 0.28,
          gravity: 260,
          drag: 2.2,
          shape: 'ember',
        });
      }
    } else if (state.done && Math.random() < 0.24) {
      // Gentle rising fireplace embers while flame is lit
      particles.spawn({
        x: endX + (Math.random() - 0.5) * 10,
        y: cy - r * 0.45,
        vx: (Math.random() - 0.5) * 26,
        vy: -36 - Math.random() * 48,
        size: 1.5 + Math.random() * 1.4,
        length: 3.5,
        angle: 0,
        vAngle: 0,
        color: '#FFB340',
        alpha: 0.85,
        maxLife: 0.55 + Math.random() * 0.4,
        gravity: -28,
        drag: 1.8,
        shape: 'ember',
      });
    }
  },
  onCompleteParticles(particles, metrics) {
    const r = metrics.pillRadiusPx;
    const endX = metrics.centerX + (metrics.halfLen - 0.18) * r;
    const cy = metrics.centerY;
    // Ignition spark burst!
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.35;
      const spd = 65 + Math.random() * 140;
      particles.spawn({
        x: endX + (Math.random() - 0.5) * 8,
        y: cy + (Math.random() - 0.5) * 8,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        size: 2.4 + Math.random() * 2.8,
        length: 8 + Math.random() * 7,
        angle: 0,
        vAngle: 0,
        color: i % 2 === 0 ? '#FFB838' : '#FF5E1E',
        alpha: 1.0,
        maxLife: 0.42 + Math.random() * 0.36,
        gravity: 240,
        drag: 2.1,
        shape: 'ember',
      });
    }
  },
  fragmentShader: /* glsl */ `
vec4 renderSwipe(vec2 p) {
  float halfLen = u_halfLen;
  float dPill = sdPill(p, halfLen, 1.0);
  float pillMask = aaStep(dPill);

  vec4 outCol = pillDropShadow(p, halfLen, 1.0, 1.04 + u_hover * 0.1, 0.72);

  float startX = -halfLen + 0.16;
  float endX = halfLen - 0.18;
  float headX = mix(startX, endX, u_progress);

  // Live flame intensity & flicker after ignition
  float flameBloom = smoothstep(0.0, 0.24, u_doneElapsed) * u_done;
  float flicker = 0.88 + 0.12 * sin(u_time * 13.5) * cos(u_time * 7.8 + 1.1);
  float dragHeat = clamp(abs(u_velocity) * 0.35 + u_progress * 0.35, 0.0, 1.0) * (1.0 - u_done);
  float lightPower = flameBloom * flicker * 1.15 + dragHeat * 0.35;

  if (pillMask > 0.001) {
    // ----- 1. Warm Cedar Matchbox Wood Rim -----
    float dStrip = sdPill(p, halfLen, 0.81);
    float woodRimMask = aaStep(-dStrip);

    float woodGrain = vnoise(vec2(p.x * 2.6, p.y * 26.0)) * 0.65
                    + vnoise(vec2(p.x * 8.0, p.y * 64.0)) * 0.35;
    float edgeDist = clamp(-dPill, 0.0, 1.0);
    vec3 cedar = mix(vec3(0.75, 0.59, 0.41), vec3(0.87, 0.74, 0.56), woodGrain);
    cedar *= (0.86 + 0.16 * p.y) * mix(0.74, 1.0, smoothstep(0.0, 0.14, edgeDist));

    // ----- 2. Red-Phosphorus Diamond Striker Sandpaper -----
    vec2 dp = rot2(0.785398) * p;
    vec2 cell = fract(dp * 5.8) - 0.5;
    float dotGrit = smoothstep(0.30, 0.10, length(cell));
    float fineGrit = (vnoise(p * 115.0) - 0.5) * 0.12;

    vec3 strikerBase = mix(vec3(0.24, 0.11, 0.095), vec3(0.39, 0.17, 0.13), dotGrit);
    strikerBase += fineGrit;

    // Recessed inner bevel shadow from wooden box rim
    float innerAO = smoothstep(0.0, 0.22, -dStrip);
    float topShadow = smoothstep(0.82, 0.48, p.y);
    strikerBase *= mix(0.68, 1.0, innerAO) * mix(0.76, 1.0, topShadow);

    // Scorch friction scratch trail left behind the dragged match head
    float maxHeadX = mix(startX - 0.1, endX, max(u_progress, u_maxProgress));
    float trailMask = smoothstep(maxHeadX + 0.05, maxHeadX - 0.2, p.x)
                    * smoothstep(startX - 0.25, startX + 0.1, p.x)
                    * exp(-pow((p.y + (fbm(p * 5.0) - 0.5) * 0.12) * 4.5, 2.0));
    strikerBase = mix(strikerBase, vec3(0.10, 0.07, 0.06), trailMask * 0.72);

    // Subtle glowing ember streak right behind moving match head
    float hotTail = exp(-length((p - vec2(headX - 0.15, 0.0)) * vec2(1.4, 4.2))) * dragHeat;
    strikerBase += vec3(1.0, 0.45, 0.10) * hotTail * 0.55;

    // ----- 3. Stencil Prompt & Ignited Text -----
    float lbl = sampleLabel(p);
    float doneTxt = sampleDone(p);

    float lblFade = 1.0 - smoothstep(0.0, 0.30, u_doneElapsed) * u_done;
    float doneFade = smoothstep(0.16, 0.50, u_doneElapsed) * u_done;

    // Prompt heats up to amber as the match sweeps across it
    float heatSweep = smoothstep(headX + 0.3, headX - 0.2, p.x);
    vec3 lblCol = mix(vec3(0.95, 0.88, 0.76), vec3(1.0, 0.74, 0.36), heatSweep * 0.85);
    strikerBase = mix(strikerBase, lblCol, lbl * lblFade * 0.90);

    // Glowing firelit "IGNITED" text
    vec3 doneCol = vec3(1.0, 0.88, 0.52) * (0.92 + 0.16 * flicker);
    float doneGlow = sampleDone(p) * doneFade;
    strikerBase = mix(strikerBase, doneCol, doneGlow * 0.96);

    vec3 bodyCol = mix(strikerBase, cedar, woodRimMask);

    // Dynamic warm firelight illuminating wood & striker from the match head!
    float distToFlame = length((p - vec2(headX, 0.20)) * vec2(0.55, 0.95));
    float warmLight = exp(-distToFlame * 1.15) * lightPower;
    bodyCol += vec3(0.95, 0.42, 0.09) * warmLight * 0.55;
    bodyCol += vec3(1.0, 0.82, 0.38) * exp(-distToFlame * 2.8) * lightPower * 0.45;

    outCol = over(outCol, vec4(bodyCol, pillMask));
  }

  // ----- 4. 3D Wooden Matchstick & Crimson Phosphorus Head -----
  float tilt = -0.055 - clamp(u_velocity, -2.5, 2.5) * 0.02 + u_pointerY * 0.04;
  vec2 mp = rot2(-tilt) * (p - vec2(headX, 0.0));

  // Aspen wood shaft extending leftward from the red head
  float dStick = sdRoundBox(mp - vec2(-0.78, 0.0), vec2(0.68, 0.135), 0.032);
  // Pear/oval bulbous phosphorus match head centered around (0.0, 0.0)
  vec2 hp = vec2(mp.x * 0.82, mp.y / (1.0 + clamp(mp.x * 0.45, -0.18, 0.22)));
  float dHead = sdCircle(hp, 0.255);
  float dMatch = smin(dStick, dHead, 0.05);

  // Soft cast drop shadow from the matchstick onto the striker
  vec2 mpSh = rot2(-tilt) * (p - vec2(headX + 0.05, -0.12));
  float dMatchSh = min(
    sdRoundBox(mpSh - vec2(-0.78, 0.0), vec2(0.68, 0.135), 0.032),
    sdCircle(vec2(mpSh.x * 0.82, mpSh.y), 0.26)
  );
  float matchShA = smoothstep(0.18, -0.04, dMatchSh) * 0.45;
  outCol = over(outCol, vec4(0.06, 0.03, 0.02, matchShA));

  // Render wooden shaft
  float stickMask = aaStep(dStick) * (1.0 - aaStep(dHead));
  if (stickMask > 0.001) {
    float wg = vnoise(vec2(mp.x * 6.0, mp.y * 42.0));
    float bevel = smoothstep(-0.13, 0.12, mp.y);
    vec3 wood = mix(vec3(0.74, 0.59, 0.40), vec3(0.95, 0.85, 0.68), bevel * 0.72 + wg * 0.28);
    // Warm fire reflection on wood near the head
    float headNear = smoothstep(-0.65, -0.05, mp.x);
    wood += vec3(0.55, 0.22, 0.04) * headNear * lightPower * 0.5;
    // Slight char ring right behind lit head
    float charRing = smoothstep(-0.26, -0.10, mp.x) * flameBloom;
    wood = mix(wood, vec3(0.14, 0.10, 0.08), charRing * 0.75);
    outCol = over(outCol, vec4(wood, stickMask));
  }

  // Render glossy crimson phosphorus head
  float headMask = aaStep(dHead);
  if (headMask > 0.001) {
    float rNorm = clamp(length(hp) / 0.255, 0.0, 1.0);
    float bump = (vnoise(mp * 42.0) - 0.5) * 0.14;
    vec3 N = normalize(vec3(hp.x * 3.0 + bump, hp.y * 3.0 + bump, sqrt(max(0.05, 1.0 - rNorm * rNorm))));
    vec3 L = normalize(vec3(-0.35, 0.65, 0.75));
    float diff = max(dot(N, L), 0.0);
    float spec = pow(max(dot(N, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 22.0);

    vec3 tipUnlit = vec3(0.68, 0.11, 0.10) * (0.45 + 0.65 * diff) + vec3(0.45, 0.22, 0.20) * spec;
    // Once lit, the tip chars dark with glowing orange-red incandescent ember rim
    vec3 tipLit = mix(vec3(0.14, 0.08, 0.07), vec3(1.0, 0.42, 0.08), smoothstep(-0.12, 0.22, mp.y) * flicker);
    vec3 headCol = mix(tipUnlit, tipLit, flameBloom * 0.85);
    outCol = over(outCol, vec4(headCol, headMask));
  }

  // ----- 5. Living Procedural WebGL Teardrop Flame (When Ignited) -----
  if (flameBloom > 0.001) {
    // Flame base sits cleanly atop the match head with generous headroom inside canvas
    vec2 fp = p - vec2(headX + 0.02, 0.08);
    float sway = sin(u_time * 5.2 + fp.y * 2.4) * 0.06 * max(0.0, fp.y);
    float turb = (fbm(vec2(fp.x * 3.6, fp.y * 2.8 - u_time * 6.5)) - 0.5) * 0.20 * max(0.0, fp.y);
    fp.x -= sway + turb;

    // Taper flame width into a graceful teardrop tip well below canvas top border
    float h = clamp(fp.y / (1.08 * flameBloom + 0.01), -0.25, 1.2);
    float width = 0.36 * sin(clamp(h, 0.0, 1.0) * PI) * (1.0 - h * 0.42) + 0.035;
    float dFlame = length(vec2(fp.x / max(0.04, width), (fp.y - 0.42 * flameBloom) / (0.54 * flameBloom + 0.01))) - 1.0;

    // Soft additive-feel outer fire aura (attenuated gently near upper canvas edge)
    float topFade = smoothstep(1.60, 1.15, p.y);
    float aura = exp(-length((p - vec2(headX, 0.36)) * vec2(1.15, 0.95)) * 2.1) * flameBloom * flicker * topFade;
    outCol = over(outCol, vec4(vec3(1.0, 0.42, 0.06), aura * 0.40));

    float outerMask = smoothstep(0.18, -0.22, dFlame) * flameBloom;
    if (outerMask > 0.001) {
      float innerCore = smoothstep(-0.18, -0.68, dFlame);
      float blueBase = exp(-length((fp - vec2(0.0, 0.04)) * vec2(3.6, 5.0))) * 0.7;

      vec3 colOuter = vec3(0.98, 0.34, 0.04);
      vec3 colMid   = vec3(1.00, 0.72, 0.14);
      vec3 colCore  = vec3(1.00, 0.97, 0.82);

      vec3 fCol = mix(colOuter, colMid, smoothstep(0.0, 0.55, innerCore));
      fCol = mix(fCol, colCore, smoothstep(0.45, 0.95, innerCore));
      fCol = mix(fCol, vec3(0.28, 0.58, 1.0), blueBase * (1.0 - innerCore * 0.6));

      outCol = over(outCol, vec4(fCol, outerMask * 0.94));
    }
  }

  return outCol;
}
`,
};
