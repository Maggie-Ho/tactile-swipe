import type { SwipeSkin } from './types';

const runtimeRegistry = new Map<string, SwipeSkin>();

/**
 * Registers one or more skins for string-based lookup (e.g. `<tactile-swipe skin="espresso">`
 * or `createSwipeButton(el, { skin: 'espresso' })`) without importing all 72 built-in skins.
 */
export function registerSkins(...skins: SwipeSkin[]): void {
  for (const s of skins) {
    runtimeRegistry.set(s.id, s);
  }
}

export function resolveRegisteredSkin(skin: string | SwipeSkin): SwipeSkin {
  if (typeof skin !== 'string') return skin;
  const found = runtimeRegistry.get(skin);
  if (!found) {
    const avail = [...runtimeRegistry.keys()];
    throw new Error(
      `Unknown tactile-swipe skin "${skin}". Pass a SwipeSkin object directly (recommended for tree-shaking) or register it via registerSkins().${
        avail.length ? ` Currently registered: ${avail.slice(0, 8).join(', ')}${avail.length > 8 ? '...' : ''}` : ''
      }`
    );
  }
  return found;
}
