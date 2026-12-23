import { SwipeController } from '../core/controller';
import { ShaderStage } from '../core/gl/stage';
import { ParticleSystem } from '../core/particles';
import { resolveRegisteredSkin } from '../core/registry';
import { SoundEngine } from '../core/sound';
import { bakeEmblemCanvas, bakeLabelCanvas } from '../core/textTexture';
import type {
  StageMetrics,
  SwipeButtonInstance,
  SwipeButtonOptions,
  SwipeFrameState,
  SwipeSkin,
} from '../core/types';

/**
 * Mounts an interactive, shader-driven physical swipe button inside `container`.
 * Tree-shakeable & zero-dependency: pass a `SwipeSkin` object directly to bundle only that skin (~7 KB gzip).
 */
export function createSwipeButton(
  container: HTMLElement,
  options: SwipeButtonOptions
): SwipeButtonInstance {
  let skin: SwipeSkin = resolveRegisteredSkin(options.skin);
  let label = options.label ?? skin.defaultLabel;
  let doneLabel = options.doneLabel ?? skin.defaultDoneLabel;
  const loadingLabel = options.loadingLabel;
  const hapticsEnabled = options.haptics ?? true;
  let autoResetTimer: number | null = null;
  let pendingAsync = false;

  const root = document.createElement('div');
  root.className = 'tactile-swipe-root';
  root.style.position = 'relative';
  root.style.width = '100%';
  root.style.height = '100%';
  root.style.userSelect = 'none';
  root.style.touchAction = 'none';
  root.style.webkitUserSelect = 'none';

  const glCanvas = document.createElement('canvas');
  glCanvas.className = 'tactile-swipe-gl';
  glCanvas.setAttribute('aria-hidden', 'true');
  Object.assign(glCanvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    display: 'block',
    pointerEvents: 'none',
  });

  const bitsCanvas = document.createElement('canvas');
  bitsCanvas.className = 'tactile-swipe-bits';
  bitsCanvas.setAttribute('aria-hidden', 'true');
  Object.assign(bitsCanvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    display: 'block',
    pointerEvents: 'none',
  });

  const hitBtn = document.createElement('button');
  hitBtn.type = 'button';
  hitBtn.className = 'tactile-swipe-hit';
  hitBtn.setAttribute('role', 'slider');
  hitBtn.setAttribute('aria-valuemin', '0');
  hitBtn.setAttribute('aria-valuemax', '100');
  hitBtn.setAttribute('aria-valuenow', '0');
  hitBtn.setAttribute('aria-label', label);
  Object.assign(hitBtn.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    background: 'transparent',
    border: 'none',
    padding: '0',
    margin: '0',
    cursor: 'grab',
    outline: 'none',
    touchAction: 'none',
    WebkitTapHighlightColor: 'transparent',
  });

  const srStatus = document.createElement('span');
  srStatus.setAttribute('aria-live', 'polite');
  Object.assign(srStatus.style, {
    position: 'absolute',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
  });

  root.append(glCanvas, bitsCanvas, hitBtn, srStatus);
  container.appendChild(root);

  const stage = new ShaderStage(glCanvas);
  const particles = new ParticleSystem(bitsCanvas);
  const sound = new SoundEngine();
  sound.setEnabled(options.sound ?? true);

  let metrics: StageMetrics = stage.resize(
    Math.max(260, container.clientWidth || 520),
    Math.max(96, container.clientHeight || 112),
    window.devicePixelRatio || 1
  );
  particles.resize(metrics.width, metrics.height, Math.min(2.5, window.devicePixelRatio || 1));

  const scheduleAutoReset = () => {
    if (options.autoResetMs && options.autoResetMs > 0) {
      autoResetTimer = window.setTimeout(() => {
        instance.reset();
      }, options.autoResetMs);
    }
  };

  const controller = new SwipeController({
    onStart: () => {
      sound.unlock();
      hitBtn.style.cursor = 'grabbing';
      wakeLoop();
    },
    onDragTick: (progress, delta, velocity) => {
      sound.onDrag(skin.soundPreset, progress, delta, velocity);
      hitBtn.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
      if (hapticsEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator && Math.abs(delta) > 0.04) {
        try {
          navigator.vibrate(4);
        } catch {
          // ignore unsupported devices
        }
      }
    },
    onCancel: () => {
      hitBtn.style.cursor = 'grab';
      wakeLoop();
    },
    onComplete: () => {
      hitBtn.style.cursor = 'default';
      hitBtn.setAttribute('aria-valuenow', '100');
      sound.onComplete(skin.soundPreset);
      skin.onCompleteParticles?.(particles, metrics);
      if (hapticsEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([12, 24, 18]);
        } catch {
          // ignore
        }
      }

      try {
        const result = options.onComplete?.();
        if (result && typeof (result as Promise<void>).then === 'function') {
          pendingAsync = true;
          hitBtn.setAttribute('aria-busy', 'true');
          if (loadingLabel) {
            bakeDoneOverride(loadingLabel);
            srStatus.textContent = loadingLabel;
          }
          (result as Promise<void>)
            .then(() => {
              if (!pendingAsync) return;
              pendingAsync = false;
              hitBtn.removeAttribute('aria-busy');
              if (loadingLabel) {
                rebakeTextTextures();
                renderSingleFrame(controller.getState());
              }
              srStatus.textContent = doneLabel;
              scheduleAutoReset();
              wakeLoop();
            })
            .catch((err) => {
              pendingAsync = false;
              hitBtn.removeAttribute('aria-busy');
              if (loadingLabel) rebakeTextTextures();
              instance.reset();
              options.onError?.(err);
            });
        } else {
          srStatus.textContent = doneLabel;
          scheduleAutoReset();
        }
      } catch (err) {
        instance.reset();
        options.onError?.(err);
      }

      wakeLoop();
    },
  });

  controller.disabled = Boolean(options.disabled);

  const bakeDoneOverride = (text: string) => {
    const pillW = Math.round((metrics.pillHalfLenPx + metrics.pillRadiusPx) * 2);
    const pillH = Math.round(metrics.pillRadiusPx * 2);
    stage.uploadTexture('done', bakeLabelCanvas(text, pillW, pillH, skin.doneStyle));
    renderSingleFrame(controller.getState());
  };

  const rebakeTextTextures = () => {
    const pillW = Math.round((metrics.pillHalfLenPx + metrics.pillRadiusPx) * 2);
    const pillH = Math.round(metrics.pillRadiusPx * 2);
    const labelCanvas = bakeLabelCanvas(label, pillW, pillH, skin.labelStyle);
    const doneCanvas = bakeLabelCanvas(doneLabel, pillW, pillH, skin.doneStyle);
    stage.uploadTexture('label', labelCanvas);
    stage.uploadTexture('done', doneCanvas);
  };

  const applySkin = (nextSkin: SwipeSkin) => {
    skin = nextSkin;
    controller.threshold = skin.completionThreshold ?? 0.86;
    controller.resetMaxOnCancel = skin.resetMaxOnCancel ?? true;
    stage.setSkinShader(skin.fragmentShader);
    stage.uploadTexture('emblem', bakeEmblemCanvas(skin.renderEmblemHeightmap, 512));
    rebakeTextTextures();
    renderSingleFrame(controller.getState());
  };

  const handleResize = () => {
    const w = Math.max(260, root.clientWidth || container.clientWidth || 520);
    const h = Math.max(96, root.clientHeight || container.clientHeight || 112);
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    metrics = stage.resize(w, h, dpr);
    particles.resize(metrics.width, metrics.height, dpr);
    rebakeTextTextures();
    renderSingleFrame(controller.getState());
  };

  const resizeObserver = new ResizeObserver(() => handleResize());
  resizeObserver.observe(root);

  const onPointerDown = (e: PointerEvent) => {
    if (pendingAsync) return;
    const rect = root.getBoundingClientRect();
    controller.handlePointerDown(e, rect, metrics, hitBtn);
    wakeLoop();
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    controller.handlePointerMove(e, rect, metrics);
  };

  const onPointerUp = (e: PointerEvent) => {
    controller.handlePointerUp(e, hitBtn);
    wakeLoop();
  };

  const onPointerEnter = () => {
    controller.setHover(true);
    wakeLoop();
  };

  const onPointerLeave = () => {
    controller.setHover(false);
    wakeLoop();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (pendingAsync) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      sound.unlock();
      if (controller.getState().done) {
        instance.reset();
      } else {
        controller.complete();
      }
      wakeLoop();
    } else if (e.key === 'Escape' && controller.getState().done) {
      instance.reset();
    }
  };

  hitBtn.addEventListener('pointerdown', onPointerDown);
  hitBtn.addEventListener('pointermove', onPointerMove);
  hitBtn.addEventListener('pointerup', onPointerUp);
  hitBtn.addEventListener('pointercancel', onPointerUp);
  hitBtn.addEventListener('pointerenter', onPointerEnter);
  hitBtn.addEventListener('pointerleave', onPointerLeave);
  hitBtn.addEventListener('keydown', onKeyDown);

  let rafId = 0;
  let lastTs = performance.now();
  let prevState: SwipeFrameState = controller.getState();
  let isVisible = true;

  const renderSingleFrame = (state: SwipeFrameState) => {
    stage.render(state, metrics);
  };

  const needsAnimation = (st: SwipeFrameState): boolean => {
    if (st.dragging || st.status === 'settling' || pendingAsync) return true;
    if (st.done && skin.continuousDoneAnimation && isVisible) return true;
    if (!st.done && skin.continuousIdleAnimation && isVisible) return true;
    if (st.done && st.doneElapsed < 1.8) return true;
    if (Math.abs(st.velocity) > 0.002 || Math.abs(st.inertia) > 0.002) return true;
    if (st.hover > 0.004 && st.hover < 0.996) return true;
    if (st.press > 0.004) return true;
    if (particles.hasActiveParticles()) return true;
    return false;
  };

  const tick = (now: number) => {
    rafId = 0;
    const dt = (now - lastTs) / 1000;
    lastTs = now;

    const state = controller.step(dt);
    skin.emitParticles?.(particles, state, prevState, metrics);
    particles.stepAndRender(dt);
    renderSingleFrame(state);

    if (Math.abs(state.progress - prevState.progress) > 0.0005) {
      options.onProgress?.(state.progress, state);
    }

    prevState = state;

    if (needsAnimation(state)) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const wakeLoop = () => {
    if (rafId !== 0) return;
    lastTs = performance.now();
    rafId = requestAnimationFrame(tick);
  };

  let intersectionObserver: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible && (skin.continuousIdleAnimation || (controller.getState().done && skin.continuousDoneAnimation))) {
          wakeLoop();
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(root);
  }

  applySkin(skin);
  if (skin.continuousIdleAnimation) {
    wakeLoop();
  }

  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.ready.then(() => {
      rebakeTextTextures();
      renderSingleFrame(controller.getState());
    });
  }

  const instance: SwipeButtonInstance = {
    get element() {
      return root;
    },
    get state(): SwipeFrameState {
      const s = controller.getState();
      return pendingAsync ? { ...s, status: 'pending' as const } : s;
    },
    setLabel(nextLabel: string) {
      label = nextLabel;
      hitBtn.setAttribute('aria-label', nextLabel);
      rebakeTextTextures();
      renderSingleFrame(controller.getState());
    },
    setDoneLabel(nextDoneLabel: string) {
      doneLabel = nextDoneLabel;
      rebakeTextTextures();
      renderSingleFrame(controller.getState());
    },
    setSound(enabled: boolean) {
      sound.setEnabled(enabled);
    },
    setSkin(nextSkin: string | SwipeSkin) {
      pendingAsync = false;
      hitBtn.removeAttribute('aria-busy');
      particles.clear();
      controller.reset();
      applySkin(resolveRegisteredSkin(nextSkin));
      hitBtn.style.cursor = 'grab';
      wakeLoop();
    },
    reset() {
      pendingAsync = false;
      hitBtn.removeAttribute('aria-busy');
      if (autoResetTimer !== null) {
        clearTimeout(autoResetTimer);
        autoResetTimer = null;
      }
      particles.clear();
      controller.reset();
      hitBtn.style.cursor = 'grab';
      hitBtn.setAttribute('aria-valuenow', '0');
      srStatus.textContent = '';
      options.onReset?.();
      wakeLoop();
    },
    complete() {
      if (pendingAsync) return;
      sound.unlock();
      controller.complete();
      wakeLoop();
    },
    destroy() {
      pendingAsync = false;
      if (autoResetTimer !== null) clearTimeout(autoResetTimer);
      if (rafId !== 0) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      hitBtn.removeEventListener('pointerdown', onPointerDown);
      hitBtn.removeEventListener('pointermove', onPointerMove);
      hitBtn.removeEventListener('pointerup', onPointerUp);
      hitBtn.removeEventListener('pointercancel', onPointerUp);
      hitBtn.removeEventListener('pointerenter', onPointerEnter);
      hitBtn.removeEventListener('pointerleave', onPointerLeave);
      hitBtn.removeEventListener('keydown', onKeyDown);
      stage.destroy();
      root.remove();
    },
  };

  return instance;
}

