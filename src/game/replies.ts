import type { Reply } from '../engine/core/types';
import {
  BAILIFF,
  CLERK,
  ELDER,
  FIRST,
  isRoped,
  JUDGE,
  KNOTS,
  type Knot,
  LADY,
  ROWAN,
  SALLOW,
  SECOND,
  SLOE,
  type State,
  type T,
  tied,
} from './state';

/**
 * What is said about everything that solves nothing. A wrong idea has earned an answer of its own, so there is one for
 * every pair that can come up, and a test finds those that are missing. A good idea that comes too early or goes to the
 * wrong person gets a push in the right direction.
 */
type Answer = Reply | ((state: State) => Reply);
type Answers = Record<string, Answer>;

const by = (speaker: string, text: string, mood?: string) => ({ speaker, text, ...(mood && { mood }) });

const meadow: Record<string, Answers> = {
  sun: {
    rope: 'I could lasso the sun. And then? One would have to keep it somewhere.',
    diploma: 'I hold my diploma up to the light. It turns out to be thinner than I was told.',
    blank:
      'Against the sun the blank side says something after all. It is the Latin, backwards. It has not improved.',
    cake: 'I compare them. The sun is round, warm and out of reach. The cake is round.',
    hook: 'Some miles too short. And then one would be responsible for the evenings.',
  },
  land: {
    rope: 'If I threw it high enough, it would fall *up*. Then they would have a rope over there, and I would have a story.',
    diploma: 'I hold it up, so that they can read it over there. A cow looks up. Or down.',
    blank: 'I hold up the blank side. They now know exactly as much about me as before.',
    cake: 'If I dropped it upwards, it would go through somebody’s roof. We have only just met.',
    hook: 'To reach that far, I should need a longer hook or a smaller country.',
  },
  road: {
    rope: 'The road is already fastened at both ends.',
    diploma: 'I show the road my diploma. It goes on without comment.',
    blank: 'I could draw a map on it. So far it would be a map of a bull.',
    cake: 'One could pave with it. The cake would outlast the road.',
    hook: 'I try to pull the town nearer. It is a very settled town.',
  },
  trees: {
    rope: 'I swing the rope. The trees look at it, and then at each other. I must have imagined the second part.',
    diploma: 'I read it aloud to them. One of them drops a leaf. I take it as applause.',
    blank: 'I show them the blank side. They seem to prefer it.',
    cake: 'I offer them cake. They rustle politely, like people who have just eaten.',
    hook: 'I reach for a branch, and the branch is suddenly further up. It must be the wind. There is no wind.',
  },
  lady: {
    diploma: 'I show the tree my diploma. She does not look impressed. *It.* It does not look impressed.',
    blank: 'There is nothing on it, and the tree has nothing to say either. We are even.',
    cake: 'I stand on the cake. It takes my weight without a mark. I am now one cake taller, and still an arm too short.',
  },
  bull: {
    rope: (state) =>
      tied(state)
        ? 'He has one end and I have the other. It is the only thing we have in common.'
        : 'I could tie him up. But I have seen what he does with the other end of things.',
    diploma: 'I read him the part about distinction. He moves his ears. My uncle did less.',
    blank: 'I hold out the blank side. He has nothing against it. He has something against *me*.',
    hook: 'I poke him politely with the boat-hook. He looks at it. He looks at me. I take it back and thank him.',
  },
  'rope-end': {
    rope: 'I already have a rope. What I lack is the rest of it.',
    diploma: 'I try to loosen the knot with a corner of my diploma. Learning bends.',
    blank: 'I try the knot with the blank side. Ignorance bends just as easily.',
    cake: 'I saw at the rope with the edge of the cake. The rope is winning, but it has begun to worry.',
    hook: 'I put the hook under the knot and lift. The knot comes up, and I come with it.',
  },
  cake: {
    rope: 'I could lower myself down to it on the rope. It is lying on flat ground, but one likes to do things properly.',
    diploma: 'I could spread out my diploma as a napkin. One keeps up certain standards, even in a meadow.',
    blank: 'A clean plate. My mother would be touched. Then she would ask about the rest of me.',
    hook: 'I could fish for it with the boat-hook. But it is lying right beside me. There are limits.',
  },
  hook: {
    rope: 'I tie the rope to the boat-hook, and then I untie it again. The eagle has been through enough.',
    diploma: 'I show the eagle proof of my education. It comes a little late for both of us.',
    blank: 'One ought to have let the eagle leave a note. It would have been short.',
    cake: [
      'I hang the cake on the pole. It looks like the sign of a very bad inn.',
      'I take it down before somebody asks for a room.',
    ],
  },
  eagle: {
    rope: 'I could tie it up. It does not seem to be planning anything.',
    diploma: 'I read it a few words of Latin. It is the nearest thing to a funeral that I can offer.',
    blank:
      'I lay the page over it for a moment. It looks tidier. Then I take it back. I may need it when I am less dead.',
    cake: 'I offer it the cake. Then I think better of it. It has suffered enough.',
    hook: 'They have met. I do not wish to bring up old matters.',
  },
  me: {
    rope: 'I am already wearing it. One rope is a fashion. Two would be luggage.',
    diploma: 'I look at my diploma and feel two inches taller. The tree is taller than that.',
    blank: 'I look at the blank side and feel much as I did in my second year.',
    hook: 'I scratch my back with it. There. Something has gone according to plan today.',
  },
};

