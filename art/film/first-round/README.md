# First round: how everybody looks

Eleven pictures for the drawn look of the opening scene, to be painted on a computer with a real graphics card. Each shows one figure from the side, from the front and from behind. Every later picture of the figure is painted beside this one, so these decide how everybody looks. They are worth many tries.

- `sources/` has a simple drawing for each. It is painted over, and is not a style to keep.
- `jobs.json` has for each picture the drawing (`images`), the words (`prompt`), the size and a first seed. `out` is the name of the finished picture.
- `earlier/film-climb-look-klein-4b.webp` is what the small model FLUX.2 klein 4B made of the first one, on a computer without a graphics card. The new ones have to be better than that.

**All eleven are not painted from these drawings.** Decided on 29 December 2026: their eyes are drawn from the front, and their nose and chin from the side. Each is drawn again first, one figure at a time, and the drawing is approved before anything is painted from it. From the side the whole figure, and not only the face, is turned 30 to 45 degrees towards the player: chest, buttons and both shoulders are seen, the farther eye is narrower and close to the edge of the face, nose and mouth lie inside the face and turn the same way as the eyes, and only the nearer ear is seen. The angle is the same in every position. The words in `jobs.json` say so already.

## The model

- Free, runs on this computer, and its licence allows a game that is given out or sold. Read the licence on the model's own page before downloading, and write it down. No paid services and no new subscriptions.
- It has to take a picture and words, and paint over the picture. Candidates in December 2026, both Apache-2.0 by what the net says: Qwen-Image-Edit-2511 (20B; about 12 to 16 GB of graphics memory when quantized, 24 GB for FP8) and FLUX.2 klein 4B (about 8 to 13 GB). FLUX.2 dev and klein 9B have a licence that is not for commercial use: leave them out.
- `tools/art/paint.py` in https://github.com/WilliZilliW/adventure-engine reads the same `jobs.json` and paints with FLUX.2 klein 4B. It finds a graphics card by itself, and is a good beginning for a script for another model.
- Paint `film-climb-look` and `film-lady-look` first with every model that fits, look at them side by side, and go on with the best one. All eleven are painted with the same model, so that they look like the work of one hand.

## What a good picture has

1. Each figure is painted as a whole, in one picture. Nothing is cut out, put together, bent or moved afterwards.
2. All three are one and the same person: nose, chin, hair, clothes, buttons, pockets, colours, crown, things worn. Go through the list of details in the words one by one, from every side.
3. What is on the front is seen only from the front and from the side, and what is on the back only from behind.
4. Position, size, place and direction are those of the drawing. There are three figures and no more.
5. Two arms, two hands with five fingers, two eyes that look the same way. The face can be read from afar: it will be about 100 pixels high in the game.
6. A rich hand-painted gouache picture as in a drawn film of the 1990s: weight, light and shadow, texture. Not a clip-art, not a photograph, not shiny plastic.
7. The trees are living trees with a face in the bark, dignified and funny. They are not people in tree costumes.
8. The background is one even light colour, because it is cut away. Another colour than in the drawing, faint stains and a grey shadow under the feet are no reason to throw a picture away: the tool that cuts it out takes care of them. What does harm is a background in the same colour as something at the edge of a figure, such as the white stockings, the pearls or the silver bark, and a shadow that hides the feet.

Make at least eight of each with different seeds. Put them on one page, look at them large, and throw away what fails any point above. **Look only at what the game will use of the picture**: of a place all of it, of a page with figures or things only these, without the paper and the shadow, and of the later pages with positions only the body, because every position gets the head of this first page. What is cut away can not make a picture bad. If none is left, change the words or the strength, and try again. If the drawing itself is the fault, say so: it is made by code and can be changed.

## What comes back

- `paintings/film-climb-look.webp` and so on, named as in `out`, in the size of `jobs.json` or exactly twice that.
- `paintings/notes.md`: model, version, licence with its address, settings, the seed of each picture, and honestly what is still wrong in which picture.
- The two next best of each in `second/`, if they are close.

Model files, scripts with paths of a computer and thrown away pictures do not go into the repository.
