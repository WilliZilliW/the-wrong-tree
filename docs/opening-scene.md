# The opening scene: plan

**Status: approved by the maker on 28 December 2026.** Change the plan here first, then the code. What came out differently is under [As built](#as-built).

Line numbers (l. 568) refer to `docs/source/holberg-klim-1845-en.txt`, and those with fi (fi l. 770) to `docs/source/holberg-klim-1884-fi.txt`. **[ours]** marks what the book does not have. Rule numbers (P1, S2) refer to `src/engine/docs/game-design.md`. Sample lines show the tone and are not final.

## In one paragraph

Nicholas Climb wakes in a meadow inside the Earth with a bull standing on the other end of his rope. He climbs the nearest tree. She is Lady Holm, the Bailiff's wife, and nobody has introduced them. In court every quick answer proves him a fool, whatever it says. So he learns to be slow: he borrows a yawn, glues his jaws together with cake and hands in a very heavy sheet of blank paper. The same silly answers now count as wisdom, and his head is acquitted. Then he walks ten steps to deliver a letter, which is the fastest thing anyone has ever seen, and his legs are sentenced to the postal service.

## The backwards logic

**In this land slow is wise and quick is stupid. What is said does not matter, only how long it took.**

- The player meets it as an insult, understands it as a rule and then exploits it.
- The joke behind it: the hero is proud of his quick head and his diploma. Neither is worth anything. He is saved by pretending to be slow, and hired for his legs.
- The rule is the book's own and is explained at the trial: whoever sees at once what is meant is thought to lack judgment (fi l. 766-778, left out of the English). The judge is admired because she hardly believes that she has understood anything before she has heard it three or four times (fi l. 808-811). The insult comes back months later in his certificate (l. 816-832).
- In the book he has no common language with the trees at the trial (l. 591-595) and only looks on. Here everyone understands everyone from the start, so that he can talk himself into trouble **[ours]**.

**The charge** is climbing a lady without an introduction. The book's own charge is never used, hinted at or joked about. Lady Holm is angry about manners and nothing else, and the joke is always on him.

## Places

Three pictures. The first is used twice.

| Place | From the book | What is there |
|---|---|---|
| **The meadow**, sunrise. The sun is small and the sky curves upwards into land | l. 564-580 | The bull, the rope, the eagle he landed on with the boat-hook still in it, the cake that came down after him, Lady Holm asleep on her feet, two other trees who step back when nobody is looking, the road to town |
| **The waiting room** of the courthouse | [ours]. In the book he waits in the sheriff's house, l. 622 | Two gentlemen bowing in the doorway, Old Elder on the bench, Constable Rowan at the table of exhibits, Mr Sallow in his puddle, the notices, the door to the court |
| **The courtroom** | l. 635-662 | The judge under her blanket, twelve assessors, the clerk with his scales, Mr Sloe, Mr Sallow, Lady Holm and the Bailiff ten steps away, the bar |

The end returns to the meadow, now with a cap, a satchel and a bull with a good memory (S6).

## Characters

The trees are about as tall as a man (l. 630), so he does not vanish into a crown: he climbs a person of his own size, which is worse. All trees have a human face, bark that falls like draped cloth, roots for feet and leafy branches for arms, as in plates img15, img18 and img24.

| Who | Tree | In one line | Faces and movements |
|---|---|---|---|
| **Nicholas Climb** | none | Graduate of Copenhagen. Tells every failure as a triumph | Proud, startled, offended, pleading, mouth full, yawning. Walks, bows, points, climbs, falls, runs |
| **Lady Holm** | Lime in blossom, a bird's nest for a hat | Has never been so un-introduced in her life. Sleeps with all her branches raised, as trees do | Asleep, outraged, frosty, graciously satisfied. Slaps, turns away |
| **Bailiff Holm** | Holm oak | A man of importance who has not finished his sentence yet | Grave, shocked, moved |
| **Justice Areca** | Palm (l. 645) | Judges with a blanket over her head, so that nothing hurries her | The blanket itself: breathes, tilts, puffs. The face shows only at the verdict |
| **Mr Yew**, clerk | Yew with eleven branches (l. 921-924), here moved from the king's court | Writes eleven copies at once and weighs every document | Blank, pained, reverent. Eleven pens that write, stop and drop together |
| **Mr Sloe**, prosecutor | Blackthorn in a sheepskin (l. 653) | Hears a confession in everything | Sharp, triumphant, stunned |
| **Mr Sallow**, defence | Weeping willow in a sheepskin | Has never lost a case. None of them is finished | Weeping, weeping harder, dry (rare) |
| **Constable Rowan** | Young rowan | Guards the exhibits. Too polite to stop | Official, alarmed, bowed to the floor |
| **Old Elder** | Mossy elder | Has waited so long that he has forgotten the reason, and enjoys it | Asleep, thrilled by nothing, bored by events. The great yawn |
| **Mr Beech and Mr Birch** | | Have been bowing to each other since Tuesday | Bowed, trembling a little |
| **The bull** | | Mildly interested, then insulted | Chews, stares, jaws glued, paws the ground, charges |
| Twelve assessors, the crowd | | Murmur "Pikel-Emi" (l. 593) | Rustle, gasp, yawn one after another |

## Items

| Item | From | Used for | Afterwards |
|---|---|---|---|
| **Cake** with one bite missing | From the sky. In the book he throws it away on the way down and it goes on circling him (l. 482-488). Here it comes down a little after him | 1. On the bull. 2. Eaten in court: it glues his jaws together, which makes a long pause | Eaten |
| **Boat-hook** | In the eagle (l. 525) | Pulls down Lady Holm's lowest branch | Exhibit A. He gets it back at the end |
| **Rope** round his waist | From the start | Is the first problem. Cannot be untied | Exhibit B, "the tail". Stays round his waist |
| **Diploma** from Copenhagen | In his coat | Its front harms him. Its blank back becomes the note | Filed in eleven copies, blank side up |
| **A yawn**, unused | Caught from Old Elder | Yawned in court | Goes along the row of assessors and is gone |
| **A weighty note** | The blank back of the diploma, soaked with Mr Sallow's tears | Handed to the clerk | Read aloud three times, in silence |
| **Letter of introduction** | From the clerk after the verdict | Handed to Lady Holm | Delivered |
| **Cap and satchel** | From the court | The job | Carried into the next chapter |

## How the puzzles depend on each other

```mermaid
flowchart TD
  START([He wakes]) --> ROPE[The bull stands on the rope]
  START --> PICK[Pick up the cake that came down after him]
  START --> HOOK[Pull the boat-hook out of the eagle]
  ROPE --> CAKE[Give the bull the cake: rope free, bull insulted]
  PICK --> CAKE
  CAKE --> CLIMB{{Hook the nearest tree and climb}}
  HOOK --> CLIMB
  CLIMB --> COURT1[First answer in court is too quick]
  COURT1 --> RIPE{{Sent to the waiting room to ripen}}
  RIPE --> BORE[Bore Old Elder with an exciting story]
  BORE --> YAWN[A yawn]
  RIPE --> BOW[Bow to the constable]
  BOW --> CAKE2[Take back the cake]
  CAKE2 --> PAUSE[A long pause]
  RIPE --> TURN[Turn the diploma over]
  TURN --> WEEP[Move Mr Sallow to tears]
  WEEP --> NOTE[A weighty note]
  YAWN --> THREE{{Three slow answers: the scales tip}}
  PAUSE --> THREE
  NOTE --> THREE
  THREE --> LETTER[Letter of introduction]
  LETTER --> WALK{{Carry it ten steps to Lady Holm}}
  WALK --> END([Messenger. The bull remembers])
```

- Two small tasks, a bottleneck, three independent tasks, a bottleneck, one easy finish (S2, S4).
- The three ways to stall can be found and used in any order. He can go back to court with only one, use it, and come back for the others.
- Nothing can be lost. A quick answer costs nothing, and every item stays until it has done its work (S3). A test plays every order of actions.

## The court

### What the player sees

The judge asks three questions. Each one stays open until it has a slow answer.

1. What is your name?
2. Why did you climb Lady Holm?
3. Had you been introduced?

Under every question are the same three or four answers, all of them jokes. **The answers never change. Only the time before them does.**

| | A quick answer | The same answer after a stall |
|---|---|---|
| Mr Yew | lays a dry leaf on the scales. Nothing moves | lays a stone on the scales. They sink with a thump |
| The court | gasps, rustles, shades its eyes | goes quiet, nods, one assessor has to sit down deeper |
| Mr Sloe | turns the words into a new crime | cannot find anything to say |
| The result | the question is asked again | the question is closed |

The scales are the progress bar: three stones and they tip (P6, P11).

### How a quick answer turns against him

| Answer | Quick | After a stall |
|---|---|---|
| "Climb. Nicholas Climb." | Sloe: "The accused is still making threats." | Areca: "He has considered it, and he *is* it." |
| "Because of the bull." | Sloe: "He names an accomplice." | Assessor: "There is a great deal in that." |
| "I took her for a tree." | Lady Holm: "I *am* a tree." | Areca: "He took her for a tree. And he was right." |
| "There was no time." | Areca: "No time? Where had you left it?" | Areca: "There was no time. I have often suspected it." |
| [Say nothing.] | He lasts two seconds. "Yes! No. What was the question?" | |

"Say nothing" is the obvious solution, so it must be there from the start and fail for a reason that points onward (P4): he cannot keep his mouth shut. Something has to do it for him.

### The first round

He cannot win it, and it is over quickly. After his first answer Mr Sallow whispers what went wrong. The door to the waiting room is open from then on. After the third quick answer the judge sends him there herself: "Let him ripen." Later visits end in the same way, with other words.

### The three ways to stall

No stall is a real wait. Each is one click, and a second click skips its show (P14, I4).

**1. The yawn** (understanding a person)

- Yawns are catching. Old Elder yawns when he is bored, but nothing bores him: silence thrills him, and he is on volume four of *The History of a Stone*. What bores him is events.
- Solution: tell him about the fall through the Earth, the comet and the eagle. He yawns for a full minute. Nicholas catches it and clenches his teeth.
- Clues: Constable Rowan says that Elder "left the theatre when something happened". The title of his book. Mr Sallow speaks of an advocate who once yawned in a murder trial, "and the court rose".
- Other things to tell him: the diploma's list of Latin subjects (enchanted: "Slower"), the weather ("What about it?" He grips the bench).
- In court: the yawn goes along all twelve assessors, one after another, and at last the blanket puffs.

**2. The long pause** (watching, then using a custom)

- The cake silenced the bull. It will silence him too. But it is on the table as Exhibit C, and Constable Rowan is watching.
- Solution: bow to the constable. He has to bow back, lower, and whoever rises first is no gentleman. Nicholas rises after two seconds. The constable will be down there until Thursday. Take the cake, and in court eat it.
- Clues for the cake: the bull's jaws. The label: "Three experts have examined it. One of them tasted it. He has not said a word since." Clues for the bow: Mr Beech and Mr Birch in the doorway. The notice on bowing.
- Obvious tries: just take it ("That is evidence, sir. So are you."), ask for it (a form, nine months), use the boat-hook (Exhibit A).

**3. The pointless note** (changing a thing)

- The court admires a document that carries weight and leaves something to the reader. The clerk really does weigh them.
- Solution: turn the diploma over. The back is blank. Show it to Mr Sallow, who has never read anything so restrained. His tears make it heavy.
- Clues: the clerk hands back the diploma, "Too light". Mr Sallow says that his briefs always carry weight, "it is the damp", and stands in a puddle.
- Obvious tries: the front to the clerk ("Finished in two years. We shall not hold it against him"), the front to Mr Sallow (nothing dries a lawyer like Latin), the dry blank side to the clerk ("Promising. But light").
- In court: Mr Yew reads the blank page aloud. Three times, as the custom is (l. 657).

### The verdict

The judge takes off the blanket. A person this slow, she reasons, would never have climbed a lady without an introduction. So there must be an introduction, and it is only late. Mr Yew writes it, eleven copies at once. The post will bring it to Lady Holm, who stands ten steps away, by Thursday.

The player hands it over himself. Nobody has ever seen anything like it. The head is acquitted. The legs are sentenced to the postal service for life, and the head may go with them.

## Two easy puzzles at the beginning

**The rope.** He cannot run, climb or leave: the rope goes tight, and the bull is standing on it. The knot cannot be undone ("Four men of Bergen tied it, and they were paid by the knot"). Pulling the rope only earns a look. The cake makes the bull step back in disgust, gives him the cake back, and turns mild interest into a grievance.

**The nearest tree.** The two other trees are further away every time he looks (the first sign that they are people). Only the one who is asleep stays where she is. She is no taller than he is, but she sleeps with her branches raised, and there is nothing below them to hold on to. The boat-hook brings one down.

The bull never hurts anyone. It comes closer when the player acts, never by a clock, and stops at the end of its patience.

## Fifteen sample lines

1. **Waking up.** "I dreamed that our parish clerk was singing. It was not the clerk."
2. **The eagle.** "It broke my fall. I regret to say that this was mutual."
3. **The cake.** "It left me on the way down and arrived a little later. One bite is missing. I stand by the decision to stop there."
4. **The knot.** "Four men of Bergen tied it, and they were paid by the knot."
5. **A tree that has stepped back.** "It was nearer a moment ago. I must be more tired than I thought."
6. **The arrest.** "Climb. Nicholas Climb." / A voice in the crowd: "He says it quite openly."
7. **Notice in the waiting room.** "Persons in a hurry are asked to wait in the other room. There is no other room."
8. **Mr Sallow.** "I have never lost a case, Mr Climb. None of them is finished."
9. **Exhibit C.** "Three experts have examined it. One of them tasted it. He has not said a word since."
10. **The gentlemen in the doorway.** "They have been bowing since Tuesday. Neither wishes to be the one who stopped being polite."
11. **Old Elder.** "You fell through the Earth, became a comet and fought an eagle." (He yawns.) "And then, I suppose, something *else* happened."
12. **In court.** "There was no time." / Justice Areca: "No time? Where had you left it?"
13. **The same answer after a stall.** "Because of the bull." / First assessor: "I must sit down." / Second: "You are sitting." / First: "Further."
14. **The diploma.** Mr Yew: "It says that he finished in two years. We shall not hold it against him. He was young."
15. **The verdict.** "The head is acquitted. The legs are sentenced to the postal service for life. The head may accompany them, if it wishes."

## To-do list and hints

- **The current goal** is always on the screen, in one line. The whole list is one click away, with finished ones crossed out: *Get away from the bull. Find out what I have done. Answer the judge without sounding quick (a yawn, a pause, a note). Deliver the introduction.*
- **The journal is his memoirs.** He writes down what happened as he wishes it had: "I subdued a bull with pastry." The hints are in the margin, "where I am honest" (H5).
- **Example**, topic "The court takes me for a fool": 1. "It was not what I said. I said it very well." 2. "They admire anything that takes a long time." 3. "I should put something slow in front of my answer. Mr Sallow has ideas about what." 4. Answer: "Yawn, eat the cake or hand in a heavy note first, and only then answer the judge."

## What the engine lacks

Read from the code of v0.1.0. It already has rooms and close-ups, hotspots, items, conversations, a journal with hints, saves, settings, sound with captions, changing the look with a button, and a test that plays every order of actions.

| # | Missing | What is needed |
|---|---|---|
| 1 | **Layers.** A picture is one flat image | Back, middle and front with transparency and depth. Figures can stand between them. Parts can sway |
| 2 | **Figures.** There are none | Puppets made of parts with joints, or of drawn frames. Place, size, direction, pose. A look brings its own drawings, the rules stay the same |
| 3 | **Walking** | A floor area, a way round obstacles, smaller further away, a place to stand for each hotspot. A click skips the walk and a double click on an exit goes there at once (I4). With "Still picture" a short fade instead |
| 4 | **Faces and gestures** | A line can carry a mood. The mouth moves while the text is there, eyes blink, others react. Single gestures by name: bow, yawn, slap |
| 5 | **Hotspots on figures** | An area that follows a figure |
| 6 | **Goal line and to-do list** | Now there are only a journal page and hints |
| 7 | **An item on another item** | Now items work only on hotspots |
| 8 | **Answers already tried** | Shown dimmer, so that trying them all is easy |
| 9 | **Settings that fit the game** | "Gentler scares" is written into the settings of every game. A game must be able to choose |
| 10 | **The browser checks outside a Mac** | On Linux they stop when the empty browser profile is removed, before any result is printed |

Rules for the change:

- It becomes `v0.2.0`. Everything new is optional, so a game that does not ask for it works as before.
- Every new part gets a place in the test room and a check, with nothing from any game in it.
- Before the version is tagged, `a-hundred-years-of-night` must pass its tests and its play-through with it.

## Order of work

1. **Engine v0.2.0.** The list above.
2. **Playable with placeholder art.** Rules first, with the test of every order. Then simple figures and rooms. Played through in the browser with the mouse and with the keyboard only.
3. **Humour.** Every item on every hotspot and on every other item, by a table so that none is forgotten. Goals and hints. Read aloud and cut.
4. **Style test.** The same scene in three looks, changed with a button.

## Style test: what is known now

- **The 1845 plates look like lithographs, not engravings.** They have the grain of chalk on stone, not lines cut in copper. A collage has to keep to one kind of print, or the figures will not belong together.
- They are big enough for figures. A figure in img15 is about 700 pixels tall, and the stage is 1080. On a sharper screen it will look softer. Backgrounds must come from elsewhere.
- The open collections of the Rijksmuseum and the Internet Archive can be reached from the working environment. Wikimedia Commons limits requests now and then.
- **The biggest risk: there is no image generator in use.** The storybook and the drawn animation are drawn by code. The drawn animation suits that well. Painting is harder, and it may fall short of what the plan asks for. If it does, that is said plainly and not hidden.
- Every source image gets a line in `CREDITS.md` with address, collection and licence before it is used.

## What carries over to later chapters

| What | Later |
|---|---|
| The diploma is filed blank side up | It is famous for its back. He can never explain |
| Lady Holm has been introduced | An ally, as long as he is formal |
| The bull | Remembers the cake |
| The rope | Still round his waist. The trees think it is a tail |
| The constable | Is he still bowing? |

## As built

Where the scene differs from the plan above, and why.

- **Old Elder** is a story in three steps, not one line. Every time the player chooses what he tells next, and only the biggest event each time (the fall, the comet, the eagle) bores him all the way to a yawn. Anything uneventful delights him, and the story starts again.
- **The bow** has three depths. A nod and a bow earn a deeper one in return. Only a bow all the way to the floor makes the constable stay there.
- **The note** can also be made with the puddle: a wet page is a wet page. It is the same solution by another way (S2).
- **"One moment, please."** is a fifth answer in court. It leaves the conversation, so that the player can use something without having to answer first.
- **The ends of the scene** are two more views: the meadow with the bull who has not forgotten (`road`), and the road out of town with a signpost and Constable Rowan (`end`). The picture of the road is new, so there are four pictures and not three.
- **The sun** hangs in the middle of the land overhead and has a face in the engraved look.
- **The engine** went to v0.4.0: a face made of a whole print needs lids and lips of its own for every expression (v0.3.0), hurried clicks give no answer that has not been seen (v0.3.1), and what happens to carried things is seen in the inventory, where only things that are meant for each other can be used on each other (v0.4.0), and v0.5.0 has what players know from other adventures: recordings instead of calculated sounds, music that changes with the story, a last page with the credits, words for what is heard, steps for whoever makes a noise, and settings for how long a text stays. v0.6.0 tells the painter with every expression what a face has, cuts whoever is painted cleanly out of the paper, and lets scenes last as long as they should on a slow computer.
- **The storybook look** is painted after all: a free model runs on our own computer and paints over our drawings. See `CREDITS.md` and `art/painted/paint.py`.
- **Three answers or more** stand in two columns, so that they do not cover the faces of those who are talking.
- **What a text says has happened is seen.** The cake has one bite, then the bull's as well, and on the table of exhibits also that of the expert who tasted it, in the scene and in the pocket.
- **Two carried things** can be used on each other only if they are meant to be, and in this scene none are: everything is solved on a place or a person. A click on another thing takes that one in the hand. There were jokes for every pair at first, but they promised something that never came of it. Decided by the maker on 28 December 2026.
- **The sounds** are recordings by real people, chosen in `art/sounds.ts`. They follow the logic of the land: trees creak instead of rustling their clothes, nobody hears a tree walk, and only the hero and the bull have feet that make a noise. Music begins when the bull has been insulted, not before. In court it is stiff and quiet, and on the road it is in a hurry. A model that listens put the recordings in order, and no person has gone through them yet.
- **The last page** tells what became of everybody. It can be shut, because the signpost and the constable still have something to say.
- **The looks** were compared in [style-test.md](style-test.md).
