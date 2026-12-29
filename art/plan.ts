import type { ArtPlan, FilmPlan } from '../src/engine/view/art-plan';
import { climb } from './climb';
import { TREES, type TreeName, tree } from './trees';

/** The people of the country: living trees who walk on their roots and have their faces in the bark. */
const BARK =
  'rough bark with deep cracks, gnarled twigs for arms and fingers, one small twig with two leaves on every lower arm, spreading roots for feet, and a crown of many small painted leaves in soft clumps';
const NOSE = 'a round sawn-off stump of a branch for a nose, with one ring in its end';
const EYES = 'large eyes with a wide white and a black pupil';
/** What every face has. It is told with each expression, because what is not told there gets lost there. */
const FACE = [NOSE, EYES, 'a face of the same bark as the trunk round it'];

const people: Record<TreeName, FilmPlan> = {
  lady: {
    words:
      'It is a living lime tree, a plump and very dignified lady of rank with her face in the light brown bark of the trunk and a round crown of fresh green leaves.',
    face: FACE,
    details: [
      "a round bird's nest of twigs on the top of the crown with three light blue eggs in it",
      'seven small clusters of creamy yellow blossom in the crown',
      'two rows of round cream-white pearls round the trunk below the chin',
    ],
    moves: { sleep: 1, hooked: 1, carries: 1, gasp: 1, nod: 1 },
    moods: ['outraged', 'frosty', 'gracious', 'shocked'],
  },
  bailiff: {
    words:
      'It is a living holm oak, a very broad and important gentleman of middle age with his face in the dark brown bark of the trunk and a wide crown of dark green leaves.',
    face: [...FACE, 'a short pointed beard of grey-green moss on the chin'],
    details: [
      'a heavy chain of round golden links on the chest with one large golden medal that has a small brown shield on it',
    ],
    moves: { walk: 4, gasp: 1, yawn: 1, nod: 1 },
    moods: ['grave', 'shocked', 'moved'],
  },
  judge: {
    words:
      'It is a living palm tree, an old and very slow lady judge with her face in the smooth sand-coloured trunk and a crown of long hanging palm leaves.',
    face: FACE,
    details: [
      'a long dark red robe from the neck down to the roots',
      'two plain white linen bands that hang side by side on the chest below the chin',
      'one fine ring in the trunk above the brows and one below the mouth',
    ],
    moves: { nod: 1, yawn: 1 },
    moods: ['open'],
  },
  clerk: {
    words:
      'It is a living yew tree, a thin and very exact old gentleman with his face in the reddish brown bark of the trunk and a tall pointed crown of dark green needles in five steps.',
    face: FACE,
    details: [
      'one white quill pen behind the ear, with its feather up',
      'a short black cape round the shoulders',
      'two short white linen bands on the black cape below the chin',
    ],
    moves: { nod: 1, yawn: 1, gasp: 1 },
    moods: ['pained', 'reverent'],
  },
  sloe: {
    words:
      'It is a living blackthorn, a sharp and bitter gentleman with his face in the dark grey-violet bark of the trunk and a spiky crown of dark violet leaves and long thorns.',
    face: FACE,
    details: [
      'a narrow white linen ruff with sharp points round the neck',
      'three long dark thorns, one below the other, on the back of the trunk',
      'three round dark blue sloe berries in the crown',
    ],
    moves: { point: 1, yawn: 1, gasp: 1, nod: 1 },
    moods: ['sharp', 'triumphant', 'shocked'],
  },
  sallow: {
    words:
      'It is a living weeping willow, a soft and tearful old gentleman with his face in the light brown bark of the trunk and long pale green branches of narrow leaves that hang down round the head.',
    face: FACE,
    details: ['a short cape of curly cream-white sheepskin round the shoulders'],
    moves: { lean: 1, weep: 1, yawn: 1, gasp: 1 },
    moods: ['weeping', 'weeping-hard', 'dry'],
  },
  rowan: {
    words:
      'It is a living young rowan tree, a slim and polite constable with his face in the smooth light brown bark of the trunk and a round crown of feathery green leaves.',
    face: FACE,
    details: [
      'four clusters of small red berries in the crown',
      'a blue cap on the top of the crown with a short black peak and one round brass badge on its front',
      'one broad blue sash across the trunk from the left shoulder down to the right hip with one round brass buckle on it',
    ],
    moves: { walk: 4, bowed: 1, 'goes-down': 2, point: 1, wave: 2 },
    moods: ['official', 'alarmed'],
  },
  elder: {
    words:
      'It is a living elder tree, a very old and drowsy gentleman with his face in the grey bark of the trunk and a thin crown of grey-green leaves.',
    face: [...FACE, 'a long white pointed beard that reaches down to the middle of the trunk'],
    details: ['five flat clusters of tiny white flowers in the crown'],
    moves: { doze: 1, 'long-yawn': 1, nod: 1 },
    moods: ['bored', 'thrilled'],
  },
  beech: {
    words:
      'It is a living copper beech, a stout and polite gentleman with his face in the smooth grey bark of the trunk and a round crown of copper-red leaves.',
    face: FACE,
    moves: { bowing: 1, sleep: 1 },
  },
  birch: {
    words:
      'It is a living birch tree, a slim and polite gentleman with his face in the cool silver-white bark of the trunk and long thin branches of small light green leaves that hang down round the head.',
    face: FACE,
    details: ['a few short black marks across the silver-white bark'],
    moves: { bowing: 1, sleep: 1 },
  },
};