const court: Record<string, Answers> = {
  judge: {
    rope: by(JUDGE, 'Is he wagging it? One would like to know what he means by that.'),
    diploma: [
      by(JUDGE, 'Is it heavy?'),
      'I say that it is Latin.',
      by(JUDGE, 'Then give it to Mr Yew. He has the scales for it.'),
    ],
    blank: by(
      JUDGE,
      'I cannot see it, and still I feel that there is nothing on it. How restful. Show it to Mr Yew.',
    ),
    cake: 'I hold it up to the blanket. The blanket leans forward, sniffs, and leans back again.',
    note: [by(JUDGE, 'Something is dripping.'), 'It ought to be weighed, and she has no scales. Mr Yew has.'],
  },
  assessors: {
    rope: 'I swing the end of the rope at them. Twelve assessors write down “wags”.',
    diploma: 'It goes along the bench and comes back with twelve thumbprints and a sigh.',
    blank: 'They pass it from hand to hand. The ninth one laughs, and will not say why.',
    cake: 'One cake and twelve assessors. That is how wars begin, and I am already on trial.',
    note: [
      by(FIRST, 'I should like to hear it read.'),
      by(SECOND, 'Mr Yew reads. We only listen. It is quite enough.'),
    ],
  },
  clerk: {
    rope: by(CLERK, 'Exhibit B is filed under the accused. Kindly leave it where it is.', 'pained'),
    cake: [
      by(CLERK, 'Is it a document?'),
      'I say that it is not.',
      by(CLERK, 'A pity. It has the weight.', 'reverent'),
    ],
  },
  scales: {
    rope: 'I lay the end of the rope on the scales. The rest is tied to me, and Mr Yew begins to write “about eleven stone”.',
    cake: ['The scales go down with a bang.', by(CLERK, 'Heavy. But what does it *say*?', 'pained')],
  },
  sloe: {
    rope: by(SLOE, 'He is *showing* us the tail! Write down that he is proud of it.', 'triumphant'),
    diploma: by(
      SLOE,
      'He is learned as well! So he could have known better in *two* languages.',
      'triumphant',
    ),
    blank: by(SLOE, 'A blank page! And what has he done with the rest of it?', 'sharp'),
    cake: by(SLOE, 'He is bribing me with the evidence! And it is not even fresh.', 'triumphant'),
    note: by(SLOE, 'It is *weeping*! What have you done to it?', 'sharp'),
  },
  sallow: {
    rope: by(SALLOW, 'Do not wag it, Mr Climb. They will say that you are pleased.', 'weeping'),
    diploma: by(
      SALLOW,
      'Not in here, Mr Climb. If I stop weeping, they will think that we have a case.',
      'weeping',
    ),
    blank: by(
      SALLOW,
      'How moving. But not in here, they have just polished the floor. Come to me in the waiting room.',
      'weeping',
    ),
    cake: by(SALLOW, 'I could not eat a thing. I have not been able to since my first case.', 'weeping'),
    note: by(
      SALLOW,
      'I can hardly look at it. It is the best thing that I have ever ruined.',
      'weeping-hard',
    ),
  },
  lady: {
    rope: by(LADY, 'Kindly keep your tail to yourself, sir.', 'frosty'),
    diploma: by(LADY, 'I do not read strangers.', 'frosty'),
    blank: by(LADY, 'There is nothing on it. It is the first tactful thing that he has done.', 'frosty'),
    cake: by(
      LADY,
      'From a person to whom I have not been introduced? One might as well eat *outdoors*.',
      'outraged',
    ),
    note: by(LADY, 'He is handing me something *wet*. Holm. Holm!', 'outraged'),
  },
  bailiff: {
    rope: [
      by(BAILIFF, 'A fine tail, if I may say so, speaking as a man who', 'grave'),
      'I wait. That was all of it.',
    ],
    diploma: [
      by(BAILIFF, 'Ah, a document. In my day a document', 'grave'),
      'He gives it back. It may take him some years.',
    ],
    blank: by(BAILIFF, 'I have read it with great interest, and should only like to add', 'grave'),
    cake: by(BAILIFF, 'Cake? In the middle of the week, and without so much as a', 'alarmed'),
    note: by(BAILIFF, 'How heavy it is. I was saying to my wife only last April that', 'moved'),
  },
  exit: {
    rope: 'I could tie the door shut. We should all be late, and they would make me mayor.',
    diploma: 'I try the lock with my diploma. It was not locked. Nobody has ever left here in a hurry.',
    blank: '“Back soon.” No. Somebody would take it as a threat.',
    cake: 'I could prop the door open with the cake. Then there would be a draught, and they write those down.',
    note: 'If I hung it on the door, nobody would be able to open it again.',
    yawn: 'I yawn at the door? It opens wider than I do. One should know when one is beaten.',
  },
  me: {
    rope: 'I let it hang. A tail is innocent until somebody pulls it.',
    diploma: 'I check it once more. I am still a graduate. It does not seem to be helping.',
    blank: 'I hold it in front of my face. For a moment I am the most sensible person in the room.',
    note: 'If I put it in my pocket, my breeches will come down. I have been accused of enough.',
  },
};

