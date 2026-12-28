import type { Drawing } from '../../engine/core/puppet';
import { type Ctx, DENSITY, part } from '../brush';
import { aged, pooled } from './ink';
import list from './prints.json';

/** Sheet, x, y, width, height, and the joint in pixels from the corner. */
type Print = [number, number, number, number, number, number, number];
const PRINTS = list.prints as unknown as Record<string, Print>;
export const MARKS = list.marks as unknown as { heroFace: [number, number] };
export const SHEETS = list.sheets;

export interface Placed {
  /** The colour of the wash. Without one the print is black and white. */
  tint?: string;
  turn?: number;
  size?: number;
  wide?: number;
  tall?: number;
  flip?: boolean;
}

/** The old prints, ready to be coloured and glued on each other. */
export class Prints {
  private readonly washed = new Map<string, HTMLCanvasElement>();

  constructor(private readonly sheets: CanvasImageSource[]) {}

  /** How far the print reaches from its joint, in units: left, up, right, down. */
  static reach(name: string): [number, number, number, number] {
    const [, , , w, h, x, y] = PRINTS[name] as Print;
    return [x / list.density, y / list.density, (w - x) / list.density, (h - y) / list.density];
  }

  /** Lays a print on a drawing with its joint at a place, both in units. */
  stick(
    ctx: Ctx,
    name: string,
    x: number,
    y: number,
    { tint, turn = 0, size = 1, wide = 1, tall = 1, flip = false }: Placed = {},
  ): void {
    const print = PRINTS[name];
    if (!print) throw new Error(`No such print: ${name}`);
    const [, , , w, h, jx, jy] = print;
    const d = list.density;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((turn * Math.PI) / 180);
    ctx.scale(size * wide * (flip ? -1 : 1), size * tall);
    ctx.drawImage(this.wash(name, tint), -jx / d, -jy / d, w / d, h / d);
    ctx.restore();
  }

  /** One print as one drawing. */
  drawing(name: string, look: Placed = {}): Drawing<HTMLCanvasElement> {
    const [left, up, right, down] = Prints.reach(name);
    const { size = 1, wide = 1, tall = 1, flip = false } = look;
    const [w, h] = [size * wide, size * tall];
    const joint: [number, number] = [(flip ? right : left) * w + 1, up * h + 1];
    return part((left + right) * w + 2, (up + down) * h + 2, joint, (ctx) =>
      this.stick(ctx, name, joint[0], joint[1], look),
    );
  }

  private wash(name: string, tint?: string): HTMLCanvasElement {
    const key = `${name} ${tint}`;
    const known = this.washed.get(key);
    if (known) return known;
    const [sheet, x, y, w, h] = PRINTS[name] as Print;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d') as Ctx;
    const from = this.sheets[sheet] as CanvasImageSource;
    ctx.drawImage(from, x, y, w, h, 0, 0, w, h);
    if (tint) {
      const flow = ctx.createLinearGradient(w * 0.2, 0, w * 0.8, h);
      flow.addColorStop(0, aged(tint));
      flow.addColorStop(0.55, aged(tint));
      flow.addColorStop(1, pooled(tint));
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = flow;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(from, x, y, w, h, 0, 0, w, h);
    }
    this.washed.set(key, canvas);
    return canvas;
  }

  /** The coloured copies are needed only while the figures are being made. */
  forget(): void {
    this.washed.clear();
  }
}

/** Pixels for one unit, the same in the prints and in the drawings. */
if (list.density !== DENSITY) throw new Error('The prints were cut for another density');
