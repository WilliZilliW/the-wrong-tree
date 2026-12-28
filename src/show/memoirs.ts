import type { JournalPage } from '../engine/play';
import type { State } from '../game/state';

/** What he writes about it afterwards. It is not always what the player has just seen. */
export function memoirs({ flags }: State): JournalPage {
  const { act, insulted, hook, heard, stones, yawn, cake, note, bowed } = flags;
  const paragraphs = [
    'I descended into the interior of the Earth in good order, and landed beside an eagle.',
  ];
  if (!insulted && act === 'meadow')
    paragraphs.push('I was received by a bull, who took charge of my rope. We are still discussing it.');
  if (insulted) paragraphs.push('I subdued a wild bull with nothing but my bare hands and a cake.');
  if (hook === 'carried' && act === 'meadow')
    paragraphs.push('The eagle was kind enough to look after my boat-hook.');
  if (hook === 'exhibit' || act !== 'meadow')
    paragraphs.push(
      'I then paid my respects to a lady of rank. She was taller than I had expected, and I had expected a tree.',
    );
  if (act !== 'meadow')
    paragraphs.push(
      'The town invited me to its court of law, where I was given a place of my own, with a railing.',
    );
  if (heard && act === 'trial')
    paragraphs.push('My answers were so good that they came as a shock. I have agreed to space them out.');
  if (yawn !== 'none')
    paragraphs.push(
      'An old gentleman listened to my adventures with his mouth open. He was visibly moved. Mostly in the jaw.',
    );
  if (bowed) paragraphs.push('I had a contest of courtesy with a constable. He won, and is still winning.');
  if (cake === 'eaten')
    paragraphs.push('I made a long and powerful speech. My jaws were closed at the time.');
  if (note === 'filed')
    paragraphs.push('My written statement was read aloud three times. It was too deep for words.');
  if (act === 'trial' && stones > 0)
    paragraphs.push(
      stones === 1
        ? 'One question has been settled to general satisfaction.'
        : 'Two questions have been settled. The third is nervous.',
    );
  if (act === 'acquitted')
    paragraphs.push('I was acquitted. The judge took off her blanket, which I am told is a great deal.');
  if (act === 'hired' || act === 'over')
    paragraphs.push(
      'I was acquitted, and offered a post. To be exact, my legs were. I negotiated, and was allowed to come with them.',
    );
  if (act === 'over') paragraphs.push('I left town at a dignified pace. The bull set it.');
  return {
    title: 'The Memoirs of Nicholas Climb',
    paragraphs,
    footer: 'He wrote the page. In the margin he was honest.',
  };
}