/** What the painter is asked for: the drawn look of the game, every position a whole picture of its own. */
export const plan: ArtPlan = {
  folder: 'art/film',
  out: 'public/art/film',
  cut: 'src/show/film.json',
  style:
    'a rich hand-painted gouache painting from a classic animated film of the 1990s, painterly brushwork, clear readable shapes, fine texture and detail',
  light: 'warm late-afternoon light from the left with deep cool shadows',
  feelings: {
    startled: 'startled, with wide open eyes, brows high up and a small round mouth',
    sleepy: 'very sleepy, with heavy half-shut lids and a slack mouth',
    smug: 'smug and pleased with himself, with half-shut eyes, raised brows and a small smile',
    offended: 'deeply offended, with brows pulled down, a hard look and pressed lips',
    pleading: 'pleading, with large wide open eyes, the inner ends of the brows raised and the corners of the mouth down',
    outraged: 'outraged, with wide open eyes, brows pulled down hard and the corners of the mouth down',
    frosty: 'cold and offended, with half-shut eyes, raised brows and a small tight mouth',
    gracious: 'gracious, with half-shut eyes, raised brows and a small polite smile',
    shocked: 'shocked, with wide open eyes, brows high up and a round open mouth',
    grave: 'grave and worried, with lowered brows and the corners of the mouth down',
    moved: 'deeply moved, with wet half-shut eyes, the inner ends of the brows raised and a trembling smile',
    open: 'kind and pleased, with open eyes and a warm smile',
    bored: 'bored, with half-shut eyes and the corners of the mouth down',
    thrilled: 'thrilled, with wide open shining eyes, brows high up and a broad grin',
    pained: 'pained, with half-shut eyes, the inner ends of the brows raised and the corners of the mouth down',
    reverent: 'reverent, with shut eyes and brows high up',
    sharp: 'sharp and hostile, with narrow eyes, brows pulled down and a thin mouth',
    triumphant: 'triumphant, with one raised brow and a broad mean grin',
    weeping: 'weeping, with wet half-shut eyes, one tear on the cheek, the inner ends of the brows raised and the corners of the mouth down',
    'weeping-hard': 'weeping loudly, with eyes pressed shut, tears on both cheeks and a wide open mouth',
    dry: 'amazed that the tears have stopped, with wide open dry eyes and raised brows',
    official: 'official, with open eyes, raised brows and a firm shut mouth',
    alarmed: 'alarmed, with wide open eyes, worried brows and a half open mouth',
  },
  figures: {
    climb: climb('free'),
    post: climb('post'),
    ...Object.fromEntries((Object.keys(TREES) as TreeName[]).map((name) => [name, tree(name)])),
  },
  films: {
    climb: {
      words:
        'It is a proud and vain young gentleman of the eighteenth century in a long blue wool coat that reaches to the knees, ochre knee breeches, white stockings and dark brown leather shoes.',
      details: [
        'smooth chestnut hair combed back and tied at the neck with one black ribbon',
        'four brass buttons in a row on the front edge of the coat',
        'a golden yellow waistcoat with small buttons where the coat stands open',
        'a white linen cravat with two short ends at the throat',
        'one thick twisted rope tied tightly round the waist over the coat, with one big knot in front and one short end hanging from the knot',
        'on each side of the coat, below the rope, one pocket with a light blue flap with three small brass buttons',
        'at the end of each sleeve a wide turned-back light blue cuff with three small brass buttons in a row',
        'a blue garter under each knee',
        'one square brass buckle on each shoe',
      ],
      face: [
        'a long pointed nose',
        'a long strong chin',
        EYES,
        'a smooth clean-shaven young face',
      ],
      moves: {
        walk: 8,
        run: 6,
        lie: 1,
        rise: 1,
        pull: 1,
        reach: 1,
        jump: 3,
        hook: 1,
        climb: 2,
        cling: 1,
        bow: 1,
        'bow-deep': 1,
        yawn: 1,
        give: 1,
        tip: 1,
      },
      moods: ['startled', 'sleepy', 'smug', 'offended', 'pleading', 'proud'],
      mouths: ['a', 'o'],
      sides: { front: 0, back: 0 },
    },
    ...Object.fromEntries(
      Object.entries(people).map(([name, one]) => [
        name,
        // Whoever has moods also speaks.
        { made: BARK, sides: { front: 0, back: 0 }, ...(one.moods && { mouths: ['a', 'o'] }), ...one },
      ]),
    ),
  },
};
