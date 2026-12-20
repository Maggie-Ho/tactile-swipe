import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
} from 'vue';
import { createSwipeButton } from './component/SwipeButton';
import type {
  SwipeButtonInstance,
  SwipeFrameState,
  SwipeSkin,
} from './core/types';

/**
 * Tree-shakeable Vue 3 wrapper (`tactile-swipe/vue`).
 *
 * ```vue
 * <script setup lang="ts">
 * import { SwipeButton } from 'tactile-swipe/vue';
 * import { espressoSkin } from 'tactile-swipe/skins/espresso';
 * </script>
 *
 * <template>
 *   <SwipeButton
 *     :skin="espressoSkin"
 *     label="Pull to order"
 *     done-label="BREWED"
 *     :on-complete="submitOrder"
 *   />
 * </template>
 * ```
 */
export const SwipeButton = defineComponent({
  name: 'TactileSwipeButton',
  props: {
    skin: {
      type: [String, Object] as PropType<string | SwipeSkin>,
      required: true,
    },
    label: {
      type: String,
      default: undefined,
    },
    doneLabel: {
      type: String,
      default: undefined,
    },
    loadingLabel: {
      type: String,
      default: undefined,
    },
    sound: {
      type: Boolean,
      default: true,
    },
    haptics: {
      type: Boolean,
      default: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    autoResetMs: {
      type: Number,
      default: undefined,
    },
    /** Optional async completion handler (supports automatic rollback on rejection) */
    onComplete: {
      type: Function as PropType<() => void | Promise<void>>,
      default: undefined,
    },
    width: {
      type: [Number, String] as PropType<number | string>,
      default: '100%',
    },
    height: {
      type: [Number, String] as PropType<number | string>,
      default: 108,
    },
  },
  emits: {
    progress: (_progress: number, _state: SwipeFrameState) => true,
    complete: () => true,
    error: (_error: unknown) => true,
    reset: () => true,
  },
  setup(props, { emit, expose }) {
    const containerRef = ref<HTMLElement | null>(null);
    let instance: SwipeButtonInstance | null = null;

    onMounted(() => {
      if (!containerRef.value) return;
      instance = createSwipeButton(containerRef.value, {
        skin: props.skin,
        label: props.label,
        doneLabel: props.doneLabel,
        loadingLabel: props.loadingLabel,
        sound: props.sound,
        haptics: props.haptics,
        disabled: props.disabled,
        autoResetMs: props.autoResetMs,
        onProgress: (p, st) => emit('progress', p, st),
        onComplete: () => {
          emit('complete');
          return props.onComplete?.();
        },
        onError: (err) => emit('error', err),
        onReset: () => emit('reset'),
      });
    });

    watch(
      () => props.skin,
      (next) => instance?.setSkin(next)
    );
    watch(
      () => props.label,
      (next) => {
        if (next !== undefined) instance?.setLabel(next);
      }
    );
    watch(
      () => props.doneLabel,
      (next) => {
        if (next !== undefined) instance?.setDoneLabel(next);
      }
    );
    watch(
      () => props.sound,
      (next) => instance?.setSound(next)
    );

    onBeforeUnmount(() => {
      instance?.destroy();
      instance = null;
    });

    expose({
      reset: () => instance?.reset(),
      complete: () => instance?.complete(),
      getState: () => instance?.state ?? null,
    });

    return () =>
      h('div', {
        ref: containerRef,
        style: {
          width: typeof props.width === 'number' ? `${props.width}px` : props.width,
          height: typeof props.height === 'number' ? `${props.height}px` : props.height,
          position: 'relative',
        },
      });
  },
});

export { registerSkins } from './core/registry';
export type {
  SwipeButtonInstance,
  SwipeButtonOptions,
  SwipeFrameState,
  SwipeSkin,
  SwipeStatus,
} from './core/types';