/**
 * Optional native Web Component:
 * `<tactile-swipe skin="espresso" label="Pull to extract" done-label="BREWED"></tactile-swipe>`
 */
export class TactileSwipeElement extends HTMLElement {
  private instance: SwipeButtonInstance | null = null;

  static get observedAttributes(): string[] {
    return ['skin', 'label', 'done-label', 'loading-label', 'sound', 'disabled'];
  }

  connectedCallback(): void {
    if (!this.style.display) this.style.display = 'block';
    this.instance = createSwipeButton(this, {
      skin: this.getAttribute('skin') ?? 'tear',
      label: this.getAttribute('label') ?? undefined,
      doneLabel: this.getAttribute('done-label') ?? undefined,
      loadingLabel: this.getAttribute('loading-label') ?? undefined,
      sound: this.getAttribute('sound') !== 'false',
      disabled: this.hasAttribute('disabled'),
      onComplete: () => {
        this.dispatchEvent(new CustomEvent('complete', { bubbles: true }));
      },
      onReset: () => {
        this.dispatchEvent(new CustomEvent('reset', { bubbles: true }));
      },
    });
  }

  attributeChangedCallback(name: string, _oldVal: string | null, newVal: string | null): void {
    if (!this.instance) return;
    if (name === 'label' && newVal !== null) this.instance.setLabel(newVal);
    if (name === 'done-label' && newVal !== null) this.instance.setDoneLabel(newVal);
    if (name === 'sound') this.instance.setSound(newVal !== 'false');
    if (name === 'skin' && newVal) this.instance.setSkin(newVal);
  }

  disconnectedCallback(): void {
    this.instance?.destroy();
    this.instance = null;
  }

  public reset(): void {
    this.instance?.reset();
  }
}

export function registerTactileSwipeElement(tagName = 'tactile-swipe'): void {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, TactileSwipeElement);
  }
}
