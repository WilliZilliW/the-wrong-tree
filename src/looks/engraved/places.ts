import { type Brush, type Ctx, path } from '../brush';
import { meadowRoad, type Place, roadAndSigns, TURF, tuft, VERGE } from '../shapes/places';
import { INK } from './ink';
import type { Prints } from './prints';

/** Grass from the front of the old landscape, coloured, inside a shape that people walk on. */
function grass(ctx: Ctx, ground: CanvasImageSource, edge: string): void {
  const shape = path(edge);
  const green = ctx.createLinearGradient(0, 560, 0, 1080);
  green.addColorStop(0, '#cbd98c');
  green.addColorStop(0.35, '#b3cd78');
  green.addColorStop(1, '#97b85e');
  ctx.save();
  ctx.fillStyle = green;
  ctx.fill(shape);
  ctx.clip(shape);
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(ground, 0, 540, 1920, 545);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke(shape);
}

/** A sun with a face, as on an old map. */
function sun(ctx: Ctx, b: Brush, prints: Prints): void {
  const [x, y] = [960, 235];
  for (let i = 0; i < 24; i++) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i * Math.PI) / 12);
    const ray = i % 2 ? 'M-7 -56 L0 -92 L7 -56Z' : 'M-8 -56 C-14 -78 6 -88 -2 -118 C16 -96 4 -78 9 -56Z';
    b.shape(ctx, path(ray), i % 2 ? '#f0b63c' : '#f6cf55', { shade: 3, line: 3 });
    ctx.restore();
  }
  const disc = new Path2D();
  disc.arc(x, y, 60, 0, Math.PI * 2);
  b.shape(ctx, disc, '#fadc6e', { shade: 9, line: 5 });
  ctx.save();
  ctx.clip(disc);
  prints.stick(ctx, 'face/calm/plain', x, y - 2, { tint: '#fce58a', size: 0.94 });
  ctx.restore();
}

/** The land is an old print, and so are the grass and the town. Only the road is drawn. */
export const engravedMeadow =
  (land: CanvasImageSource, ground: CanvasImageSource, prints: Prints): Place =>
  (b) => ({
    back: (ctx) => {
      ctx.drawImage(land, 0, 0, 1920, 1080);
      sun(ctx, b, prints);
      prints.stick(ctx, 'town', 1790, 590, {});
      grass(ctx, ground, TURF);
      meadowRoad(ctx, b);
    },
    layers: [tuft(b, 'tuft-left', 120, 1078, 1.5, 3), tuft(b, 'tuft-right', 1500, 1086, 1.6, 5)],
  });

export const engravedEnd =
  (land: CanvasImageSource, ground: CanvasImageSource, prints: Prints): Place =>
  (b) => ({
    back: (ctx) => {
      ctx.drawImage(land, 0, 0, 1920, 1080);
      sun(ctx, b, prints);
      grass(ctx, ground, VERGE);
      roadAndSigns(ctx, b);
    },
    layers: [tuft(b, 'tuft-a', 260, 1080, 1.6, 8), tuft(b, 'tuft-b', 1650, 1084, 1.7, 9)],
  });