/** The trial is over, and only the post is slow. */
const acquitted: Record<string, Answers> = {
  judge: {
    letter: by(JUDGE, 'It is not for me, Mr Climb. We have met. It took all day.', 'open'),
    rope: by(JUDGE, 'A handsome tail. I had pictured it longer.', 'open'),
  },
  assessors: {
    letter: [
      by(FIRST, 'It is from Mr Yew.'),
      by(SECOND, 'But he is sitting over *there*. How far it must have come.'),
    ],
    rope: [by(FIRST, 'He may keep the tail.'), by(SECOND, 'It suits him. One sees that now.')],
  },
  clerk: {
    letter: by(
      CLERK,
      'It has already been sent, sir. What you are holding is how far it has come.',
      'pained',
    ),
    rope: by(CLERK, 'Exhibit B has been acquitted. I have moved it to “relatives”.', 'reverent'),
  },
  scales: {
    letter: 'It weighs next to nothing. They have allowed three days for it.',
    rope: 'They have already fallen over. One does not tie up somebody who is lying down.',
  },
  sloe: {
    letter: by(SLOE, 'Do not show it to me. I should only read something into it.', 'stunned'),
    rope: by(SLOE, 'It was a rope. I knew that. I *knew* that.', 'stunned'),
  },
  sallow: {
    letter: by(
      SALLOW,
      'A letter that is going to *arrive*. I do not think that I can watch.',
      'weeping-hard',
    ),
    rope: by(SALLOW, 'It never lost hope, did it. I saw it hanging there.', 'weeping'),
  },
  lady: { rope: by(LADY, 'I have decided to overlook it. One does, with tails.', 'gracious') },
  bailiff: {
    letter: [
      by(BAILIFF, 'For my wife? How kind. I shall see to it that she has it by', 'moved'),
      'I take it back before he gets to a date.',
    ],
    rope: by(
      BAILIFF,
      'I have grown quite fond of that tail, and should like to say, in front of everybody,',
      'moved',
    ),
  },
  exit: {
    letter: 'The post goes out by that door, round by the north, and in again by the same door. On Thursday.',
    rope: 'There is nothing to climb down from. For once nobody is holding the other end.',
  },
  me: {
    letter: 'I introduce myself to myself. We get on at once.',
    rope: 'The tail stays on. We have been through a trial together.',
  },
};

