import { layOut, type Pose, poseAt, together } from '../../src/engine/core/puppet';
import type { DrawnPuppet } from '../../src/engine/view/figures';
import { arts } from '../../src/show/arts';

/**
 * Everybody on one page, for looking at a style: `?look=engraved`, `?who=cake,cake-2`, `?moods=hero`, `?move=hero.walk`, `?place=court`.
 * Open it with `npm run dev` at /tests/sheet/. It is not part of the game.
 */
const asked = new URLSearchParams(location.search);
const art = arts.find((one) => one.look.id === asked.get('look')) ?? arts[0];
if (!art) throw new Error('No such look');
await art.load?.({} as never, () => {});
const everybody = art.puppets?.() ?? {};
const cells: { name: string; puppet: DrawnPuppet; pose: Pose }[] = [];
const rest = (puppet: DrawnPuppet): Pose => (puppet.moves.rest ? poseAt(puppet.moves.rest, 0) : {});

const moods = asked.get('moods');
const move = asked.get('move');
const who = asked.get('who')?.split(',');
if (moods) {
  const puppet = everybody[moods] as DrawnPuppet;
  for (const [name, pose] of Object.entries(puppet.moods ?? {}))
    cells.push({ name, puppet, pose: together(rest(puppet), pose) });
} else if (move) {
  const [who = '', what = ''] = move.split('.');
  const puppet = everybody[who] as DrawnPuppet;
  for (const [name, one] of Object.entries(puppet.moves)) {
    if (what && !what.split(',').includes(name)) continue;
    const count = what ? 6 : 3;
    for (let i = 0; i < count; i++)
      cells.push({
        name: `${name} ${i}`,
        puppet,
        pose: poseAt(one, (one.ms * (i + (one.stays ? 1 : 0.4))) / count),
      });
  }
} else
  for (const [name, puppet] of Object.entries(everybody))
    if (!who || who.includes(name)) cells.push({ name, puppet, pose: rest(puppet) });

function draw(ctx: CanvasRenderingContext2D, puppet: DrawnPuppet, pose: Pose): void {
  for (const laid of layOut(puppet, pose)) {
    const drawing = puppet.parts.find((p) => p.id === laid.id)?.drawings[laid.shows];
    if (!drawing) continue;
    const density = drawing.density ?? 1;
    ctx.save();
    ctx.translate(laid.x, laid.y);
    ctx.rotate((laid.turn * Math.PI) / 180);
    ctx.scale(laid.wide / density, laid.tall / density);
    ctx.drawImage(drawing.source, -drawing.joint[0], -drawing.joint[1]);
    ctx.restore();
  }
}

const canvas = document.createElement('canvas');
document.body.append(canvas);
const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
const place = asked.get('place');
if (place) {
  canvas.width = 1920;
  canvas.height = 1080;
  const { passes, layers = [] } =
    art.paint({ view: place } as never, undefined, { language: 'en', say: (text) => text }) ?? {};
  for (const paint of passes?.picture ?? []) paint(ctx);
  for (const layer of layers) for (const paint of layer.paint) paint(ctx);
} else {
  const [w, h, across] = [440, 520, 6];
  canvas.width = w * across;
  canvas.height = h * Math.ceil(cells.length / across);
  ctx.font = '24px sans-serif';
  for (const [i, { name, puppet, pose }] of cells.entries()) {
    ctx.save();
    ctx.translate((i % across) * w + w / 2, Math.floor(i / across) * h + h - 60);
    draw(ctx, puppet, pose);
    ctx.fillStyle = '#222';
    ctx.fillText(name, -w / 2 + 20, 48);
    ctx.restore();
  }
}
document.title = 'ready';
