import { animals } from './animals';
import { defenses } from './defenses';
import { field } from './field';
import { icons } from './icons';

// Share a single decoded SVG per design across the HUD, collection and combat.
const sprites = new Map<string, HTMLImageElement>();
const drawings = { ...animals, ...defenses, ...field, ...icons };
for (const [id, drawing] of Object.entries(drawings)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100">${drawing}</svg>`;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  sprites.set(id, image);
}

export const spritesReady = Promise.all(Array.from(sprites.values(), image => image.decode())).then(() => {});

export function art(id: string, size = 24) {
  const image = sprites.get(id);
  if (!image) throw new Error(`缺少插图：${id}`);
  const copy = image.cloneNode() as HTMLImageElement;
  copy.className = 'art';
  copy.alt = '';
  copy.draggable = false;
  copy.width = copy.height = size;
  return copy;
}

export function drawSprite(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, size: number, flip = false) {
  const image = sprites.get(id);
  if (!image?.naturalWidth) return false;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(image, -size / 2, -size / 2, size, size);
  ctx.restore();
  return true;
}
