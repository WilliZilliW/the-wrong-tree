import { climb } from '../../art/climb';
import { shotsOf } from '../../src/engine/core/film';
import { layOut, type Pose, poseAt, together } from '../../src/engine/core/puppet';
import { stamp } from '../../src/engine/view/plain';

/** Drawings for the painter in their positions: `?who=post&moves=rest,walk`. Open with `npm run dev` at /tests/sheet/film.html. */
const asked = new URLSearchParams(location.search);
const puppet = climb((asked.get('who') as 'free' | 'post') ?? 'free');
const ctx = (document.getElementById('c') as HTMLCanvasElement).getContext('2d') as CanvasRenderingContext2D;
const scale = Number(asked.get('scale') ?? 1.5);
let [x, y] = [150, 560];
const put = (name: string, pose: Pose, one = puppet) => {
  stamp(ctx, one, pose, x, y, scale);
  ctx.fillStyle = '#000';
  ctx.font = '18px sans-serif';
  ctx.fillText(name, x - 40, y + 26);
  x += Number(asked.get('step') ?? 230);
  if (x > 1700) [x, y] = [150, y + 590];
};
const rest = puppet.moves.rest ? poseAt(puppet.moves.rest, 0) : {};
for (const wanted of (asked.get('moves') ?? 'rest,front,back,walk').split(',')) {
  if (wanted === 'front' || wanted === 'back') {
    const side = puppet.sides?.[wanted];
    if (side)
      put(wanted, side.moves.rest ? poseAt(side.moves.rest, 0) : {}, { ...puppet, ...side } as typeof puppet);
    continue;
  }
  const move = puppet.moves[wanted];
  if (!move) continue;
  const n = wanted === 'rest' ? 1 : Number(asked.get('n') ?? 4);
  for (let i = 0; i < n; i++)
    put(
      `${wanted} ${i}`,
      together(rest, poseAt(move, (asked.has('at') ? Number(asked.get('at')) : i / n) * move.ms)),
    );
}
void shotsOf;
void layOut;
document.title = 'ready';
