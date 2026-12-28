import { TREES, type TreeName, tree } from '../../art/trees';
import { poseAt, together } from '../../src/engine/core/puppet';
import type { DrawnPuppet } from '../../src/engine/view/figures';
import { stamp } from '../../src/engine/view/plain';

/** The people of the country: `?who=lady,judge&moves=rest,front,back,bows&scale=1`. */
const asked = new URLSearchParams(location.search);
const ctx = (document.getElementById('c') as HTMLCanvasElement).getContext('2d') as CanvasRenderingContext2D;
const scale = Number(asked.get('scale') ?? 1);
const step = Number(asked.get('step') ?? 330);
const down = Number(asked.get('down') ?? 560);
let [x, y] = [step * 0.55, down];
const all = (asked.get('who')?.split(',') ?? Object.keys(TREES)) as TreeName[];
for (const name of all)
  for (const wanted of (asked.get('moves') ?? 'rest').split(',')) {
    const whole = tree(name);
    const side = wanted === 'front' || wanted === 'back' ? wanted : undefined;
    const puppet = (side ? whole.sides?.[side] : whole) as DrawnPuppet;
    const rest = poseAt(puppet.moves.rest as never, 0);
    const move = side ? undefined : puppet.moves[wanted];
    const mood = puppet.moods?.[asked.get('mood') ?? ''] ?? {};
    stamp(
      ctx,
      puppet,
      together(rest, move ? poseAt(move, Number(asked.get('at') ?? 0.5) * move.ms) : {}, mood),
      x,
      y,
      scale,
    );
    ctx.fillStyle = '#000';
    ctx.font = '18px sans-serif';
    ctx.fillText(`${name} ${wanted}`, x - 50, y + 26);
    x += step;
    if (x > 1780) [x, y] = [step * 0.55, y + down];
  }
document.title = 'ready';
