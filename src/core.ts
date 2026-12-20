/**
 * Ultra-light tree-shakeable entry (`tactile-swipe/core`).
 * Does NOT import any built-in skins — combine with a single skin import like:
 *
 * ```ts
 * import { createSwipeButton } from 'tactile-swipe/core';
 * import { boltSkin } from 'tactile-swipe/skins/bolt';
 * ```
 */
export {
  createSwipeButton,
  registerTactileSwipeElement,
  TactileSwipeElement,
} from './component/SwipeButton';

export { registerSkins, resolveRegisteredSkin } from './core/registry';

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
