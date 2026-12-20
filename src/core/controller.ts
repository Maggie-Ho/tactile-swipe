import type { StageMetrics, SwipeFrameState, SwipeStatus } from './types';

export interface ControllerCallbacks {
  onDragTick?: (progress: number, delta: number, velocity: number) => void;
  onStart?: () => void;
  onComplete?: () => void;
  onCancel?: () => void;
}

/**
 * Headless physical swipe controller:
 * manages pointer capture, velocity smoothing, spring snap-back/lock-in,
 * inertia lag for hinged parts, and keyboard accessibility.
 */
export class SwipeController {
  private progress = 0;
  private maxProgress = 0;
  private targetProgress = 0;
  private velocity = 0;
  private inertia = 0;
  private inertiaVel = 0;
  private status: SwipeStatus = 'idle';
  private done = false;
  private doneElapsed = 0;
  private time = 0;
  private hoverTarget = 0;
  private hover = 0;
  private pressTarget = 0;
  private press = 0;
  private pointerY = 0;
  private pointerYTarget = 0;

  private activePointerId: number | null = null;
  private grabOffsetPx = 0;
  private lastDragProgress = 0;

  public threshold = 0.86;
  public resetMaxOnCancel = true;
  public disabled = false;

  private callbacks: ControllerCallbacks;

  constructor(callbacks: ControllerCallbacks = {}) {
    this.callbacks = callbacks;
  }

  public getState(): SwipeFrameState {
    return {
      progress: this.progress,
      maxProgress: this.maxProgress,
      velocity: this.velocity,
      status: this.status,
      dragging: this.status === 'dragging',
      done: this.done,
      doneElapsed: this.doneElapsed,
      time: this.time,
      hover: this.hover,
      press: this.press,
      pointerY: this.pointerY,
      inertia: this.inertia,
    };
  }

  public setHover(isHovering: boolean): void {
    this.hoverTarget = isHovering ? 1 : 0;
  }

  public handlePointerDown(
    e: PointerEvent,
    rect: DOMRect,
    metrics: StageMetrics,
    captureEl: HTMLElement
  ): boolean {
    if (this.disabled || this.done) return false;
    if (e.button !== 0 && e.pointerType === 'mouse') return false;

    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    // Hit test within generous pill bounds
    const dx = Math.abs(localX - metrics.centerX);
    const dy = Math.abs(localY - metrics.centerY);
    if (dy > metrics.pillRadiusPx * 1.25 || dx > metrics.pillHalfLenPx + metrics.pillRadiusPx * 1.15) {
      return false;
    }

    const startX = metrics.centerX - metrics.pillHalfLenPx;
    const endX = metrics.centerX + metrics.pillHalfLenPx;
    const travel = Math.max(1, endX - startX);
    const handleX = startX + this.progress * travel;

    // Allow grabbing near the handle directly without jumping;
    // or if grabbing slightly ahead on the left third, pull smoothly.
    const distFromHandle = localX - handleX;
    if (Math.abs(distFromHandle) <= metrics.pillRadiusPx * 1.45) {
      this.grabOffsetPx = distFromHandle;
    } else if (localX < startX + travel * 0.32) {
      this.grabOffsetPx = 0;
      const p = Math.max(0, Math.min(1, (localX - startX) / travel));
      this.targetProgress = p;
    } else {
      // Clicked far right on the track: gentle nudge feedback without instant completion
      this.velocity = 1.6;
      return false;
    }

    this.activePointerId = e.pointerId;
    try {
      captureEl.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic events
    }

    this.status = 'dragging';
    this.pressTarget = 1;
    this.lastDragProgress = this.progress;
    this.pointerYTarget = Math.max(-1, Math.min(1, (localY - metrics.centerY) / metrics.pillRadiusPx));
    this.callbacks.onStart?.();
    return true;
  }

  public handlePointerMove(e: PointerEvent, rect: DOMRect, metrics: StageMetrics): void {
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    if (this.status !== 'dragging' || e.pointerId !== this.activePointerId) {
      return;
    }

    const startX = metrics.centerX - metrics.pillHalfLenPx;
    const endX = metrics.centerX + metrics.pillHalfLenPx;
    const travel = Math.max(1, endX - startX);

    const raw = (localX - this.grabOffsetPx - startX) / travel;
    this.targetProgress = Math.max(0, Math.min(1, raw));
    this.pointerYTarget = Math.max(-1, Math.min(1, (localY - metrics.centerY) / metrics.pillRadiusPx));
  }