const asleep = ({ flags }: State): boolean => flags.yawn !== 'none';

const waiting: Record<string, Answers> = {
  gentlemen: {
    rope: 'I could pull them both up at once. But then nobody would have been first, and that has never been tried.',
    diploma:
      'I hold it under their noses. They both bow to it. That is to say, they were already down there.',
    blank: ['I ask them to write down who came first.', by('Mr Beech', 'After you, sir.')],
    cake: [
      by('Mr Birch', 'You must have the first slice, sir.'),
      by('Mr Beech', 'I could not possibly.'),
      'I put it away again. The cake has until Tuesday. I have not.',
    ],
    note: 'It drips on both of them, equally. Neither wishes to be the first to mention it.',
    yawn: 'If one of them yawned, the other would have to yawn more deeply. Somebody might be swallowed.',
  },
  'notice-hurry': {
    rope: 'There is no other room. I could mark one out with the rope, and be the first to hurry in it.',
    diploma: '“Completed in two years,” it says on mine. I had better not hang them side by side.',
    blank: 'I hold an empty page beside it. The old gentleman on the bench nods. He prefers mine.',
    cake: 'I consider throwing the cake at it. A person in a hurry would.',
    note: 'Wet paper on dry paper. It would take them longer to read, and they would thank me.',
    yawn: 'I could yawn at it. But it is a notice about hurry. It would not see the point.',
  },
  'notice-bow': {
    rope: 'I could stretch a line across the doorway, so that they could see how deep they have got.',
    diploma:
      'I hang it beside the notice for a moment. Nobody bows to it. Everybody who bows is down already.',
    blank: 'I could put up a notice of my own. “Please rise.” It would be the end of everything here.',
    cake: 'I could stick the notice down with a few crumbs. It would outlast the wall.',
    note: 'The ink would run, and they would all bow to a stain.',
    yawn: 'It says nothing about yawns. Perhaps a yawn is answered with a deeper yawn. One ought to try that on a bench of judges.',
  },
  'notice-lost': {
    rope: 'I could tie a string round my finger and remember to look for it. Then I should have lost two afternoons.',
    diploma: 'I lost two years in Copenhagen. Nobody has handed them in.',
    blank: '“Found: one afternoon, somewhat used. I should like to give it back.”',
    cake: 'If there was cake that afternoon, I believe I know why it left.',
    note: 'Whoever lost it has been weeping as well, I suppose. It is that sort of town.',
    yawn: '“Found: one yawn.” No. The owner might wake up and want it.',
  },
  clock: {
    rope: 'I could tie the hand down, so that it cannot move. Somebody has got there before me, with patience.',
    diploma: 'I tell the clock that I finished in two years. It points at a chair.',
    blank: '“Out of order.” It would take that as a compliment.',
    cake: 'I compare the clock with the cake. They appear to have stopped at about the same age.',
    note: 'I hold the wet page under it. Now it looks like a water clock that has given up.',
    yawn: 'It has been asleep for years. One does not wake somebody in order to yawn at them.',
  },
  elder: {
    rope: (state) =>
      asleep(state)
        ? 'I could tie a string round his finger, so that he remembers to wake up.'
        : by(ELDER, 'A rope. Is it a long one? No, do not tell me how it ends.', 'thrilled'),
    diploma: (state) =>
      asleep(state)
        ? 'I read him a line or two, and he snores more deeply. It was the same with my examiners.'
        : by(ELDER, 'Two years, and then it was *over*? You poor boy.', 'bored'),
    blank: (state) =>
      asleep(state)
        ? [
            'I lay it on his knee as volume five. He turns the page in his sleep.',
            'I borrow it back while he is between chapters.',
          ]
        : [
            by(ELDER, 'Ah. A new volume.', 'thrilled'),
            'He reads it to the end, and asks whether there is a sequel.',
          ],
    cake: (state) =>
      asleep(state)
        ? 'I leave him a crumb for later. Then I take it back. He would have to do something about it.'
        : by(ELDER, 'I once had a piece of cake. I am still thinking about it.', 'thrilled'),
    note: (state) =>
      asleep(state)
        ? 'It would drip on him, and he would wake, and something would have *happened*. I spare him that.'
        : by(ELDER, 'It rains in this one. I skip the rain.', 'bored'),
    yawn: 'It was his to begin with. I can hardly give it back now that it is warm.',
  },
  sallow: {
    rope: by(SALLOW, 'They have called it a tail, Mr Climb. I am going to contest the length.', 'weeping'),
    cake: [by(SALLOW, 'Is it a sad cake?', 'weeping'), 'I say that it has never been anything else.'],
    note: by(SALLOW, 'No, no, keep it. There is plenty more where that came from.', 'weeping'),
    yawn: by(
      SALLOW,
      'Not here, Mr Climb! It would be wasted on me. My colleague did it in front of the *judge*.',
      'weeping',
    ),
  },
  puddle: {
    rope: 'I sound the depth with the end of the rope. Two inches, and a great deal of history.',
    cake: 'I dip the cake in it. It is the puddle that goes soft.',
    note: 'It has had enough. If it gets any heavier, I shall need a cart.',
    yawn: 'I see myself in the puddle, holding back a yawn. We both look away before it is too late.',
  },
  constable: {
    rope: by(ROWAN, 'Exhibit B, sir. If you would be so good as to lie down on the table.', 'official'),
    diploma: by(
      ROWAN,
      'It is in Latin, sir. I shall have to detain it until we know what it says.',
      'official',
    ),
    blank: by(ROWAN, 'Nothing to declare, sir. I wish that more people were like you.', 'official'),
    note: by(ROWAN, 'It is dripping, sir. Is it a confession, or is it only unhappy?', 'alarmed'),
    yawn: 'He is on duty. If he yawned, the whole town would have to go to bed.',
  },
  'constable-down': {
    rope: 'I could help him up with the rope. He would only have to start again from the beginning.',
    diploma: by(ROWAN, 'I can see the bottom edge, sir. It looks like a very good education.', 'official'),
    blank: 'I could lay it over him, so that nobody treads on him. But they would file him.',
    cake: 'I thank him for the cake. He would like to bow, and it troubles him that he already has.',
    note: by(ROWAN, 'Something is dripping on my neck, sir. Is it going to be a long speech?', 'alarmed'),
    yawn: by(ROWAN, 'Please do not make me yawn, sir. My mouth is against the floor.', 'alarmed'),
  },
  'exhibit-hook': {
    rope: 'Exhibits A and B were close once. They fell through the Earth together.',
    diploma: '“Exhibit A. The property of a graduate.” It makes neither of us look better.',
    blank: 'I could write a kinder label. “A hook. Means well.”',
    cake: 'I put the cake back beside the hook for a moment. Together they look guilty.',
    note: 'If it dripped on the iron, the iron would rust. They would keep me here until it had finished.',
    yawn: 'It is all hook and no mouth. I have nothing for it.',
  },
  'exhibit-cake': {
    rope: [
      'I throw the end of the rope round the cake.',
      by(ROWAN, 'Those are exhibits B and C, sir. They are not to meet before the trial.', 'official'),
    ],
    diploma:
      'My diploma in exchange for a cake. It is the best offer that anybody has made for it, and I am the one making it.',
    blank: 'I could leave a receipt. Then it would be theft *in writing*.',
    note: 'If anything could soften that cake, it would be this. No. Nothing is that sad.',
    yawn: 'A yawn wide enough for the whole cake. But then they would have neither, and I should have both.',
  },
  'court-door': {
    rope: 'If I tied up the handle, nobody could call me in. They would admire it, and use the other handle.',
    diploma:
      'I push it under the door, so that they can prepare themselves. It comes back stamped “Too early”.',
    blank: 'I could put up a notice. But there is so much to read here already, and nobody has finished.',
    cake: 'I knock with the cake. Somebody says “Come in”, and somebody else says “Not yet”.',
    note: 'It is much too good for a door. It ought to go to somebody who owns a pair of scales.',
    yawn: 'There are thirteen dignified persons behind that door. I shall save it until I am inside.',
  },
  me: {
    rope: 'I am told that it suits me. By a constable, and under caution.',
    diploma: 'I put it back next to my heart. One of them crackles.',
    blank: 'I study the blank side and practise looking like it.',
    note: 'I am carrying it already. My left knee has begun to complain.',
  },
};

