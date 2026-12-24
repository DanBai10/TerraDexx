---
name: add-species
description: Adds one new animal to TerraDexx from start to finish - researched facts with sources, checked photos, a quiz, a pixel drawing, a 3D model and tests - and stops for a person's approval before it is merged. Use when asked to add an animal or species, such as "add tiger".
---

# Add a species

One animal per run, on its own branch. Children learn from this site: a wrong fact is worse than a missing one.

Nothing is merged until a person has seen the result and said yes.

The two helpers are in `.claude/agents/`. If they are not in your list of agents, start a general agent and tell it to read and follow that file.

## 1. Prepare
- Check that the animal is not already in `js/data/species.js`. Pick a short `id` in small letters.
- Make a branch `species/<id>` from an up-to-date `main`.
- Never install or download anything (models, fonts, tools) without asking first. Photos are only linked, not saved.

## 2. Research
Start the `species-researcher` agent with the common name, scientific name and id. It writes `docs/species/<id>.md`, a table of claims with two sources each. Use only claims marked high or medium. Do step 3 while it works.

## 3. Photos
With the dev server running, open `tools/photos.html?q=<scientific name>`, then `&page=2`, and `&videos=1`. **Look at every photo you want to use**, large. Choose one reveal photo and 4 or 5 for the gallery, plus 1 or 2 videos if there are any:
- the right species (not a relative, drawing, statue or stuffed museum animal)
- the whole head visible, the animal large and clear, not cut off
- nothing scary: no blood, hunting, injury or dead animals
- a free licence (CC0, CC BY, CC BY-SA or public domain)
- say so in the caption if it shows a young animal

Fewer good photos are better than more bad ones. If there is no video, leave it out and say so.

## 4. Write the animal
Copy the shape of a neighbour in the same file. The id must be the same everywhere.

| What | Where |
|---|---|
| Text, numbers and pixel drawing | `js/data/animals.js` (land), `js/data/water.js` or `js/data/sky.js` |
| Home: a point and country codes | `HOME` in `js/data/places.js`, **at the end** (the order is the dex number) |
| 5 quiz questions | `QUIZZES` in `js/data/quizzes.js` |
| 3D model | `js/world/lowpoly.js`: a body plan in `R`, or a repainted model in `READY` |
| Reveal photo and gallery | `PHOTO` and `MEDIA` in `js/data/media.js` |
| Height next to a person (land only) | `FIGURE_M` in `js/parts/size.js` |
| The red panda | take the animal out of `MISSING` in `js/panda/panda-brain.js`, and add its home to a list in `js/panda/panda-scenes.js` |

Writing rules:
- short, simple sentences a seven-year-old can follow
- a range when sources differ; no number when there is no good source (leave `bars.speed` out for sea and sky animals, and write "not known")
- say exactly what a number means: "forest for about 400 pairs" is not "400 pairs are left"
- every quiz answer can be found on the animal's page, and every wrong answer is clearly wrong
- threats are told calmly

## 5. Look at the models
Open `tools/models3d.html?ids=<id>,<similar animal>` from several sides (`&yaw=0.6`, `2.2`, `3.8`) and with `&move`. Compare with the photos. Someone who knows the animal should recognise it. On its page, the Front button must show its face, not its tail. Fix it until that is true.

## 6. Check the facts
Start the `fact-checker` agent with only the id. It must not see the researcher's notes. Fix everything it calls wrong or misleading, and drop what it could not confirm unless the notes have two good sources. Then update `docs/species/<id>.md` to match.

## 7. Test
- `tools/check.html?ids=<id>` shows 0 problems, then `tools/check.html` for all animals.
- Open the site and visit: its country on the Earth, its page (reveal, photos, quiz), My Dex, search and Hide and seek. No console errors.
- `tools/panda-homes.html`: tap the new name and see that the animal fits its home.
- Look at the page on a phone-sized screen too.
- Update the list of animals and the counts in `README.md`.

## 8. Ask for approval
Commit, push and open a pull request. Then show the person:
- pictures of the page, the 3D model and the photos
- the facts, with links to the sources
- anything uncertain: disagreements between sources, missing video, low confidence

Ask one question: add it or change something? Merge only after a clear yes.
