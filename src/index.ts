import {
  createSwipeButton as createCoreSwipeButton,
  registerTactileSwipeElement as registerCoreElement,
  TactileSwipeElement,
} from './component/SwipeButton';
import { registerSkins } from './core/registry';
import type { SwipeButtonInstance, SwipeButtonOptions } from './core/types';
import { resolveSkin, skinList } from './skins';

/**
 * Convenience full-bundle factory that accepts either a skin ID string (e.g. `'espresso'`)
 * or a `SwipeSkin` object. For minimal production bundles (~7 KB gzip), prefer:
 *
 * ```ts
 * import { createSwipeButton } from 'tactile-swipe/core';
 * import { espressoSkin } from 'tactile-swipe/skins/espresso';
 * ```
 */
export function createSwipeButton(
  container: HTMLElement,
  options: SwipeButtonOptions
): SwipeButtonInstance {
  return createCoreSwipeButton(container, {
    ...options,
    skin: resolveSkin(options.skin),
  });
}

/**
 * Registers all 82 built-in skins and defines the `<tactile-swipe>` custom element.
 */
export function registerTactileSwipeElement(tagName = 'tactile-swipe'): void {
  registerSkins(...skinList);
  registerCoreElement(tagName);
}

export { TactileSwipeElement, registerSkins };

export {
  builtInSkins,
  skinList,
  resolveSkin,
  matchSkin,
  boltSkin,
  scratchSkin,
  shutterSkin,
  peelSkin,
  tearSkin,
  breakerSkin,
  faderSkin,
  highlighterSkin,
  waxSkin,
  tapeSkin,
  velcroSkin,
  curtainSkin,
  wiperSkin,
  pulltabSkin,
  zippoSkin,
  stampSkin,
  magnetSkin,
  butterSkin,
  frostSkin,
  ribbonSkin,
  combSkin,
  sawSkin,
  rollerSkin,
  measureSkin,
  chalkSkin,
  tunerSkin,
  floppySkin,
  typewriterSkin,
  abacusSkin,
  blindsSkin,
  eclipseSkin,
  zipTieSkin,
  syringeSkin,
  telegraphSkin,
  dominoSkin,
  espressoSkin,
  champagneSkin,
  teaSkin,
  chocolateSkin,
  chronographSkin,
  microscopeSkin,
  compassSkin,
  caliperSkin,
  prismSkin,
  scrollSkin,
  origamiSkin,
  vinylSkin,
  pinballSkin,
  cardsSkin,
  shojiSkin,
  subwaySkin,
  vaultSkin,
  fuseSkin,
  loomSkin,
  shoePolishSkin,
  pocketWatchSkin,
  ceramicSkin,
  auroraSkin,
  radarSkin,
  seismographSkin,
  hourglassSkin,
  tideSkin,
  bowSkin,
  bowlingSkin,
  skateboardSkin,
  curlingSkin,
  chalkCueSkin,
  throttleSkin,
  nixieSkin,
  morseSkin,
  carabinerSkin,
  liquidGlassSkin,
  iosShimmerSkin,
  linearDarkSkin,
  fintechPaySkin,
  dangerZoneSkin,
  braunRamsSkin,
  op1StudioSkin,
  softClaySkin,
  spotlightBorderSkin,
  editorialInkSkin,
} from './skins';

export type {
  SwipeButtonInstance,
  SwipeButtonOptions,
  SwipeFrameState,
  SwipeSkin,
  SwipeStatus,
  SoundPreset,
  StageMetrics,
  Particle,
  ParticleEmitterAPI,
  LabelStyleConfig,
} from './core/types';
