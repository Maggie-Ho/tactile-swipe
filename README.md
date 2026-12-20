# tactile-swipe

**82 original, shader-driven physical & modern UI swipe buttons** (72 tactile physical metaphors + 10 drop-in Modern UI production skins) with a single shared WebGL2 pool, procedural materials, 2D physics particles, Web Audio foley, async API rollback, and **zero runtime dependencies**.

**[Live Interactive Playground (Try All 82 Skins) →](https://maggie-ho.github.io/tactile-swipe/)** · [MIT License](./LICENSE) · [Contributing](./CONTRIBUTING.md)

Built to solve two real product problems:
1. **Intentional confirmation for irreversible actions** (deployments, deletions, payments, security locks) without annoying double-confirmation modals.
2. **Unforgettable tactile polish** at checkout, unboxing, redemption, onboarding, and media control moments.

---

## Highlights

- **Tree-Shakeable Per-Skin Imports**: Import only the single skin you need (`tactile-swipe/core` + `tactile-swipe/skins/espresso` ≈ **18 KB gzip** total; individual skins are **1.5–3.5 KB gzip**).
- **Single Shared WebGL2 Context Pool**: Renders 82–100+ buttons simultaneously through ONE offscreen WebGL2 context with cached `WebGLProgram`s—completely bypassing the browser 16-WebGL-context limit.
- **Production Async Lifecycle**: `onComplete` accepts a `Promise` — displays an optional `loadingLabel`, locks while pending, and **automatically springs back to 0%** + triggers `onError` if your API fails.
- **Zero External Image Assets**: 100% procedural GLSL materials + real-time HiDPI English/CJK text & relief heightmap baking.
- **Framework Ready**: First-class TypeScript wrappers for **React**, **Vue 3**, **Vanilla JS**, and native **Web Components (`<tactile-swipe>`)**.

---

## Quick Start

```bash
npm install tactile-swipe
```

### React (Tree-Shaken)

```tsx
import { SwipeButton } from 'tactile-swipe/react';
import { boltSkin } from 'tactile-swipe/skins/bolt';

export function DeployProduction() {
  return (
    <SwipeButton
      skin={boltSkin}
      label="Slide to deploy"
      doneLabel="DEPLOYED"
      loadingLabel="DEPLOYING..."
      sound
      onComplete={async () => {
        const res = await fetch('/api/deploy', { method: 'POST' });
        if (!res.ok) throw new Error('Deploy failed'); // auto-springs back!
      }}
      onError={(err) => console.error('Rolled back:', err)}
    />
  );
}
```

### Vue 3 (Tree-Shaken)

```vue
<script setup lang="ts">
import { SwipeButton } from 'tactile-swipe/vue';
import { espressoSkin } from 'tactile-swipe/skins/espresso';

async function submitOrder() {
  await fetch('/api/order', { method: 'POST' });
}
</script>

<template>
  <SwipeButton
    :skin="espressoSkin"
    label="Pull to order espresso"
    done-label="9 BAR · ORDERED"
    :on-complete="submitOrder"
  />
</template>
```

### Vanilla JS (Tree-Shaken)

```ts
import { createSwipeButton } from 'tactile-swipe/core';
import { tearSkin } from 'tactile-swipe/skins/tear';

const btn = createSwipeButton(document.querySelector('#slot')!, {
  skin: tearSkin,
  label: 'Pull to redeem coupon',
  doneLabel: 'REDEEMED',
  onComplete: () => console.log('Unlocked!'),
});
```

### Native Web Component

```html
<script type="module">
  import { registerSkins, registerTactileSwipeElement } from 'tactile-swipe/core';
  import { peelSkin } from 'tactile-swipe/skins/peel';

  registerSkins(peelSkin);
  registerTactileSwipeElement();
</script>

<tactile-swipe
  skin="peel"
  label="Peel to activate"
  done-label="ACTIVATED"
  style="width: 460px; height: 108px;"
></tactile-swipe>
```

---

## 82 Original Skins by Use Case

- **💎 Modern UI Production (10)**: `liquid_glass`, `ios_shimmer`, `linear_dark`, `fintech_pay`, `danger_zone`, `braun_rams`, `op1_studio`, `soft_clay`, `spotlight_border`, `editorial_ink`
- **⭐ Featured Picks (20)**: `liquid_glass`, `linear_dark`, `fintech_pay`, `braun_rams`, `match`, `bolt`, `scratch`, `shutter`, `peel`, `tear`, `espresso`, `champagne`, `chronograph`, `microscope`, `prism`, `scroll`, `vinyl`, `shoji`, `aurora`, `throttle`
- **🛡️ High-Risk & Security (11)**: `bolt`, `breaker`, `vault`, `zip_tie`, `carabiner`, `throttle`, `fuse`, `telegraph`, `subway`, `radar`, `stamp`
- **🎁 Unbox, Promo & Reveal (10)**: `tear`, `scratch`, `ribbon`, `chocolate`, `champagne`, `peel`, `curtain`, `pocket_watch`, `wax`, `origami`
- **☕ Checkout & Lifestyle (12)**: `espresso`, `tea`, `pulltab`, `butter`, `frost`, `wiper`, `blinds`, `tide`, `shoji`, `shoe_polish`, `ceramic`, `loom`
- **🎛️ Media, Audio & Tools (24)**: `fader`, `tape`, `vinyl`, `comb`, `bow`, `tuner`, `shutter`, `floppy`, `typewriter`, `morse`, `microscope`, `compass`, `caliper`, `measure`, `chronograph`, `seismograph`, `highlighter`, `chalk`, `scroll`, `saw`, `roller`, `syringe`, `abacus`, `nixie`
- **🚀 Launch, Science & Play (15)**: `match`, `zippo`, `magnet`, `eclipse`, `prism`, `aurora`, `hourglass`, `domino`, `pinball`, `cards`, `bowling`, `skateboard`, `curling`, `chalk_cue`, `velcro`

---

## Local Development

```bash
npm install
npm run dev        # Open 82-skin Museum & Code Docs Playground
npm run build      # Build Playground static site (dist/)
npm run build:lib  # Build multi-entry tree-shakeable library + .d.ts (dist-lib/)
npm run typecheck  # Strict TypeScript check
```

## Contributing & License

Want to add skin #83? Read [CONTRIBUTING.md](./CONTRIBUTING.md) — every skin is a single self-contained file in `src/skins/`.

MIT © 2026 Maggie-Ho
