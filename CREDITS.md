# Credits and licences

Everything that was not made for this game gets a line here, with source and licence, before it is used.

| What | Source | Licence | Where |
|---|---|---|---|
| Phaser 4 | https://phaser.io, npm `phaser` | MIT | The picture on the screen |
| Adventure engine | https://github.com/WilliZilliW/adventure-engine | Our own | Everything under the story |
| FLUX.2 klein 4B, by Black Forest Labs | https://huggingface.co/black-forest-labs/FLUX.2-klein-4B | Apache-2.0 | The look "Painted", and the paintings in `art/film/`, which are not in the game yet: a tool, run on our own computer. It paints over our own drawings. The model does not come with the game |

There are no fonts in the game. The text uses the book fonts of the computer it is played on.

## Sounds and music

Recordings by the people in [art/recordings/SOURCES.md](art/recordings/SOURCES.md), each with its page, its licence and what it is in the game. `npm run sounds` fetches them and writes the list. The same names stand on the last page of the game and in its settings, because CC BY asks for that.

## The look "Engraved"

Cut out of old prints by `art/engraved/*.py`, coloured and put together in the browser by `src/looks/engraved/`. The scripts fetch the scans by the numbers below. All of these are in the public domain.

From the [Wellcome Collection](https://wellcomecollection.org), marked there with the [Public Domain Mark](https://creativecommons.org/publicdomain/mark/1.0/). The page of each is `https://wellcomecollection.org/works/` and the work in the table.

| Print | Number | Work | Where |
|---|---|---|---|
| Desire, and joy with tranquillity. Engraving by J. Tinney, about 1760, after C. Le Brun | V0009321 | `ykrtn27r` | Faces |
| Laughter, and acute pain. The same series | V0009322 | `btm2zbuf` | Faces |
| Simple bodily pain, and sadness. The same series | V0009323 | `zynajtfz` | Faces, the head of the hero |
| Weeping, and compassion. The same series | V0009324 | `u4nequ3g` | Faces |
| Scorn, and horror. The same series | V0009325 | `qrgfrdqj` | Faces |
| Hatred or jealousy, and despair. The same series | V0009327 | `xnebvt7m` | Faces, an eye of the bull |
| Admiration tinged with astonishment. Engraving by M. Engelbrecht, 1732, after C. Le Brun | V0009347 | `szaqazau` | Faces, an eye of the bull |
| A gnarled beech in Windsor forest. Soft-ground etching by W. Delamotte, 1805 | V0043123 | `pdz2p9e8` | Trunks, roots, branches and twigs |
| A fencer in position. Engraving by Hall after J. Gwyn, for the fencing book of D. Angelo, 1763 | V0040492 | `jc4aekj8` | The body and the clothes of the hero |
| A Hereford ox. Stipple engraving by J. J. Neele, about 1830 | V0021703 | `hr7bmqka` | The bull |
| An eagle and a partridge. Etching, 17th century | V0022754 | `vvvekrza` | The eagle |
| The nest and the eggs of a wren. Wood engraving, about 1850 | V0022815ER | `qpd7qt6c` | The nest of Lady Holm, ivy |
| A black-faced ram. Wood engraving, 19th century | V0021691 | `k33f6v5q` | The sheepskins of the lawyers |
| An Italian landscape. Engraving by J. B. Chatelain after G. Poussin (Dughet), 1741 | V0018895 | `nm544zap` | The world overhead and the grass |
| A town seen through a grid of perspective. Engraving | V0049664 | `da44xc7k` | The town |

From a herbal, *I discorsi di M. Pietro Andrea Matthioli*, printed by V. Valgrisi in Venice in 1568, with woodcuts by Giorgio Liberale. The copy of the Getty Research Institute, https://archive.org/details/gri_33125014246561, marked there "not in copyright".

| Page of the scan | Where |
|---|---|
| 408, 403, 467, 397, 464, 417, 404, 300, 339, 316 | The crowns of the trees |
| 419 | The palm: the crown, the trunk and the dates of the judge |

What is not from a print, such as rooms, furniture, clothes of the trees and small things, is drawn by our own code in the manner of an engraving.

## The look "Painted"

Our own drawings, painted over by the model named above on our own computer, and cut out again. No picture by anybody else is given to the model. The words, the seeds and the order of things are in `art/painted/`. The faces are drawn by our own code.

## Made for this game

- **The look "Drawn":** every figure, room and thing is drawn by our own code, `src/looks/shapes/`.
- **Texts:** written for this game.