const road: Record<string, Answers> = {
  sun: {
    hook: 'It could do with trimming, and I am in the public service now. But there is a form for it.',
    rope: 'If I tied up the sun, the post would never be late again. They would not forgive me.',
    satchel: 'Nothing for the sun today. It never writes either.',
  },
  'empty-place': {
    hook: 'There is nothing here to pull. I believe that both of us have learned something.',
    rope: 'I measure the place with the rope. I shall take the figure with me to the grave.',
    satchel: 'I could leave a letter here, in case she comes back. By Thursday, say.',
  },
  'eagle-place': {
    hook: 'I put the boat-hook back where it stood, out of respect. Then I take it again, out of experience.',
    rope: 'I could rope off the place. Then there would be a notice, and then a queue.',
    satchel: 'There is one for the eagle as well. “Kindly appear in person.”',
  },
  bull: {
    hook: 'I show him my hook. He shows me both of his.',
    rope: 'He looks at the rope and puts a hoof forward. No. We have been through that.',
    satchel: 'I ask whether he is expecting anything. He is. It is me.',
  },
  road: {
    hook: 'The hook brings most things nearer. A road has to be fetched on foot.',
    rope: 'I could tie the bull to the road. But I need the road.',
    satchel: 'The post is ready. The road is ready. My legs left some time ago.',
  },
  me: {
    hook: 'A postman with a hook. People will open their doors at once, or never.',
    rope: 'The rope goes with the uniform. They have entered it as “tail, regulation”.',
    satchel: 'I tighten the strap. Eleven letters, and not one of them is for me.',
  },
};

