import {
  createElement,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from 'react';
import { createSwipeButton } from './component/SwipeButton';
import type {
  SwipeButtonInstance,
  SwipeButtonOptions,
  SwipeFrameState,
} from './core/types';

export interface SwipeButtonProps extends SwipeButtonOptions {
  className?: string;
  style?: CSSProperties;
  /** Width of the swipe button slot (default `'100%'`) */
  width?: number | string;
  /** Height of the swipe button slot (default `108`) */
  height?: number | string;
}

export interface SwipeButtonHandle {
  reset(): void;
  complete(): void;
  getState(): SwipeFrameState | null;
}

/**
 * Tree-shakeable React wrapper (`tactile-swipe/react`).
 *
 * ```tsx
 * import { SwipeButton } from 'tactile-swipe/react';
 * import { boltSkin } from 'tactile-swipe/skins/bolt';
 *
 * <SwipeButton
 *   skin={boltSkin}
 *   label="Slide to deploy"
 *   doneLabel="DEPLOYED"
 *   onComplete={async () => await deployProd()}
 *   onError={(err) => toast.error(String(err))}
 * />
 * ```
 */
export const SwipeButton = forwardRef<SwipeButtonHandle, SwipeButtonProps>(
  function SwipeButton(props, ref) {
    const {
      skin,
      label,
      doneLabel,
      loadingLabel,
      sound = true,
      haptics = true,
      disabled = false,
      autoResetMs,
      onProgress,
      onComplete,
      onError,
      onReset,
      className,
      style,
      width = '100%',
      height = 108,
    } = props;

    const containerRef = useRef<HTMLDivElement | null>(null);
    const instanceRef = useRef<SwipeButtonInstance | null>(null);
    const callbacksRef = useRef({ onProgress, onComplete, onError, onReset });
    callbacksRef.current = { onProgress, onComplete, onError, onReset };

    useImperativeHandle(ref, () => ({
      reset: () => instanceRef.current?.reset(),
      complete: () => instanceRef.current?.complete(),
      getState: () => instanceRef.current?.state ?? null,
    }));

    // Mount once (and re-mount only if structural options change)
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const inst = createSwipeButton(el, {
        skin,
        label,
        doneLabel,
        loadingLabel,
        sound,
        haptics,
        disabled,
        autoResetMs,
        onProgress: (p, st) => callbacksRef.current.onProgress?.(p, st),
        onComplete: () => callbacksRef.current.onComplete?.(),
        onError: (err) => callbacksRef.current.onError?.(err),
        onReset: () => callbacksRef.current.onReset?.(),
      });
      instanceRef.current = inst;

      return () => {
        inst.destroy();
        instanceRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadingLabel, haptics, disabled, autoResetMs]);

    // Live reactive updates without destroying the WebGL stage
    useEffect(() => {
      instanceRef.current?.setSkin(skin);
    }, [skin]);

    useEffect(() => {
      if (label !== undefined) instanceRef.current?.setLabel(label);
    }, [label]);

    useEffect(() => {
      if (doneLabel !== undefined) instanceRef.current?.setDoneLabel(doneLabel);
    }, [doneLabel]);

    useEffect(() => {
      instanceRef.current?.setSound(sound);
    }, [sound]);

    const mergedStyle: CSSProperties = {
      width: typeof width === 'number' ? `${width}px` : width,
      height: typeof height === 'number' ? `${height}px` : height,
      position: 'relative',
      ...style,
    };

    return createElement('div', {
      ref: containerRef,
      className,
      style: mergedStyle,
    });
  }
);

export { registerSkins } from './core/registry';
export type {
  SwipeButtonInstance,
  SwipeButtonOptions,
  SwipeFrameState,
  SwipeSkin,
  SwipeStatus,
} from './core/types';