  public handlePointerUp(e: PointerEvent, captureEl: HTMLElement): void {
    if (this.status !== 'dragging' || e.pointerId !== this.activePointerId) return;

    try {
      if (captureEl.hasPointerCapture(e.pointerId)) {
        captureEl.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    this.activePointerId = null;
    this.pressTarget = 0;
    this.pointerYTarget = 0;

    if (this.progress >= this.threshold || this.targetProgress >= this.threshold) {
      this.finishSwipe();
    } else {
      this.status = 'settling';
      this.targetProgress = 0;
      this.callbacks.onCancel?.();
    }
  }

  public complete(): void {
    if (this.done) return;
    this.finishSwipe();
  }

  public reset(): void {
    this.activePointerId = null;
    this.done = false;
    this.doneElapsed = 0;
    this.status = 'settling';
    this.targetProgress = 0;
    this.maxProgress = 0;
    this.pressTarget = 0;
    this.pointerYTarget = 0;
  }

  private finishSwipe(): void {
    this.done = true;
    this.doneElapsed = 0;
    this.status = 'done';
    this.targetProgress = 1;
    this.maxProgress = 1;
    this.pressTarget = 0;
    this.callbacks.onComplete?.();
  }

  public step(dtRaw: number): SwipeFrameState {
    const dt = Math.min(0.05, Math.max(0.001, dtRaw));
    this.time += dt;

    const prevProgress = this.progress;

    if (this.status === 'dragging') {
      // Ultra-responsive damped follow so fast drags feel crisp yet silky
      const follow = 1 - Math.exp(-34 * dt);
      this.progress += (this.targetProgress - this.progress) * follow;
      const instantVel = (this.progress - prevProgress) / dt;
      this.velocity += (instantVel - this.velocity) * (1 - Math.exp(-20 * dt));

      if (this.progress > this.maxProgress) {
        this.maxProgress = this.progress;
      }

      const delta = this.progress - this.lastDragProgress;
      if (Math.abs(delta) > 0.001) {
        this.callbacks.onDragTick?.(this.progress, delta, this.velocity);
        this.lastDragProgress = this.progress;
      }

      // Auto-complete right at the physical stop so users feel an immediate lock-in
      if (this.progress >= 0.992) {
        this.progress = 1;
        this.finishSwipe();
      }
    } else if (this.status === 'done') {
      this.doneElapsed += dt;
      // Snappy spring settle into 1.0
      const stiffness = 260;
      const damping = 24;
      const force = (1 - this.progress) * stiffness;
      this.velocity = (this.velocity + force * dt) * Math.exp(-damping * dt);
      this.progress = Math.min(1, Math.max(0, this.progress + this.velocity * dt));
      if (Math.abs(1 - this.progress) < 0.0005 && Math.abs(this.velocity) < 0.002) {
        this.progress = 1;
        this.velocity = 0;
      }
    } else {
      // Spring return to 0
      const stiffness = 210;
      const damping = 18;
      const force = (this.targetProgress - this.progress) * stiffness;
      this.velocity = (this.velocity + force * dt) * Math.exp(-damping * dt);
      this.progress += this.velocity * dt;

      if (this.progress < 0) {
        this.progress = 0;
        this.velocity = -this.velocity * 0.22;
      } else if (this.progress > 1) {
        this.progress = 1;
        this.velocity = 0;
      }

      if (this.resetMaxOnCancel && this.progress < this.maxProgress) {
        // Gently decay maxProgress on spring-back unless skin locks it
        this.maxProgress += (this.progress - this.maxProgress) * (1 - Math.exp(-12 * dt));
      }

      if (Math.abs(this.progress - this.targetProgress) < 0.0006 && Math.abs(this.velocity) < 0.005) {
        this.progress = this.targetProgress;
        this.velocity = 0;
        if (this.resetMaxOnCancel) this.maxProgress = 0;
        this.status = 'idle';
      }
    }

    // Secondary spring for hinged parts (zipper pull tab sway, tear ribbon flutter)
    const targetInertia = this.status === 'dragging'
      ? Math.max(-1, Math.min(1, this.velocity * 0.32))
      : this.done
        ? 0.55 // natural resting hang when zipped
        : 0;
    const iForce = (targetInertia - this.inertia) * 90;
    this.inertiaVel = (this.inertiaVel + iForce * dt) * Math.exp(-9 * dt);
    this.inertia += this.inertiaVel * dt;

    // Smooth micro-states
    const uiLerp = 1 - Math.exp(-16 * dt);
    this.hover += (this.hoverTarget - this.hover) * uiLerp;
    this.press += (this.pressTarget - this.press) * (1 - Math.exp(-24 * dt));
    this.pointerY += (this.pointerYTarget - this.pointerY) * uiLerp;

    return this.getState();
  }
}