const end: Record<string, Answers> = {
  signpost: {
    hook: 'I hung it on the signpost on my way past. It pointed straight down. I have been there.',
    rope: 'One could tie oneself to the post and be delivered. It would be slower, and they would like it.',
    satchel:
      '“To the Other Lands.” All my letters say the same thing. Nobody has noticed that it saves time.',
  },
  rowan: {
    hook: by(ROWAN, 'He took it with him, sir. The table looks so empty.'),
    rope: by(ROWAN, 'A very fine tail, sir. It was the last thing that we saw of him.'),
    satchel: by(ROWAN, 'It is in the post, sir. That is where we like to have things.', 'official'),
  },
};

const PLACES: Record<string, Record<string, Answers>> = { meadow, court, waiting, road, end };

/** Two things that he carries, in the order of the alphabet. */
const TOGETHER: Answers = {
  'blank+cake': [
    'I wrap the cake in my diploma. Now it has a degree.',
    'I unwrap it again. It had begun to expect a position.',
  ],
  'cake+diploma':
    'The Latin would come off on the cake. It would be the first part of it that one could digest.',
  'blank+hook': [
    'I put the white page on the hook and wave it. I have surrendered, and nobody even asked.',
    'I take it down again. Once a day is enough.',
  ],
  'diploma+hook': [
    'My diploma hangs well from the hook. In Copenhagen they also preferred to keep it at a distance.',
    'I take it down. The hook had begun to look overqualified.',
  ],
  'blank+rope': 'Rolled up and tied with a rope, it looks important. One could charge for it.',
  'diploma+rope': 'They said that learning would set me free. I tie it to the rope and feel no difference.',
  'blank+yawn': 'I hold the page in front of the yawn. It bulges.',
  'diploma+yawn': 'They know each other. They sat side by side for two years.',
  'cake+hook': 'Bait. I try to think of a fish that I dislike that much.',
  'cake+note':
    'The driest thing I own and the wettest. Together they would come to nothing, and I need them both.',
  'cake+rope': 'I tie the rope to the cake. Now it is an anchor.',
  'cake+yawn':
    'If the cake goes in now, the yawn never comes out. They would find me like that in the spring.',
  'hook+rope': ({ view }) =>
    view === 'meadow'
      ? 'A hook on a rope! But the tree is an arm too tall, not a mile. The hook will do by itself.'
      : 'I tie the hook to the rope and have a rope with a hook on it. It was more fun with a bull at the other end.',
  'hook+satchel': [
    'The satchel hangs nicely from the hook. I look like somebody running away from home. It is about right.',
    'I sling it over my shoulder again. Nobody came after me.',
  ],
  'letter+rope': 'Tied up with a rope it would be a parcel. Parcels take until the Thursday *after*.',
  'note+rope': 'The rope holds the page. I can hear it thinking about it.',
  'note+yawn':
    'If I yawned now, I should drop the page on my foot, and then I should have a great deal to say.',
  'rope+satchel': 'I tie the satchel on. Now nobody can steal the post without taking me along.',
  'rope+yawn':
    'I could tie my jaws shut. The yawn would find another way out, and I would rather not know which.',
};

