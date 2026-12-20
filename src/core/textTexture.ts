import type { LabelStyleConfig } from './types';

/**
 * Renders crisp HiDPI text (supporting English, Chinese, numbers, symbols)
 * to an offscreen canvas so WebGL shaders can sample it as a mask/texture
 * and apply physical effects (zipper stitching, coin gilding, eraser rubbing, tear reveal).
 */
export function bakeLabelCanvas(
  text: string,
  widthPx: number,
  heightPx: number,
  style: LabelStyleConfig = {}
): HTMLCanvasElement {
  const scale = 2;
  const w = Math.max(64, Math.round(widthPx * scale));
  const h = Math.max(32, Math.round(heightPx * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const display = style.uppercase ? text.toUpperCase() : text;
  const fontFamily =
    style.fontFamily ??
    '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", sans-serif';
  const fontWeight = style.fontWeight ?? 600;
  let fontSize = Math.round(h * (style.fontSizeScale ?? 0.36));

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';

  const setFont = (sz: number) => {
    ctx.font = `${fontWeight} ${sz}px ${fontFamily}`;
    if ('letterSpacing' in ctx && style.letterSpacing !== undefined) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${style.letterSpacing * scale}px`;
    }
  };

  setFont(fontSize);

  // Fit inside safe inner track width so long custom labels never clip into handles
  const maxTextWidth = w * 0.66;
  const measured = ctx.measureText(display).width;
  if (measured > maxTextWidth && measured > 0) {
    fontSize = Math.max(18, Math.floor(fontSize * (maxTextWidth / measured)));
    setFont(fontSize);
  }

  const cx = w * 0.5 + (style.offsetX ?? 0) * w;
  const cy = h * 0.515;
  ctx.fillText(display, cx, cy);

  return canvas;
}

export function bakeEmblemCanvas(
  drawer?: (ctx: CanvasRenderingContext2D, size: number) => void,
  size = 512
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  if (drawer) {
    drawer(ctx, size);
  }
  return canvas;
}
