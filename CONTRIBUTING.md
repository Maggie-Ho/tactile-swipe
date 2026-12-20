# Contributing a New Tactile Swipe Skin

Adding skin #73+ takes **1 file** and does not require modifying the WebGL2 renderer or pointer physics engine.

## 1. Create `src/skins/<id>.ts`

Export a `SwipeSkin` object implementing `fragmentShader` (`vec4 renderSwipe(vec2 p)`):

- **Coordinate space**: Pill center is `(0, 0)`, pill radius is `R = 1.0`, straight half-length is `u_halfLen`.
- **Uniforms available**: `u_progress` (`0..1`), `u_maxProgress` (`0..1`), `u_velocity`, `u_inertia`, `u_done` (`0|1`), `u_doneElapsed`, `u_time`, `u_hover`, `u_press`, `u_pointerY`.
- **Built-in helpers** (`src/core/gl/chunks.ts`): `sdPill`, `sdRoundBox`, `sdCircle`, `sdSegment`, `smin`, `aaStep`, `over`, `pillDropShadow`, `sampleLabel`, `sampleDone`, `sampleEmblem`, `sampleEmblemGrad`, `fabricWeave`, `paperGrain`, `brushedMetal`, `fbm`, `vnoise`.
- **Zero external assets**: Every texture, material, reflection, and particle must be procedural or baked dynamically via `renderEmblemHeightmap`.
- **Originality rule**: Submit only original real-world physical metaphors.

## 2. Optional Sound & Particles

- Add a `SoundPreset` entry in `src/core/types.ts` and synthesize its Web Audio drag + completion foley in `src/core/sound.ts`.
- Emit 2D Canvas particles (`ember`, `flake`, `shred`, `bubble`, `chad`, `droplet`, `glint`, `spark`) via `emitParticles` / `onCompleteParticles`.

## 3. Register & Verify

1. Export the skin in `src/skins/index.ts` and `src/index.ts`.
2. Add EN/ZH presets and a use-case mapping in `src/playground/main.ts`.
3. Run:
   ```bash
   npm run typecheck && npm run build && npm run build:lib
   ```
4. Visually verify rest (`0%`), mid-drag (`~55%`), and completed (`100%`) states in the Playground (`npm run dev`) with both English and CJK labels.