/** What the rope held until now. */
const UNTIED: Record<Exclude<Knot, 'none'>, string> = {
  cake: 'I weigh anchor. It is about four pounds.',
  hook: 'I untie the hook. That makes two things again. One feels richer at once.',
  page: 'I let go of my learning. It stays exactly where it is.',
  satchel: 'I untie the satchel. From now on the post and I are together of our own free will.',
};

/** In the meadow the hook has better things to do. */
const holds = (state: State, item: string): Knot =>
  item === 'hook' && state.view === 'meadow' ? 'none' : (KNOTS[item] ?? 'none');

const inPlace = ({ view, flags }: State): Record<string, Answers> | undefined =>
  view === 'court' && flags.act !== 'trial' ? acquitted : PLACES[view];

const say = (turn: T, answer: Answer): void => {
  const reply = typeof answer === 'function' ? answer(turn.state) : answer;
  turn.say(...(Array.isArray(reply) ? reply : [reply]));
};

export const answerFor = (state: State, item: string, hotspot: string): Answer | undefined =>
  inPlace(state)?.[hotspot]?.[item];
export const answerForBoth = (item: string, on: string): Answer | undefined =>
  TOGETHER[[item, on].sort().join('+')];

/** Only heard if somebody forgets to write an answer. The tests do not let that happen. */
const LOST = [
  'I have an idea. I had it a moment ago.',
  'There is a joke in this somewhere. I shall send it on by post.',
];

export const useAnything = (turn: T, item: string, hotspot: string): void => {
  const answer = answerFor(turn.state, item, hotspot);
  if (answer === undefined) turn.vary('lost', LOST);
  else say(turn, answer);
};
export const combineAnything = (turn: T, item: string, on: string): void => {
  const other = item === 'rope' ? on : on === 'rope' ? item : undefined;
  const knot = other === undefined ? 'none' : holds(turn.state, other);
  if (other !== undefined && knot !== 'none') {
    if (isRoped(turn.state, other)) {
      turn.set({ knot: 'none' });
      turn.say(UNTIED[knot]);
      return;
    }
    turn.set({ knot });
  }
  const answer = answerForBoth(item, on);
  if (answer === undefined) turn.vary('lost', LOST);
  else say(turn, answer);
};
