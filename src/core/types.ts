export type SwipeStatus = 'idle' | 'dragging' | 'settling' | 'pending' | 'done';

export type SoundPreset =
  | 'tear'
  | 'match'
  | 'bolt'
  | 'scratch'
  | 'shutter'
  | 'peel'
  | 'breaker'
  | 'fader'
  | 'highlighter'
  | 'wax'
  | 'tape'
  | 'velcro'
  | 'curtain'
  | 'wiper'
  | 'pulltab'
  | 'zippo'
  | 'stamp'
  | 'magnet'
  | 'butter'
  | 'frost'
  | 'ribbon'
  | 'comb'
  | 'saw'
  | 'roller'
  | 'measure'
  | 'chalk'
  | 'tuner'
  | 'floppy'
  | 'typewriter'
  | 'abacus'
  | 'blinds'
  | 'eclipse'
  | 'zip_tie'
  | 'syringe'
  | 'telegraph'
  | 'domino'
  | 'espresso'
  | 'champagne'
  | 'tea'
  | 'chocolate'
  | 'chronograph'
  | 'microscope'
  | 'compass'
  | 'caliper'
  | 'prism'
  | 'scroll'
  | 'origami'
  | 'vinyl'
  | 'pinball'
  | 'cards'
  | 'shoji'
  | 'subway'
  | 'vault'
  | 'fuse'
  | 'loom'
  | 'shoe_polish'
  | 'pocket_watch'
  | 'ceramic'
  | 'aurora'
  | 'radar'
  | 'seismograph'
  | 'hourglass'
  | 'tide'
  | 'bow'
  | 'bowling'
  | 'skateboard'
  | 'curling'
  | 'chalk_cue'
  | 'throttle'
  | 'nixie'
  | 'morse'
  | 'carabiner'
  | 'ui_glass'
  | 'ui_soft'
  | 'ui_crisp'
  | 'ui_danger'
  | 'none';

export interface StageMetrics {
  /** Canvas CSS width */
  width: number;
  /** Canvas CSS height */
  height: number;
  /** Pill half-height (radius) in CSS pixels */
  pillRadiusPx: number;
  /** Pill straight half-length (center to cap center) in CSS pixels */
  pillHalfLenPx: number;
  /** Pill straight half-length normalized by pill radius (R = 1.0) */
  halfLen: number;
  /** Pill center X in CSS pixels */
  centerX: number;
  /** Pill center Y in CSS pixels */
  centerY: number;
}

export interface SwipeFrameState {
  /** Normalized progress 0..1 */
  progress: number;
  /** Highest progress reached in current swipe (for irreversible effects like erasing/tearing) */
  maxProgress: number;
  /** Signed velocity in normalized units/sec */
  velocity: number;
  /** Current status */
  status: SwipeStatus;
  /** Whether pointer is actively dragging */
  dragging: boolean;
  /** Whether swipe has completed */
  done: boolean;
  /** Seconds elapsed since completion */
  doneElapsed: number;
  /** Total elapsed clock seconds */
  time: number;
  /** Smooth hover factor 0..1 */
  hover: number;
  /** Smooth press factor 0..1 */
  press: number;
  /** Normalized vertical pointer offset (-1..1) */
  pointerY: number;
  /** Smoothed inertia / drag lag (-1..1) for dangling handles */
  inertia: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  length: number;
  angle: number;
  vAngle: number;
  color: string;
  shadowColor?: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  drag: number;
  shape: 'crumb' | 'shred' | 'spark' | 'glint' | 'ember' | 'flake' | 'bubble' | 'chad' | 'droplet';
  settled?: boolean;
  floorY?: number;
}

export interface ParticleEmitterAPI {
  spawn(p: Omit<Particle, 'life'>): void;
  clear(): void;
}

export interface LabelStyleConfig {
  fontWeight?: string | number;
  fontFamily?: string;
  fontSizeScale?: number;
  letterSpacing?: number;
  uppercase?: boolean;
  offsetX?: number;
}

export interface SwipeSkin {
  id: string;
  name: string;
  zhName: string;
  tagline: string;
  defaultLabel: string;
  defaultDoneLabel: string;
  soundPreset: SoundPreset;
  completionThreshold?: number;
  /** Whether maxProgress resets when user lets go without completing */
  resetMaxOnCancel?: boolean;
  /** Keep RAF running after completion (e.g. live flickering flame on match skin) */
  continuousDoneAnimation?: boolean;
  /** Keep RAF running gently while idle & visible (e.g. iOS shimmer sweep, prism halo, OLED wave) */
  continuousIdleAnimation?: boolean;
  /** Short category badge for Playground/docs */
  category?: string;
  labelStyle?: LabelStyleConfig;
  doneStyle?: LabelStyleConfig;
  /** Optional 512x512 grayscale heightmap canvas for 3D embossed/debossed details */
  renderEmblemHeightmap?: (ctx: CanvasRenderingContext2D, size: number) => void;
  /** GLSL fragment shader body defining `vec4 renderSwipe(vec2 p)` */
  fragmentShader: string;
  /** Optional per-frame particle emitter hook */
  emitParticles?: (
    particles: ParticleEmitterAPI,
    state: SwipeFrameState,
    prev: SwipeFrameState,
    metrics: StageMetrics
  ) => void;
  /** Optional burst particles when swipe completes */
  onCompleteParticles?: (particles: ParticleEmitterAPI, metrics: StageMetrics) => void;
}

export interface SwipeButtonOptions {
  skin: string | SwipeSkin;
  label?: string;
  doneLabel?: string;
  /** Optional label displayed while an async onComplete() promise is pending */
  loadingLabel?: string;
  sound?: boolean;
  haptics?: boolean;
  disabled?: boolean;
  /** Auto-reset delay in ms after completion (0 or undefined = stay done until reset()) */
  autoResetMs?: number;
  onProgress?: (progress: number, state: SwipeFrameState) => void;
  /**
   * Called when swipe reaches completion.
   * May return a Promise: while pending the button locks, if it resolves it finalizes Done,
   * and if it rejects the button automatically springs back to 0% and invokes `onError`.
   */
  onComplete?: () => void | Promise<void>;
  /** Called if an async `onComplete` rejects/throws (after automatic spring-back reset) */
  onError?: (error: unknown) => void;
  onReset?: () => void;
}

export interface SwipeButtonInstance {
  readonly element: HTMLElement;
  readonly state: SwipeFrameState;
  setLabel(label: string): void;
  setDoneLabel(doneLabel: string): void;
  setSound(enabled: boolean): void;
  setSkin(skin: string | SwipeSkin): void;
  reset(): void;
  complete(): void;
  destroy(): void;
}
