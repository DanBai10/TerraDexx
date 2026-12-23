<p align="center"><img src="assets/logo.svg" width="234" alt="TerraDex logo"></p>

<h1 align="center">TerraDex</h1>
<p align="center"><i>Interactive species encyclopedia</i></p>
<p align="center"><b>Spin the Earth. Tap a country. Meet who lives there.</b></p>

TerraDex is an interactive species encyclopedia that aims, step by step, to cover every animal on Earth. The home page is a 3D planet with every country and sea on it. Tap one to land there and see its animals walk, swim or fly in 3D. Each animal has a 3D model, and you **rub away its pixels to reveal a real photo** before learning about it through more photos, videos, facts and a quick quiz.

## Features

- **The Earth is the menu**: a clean low-poly planet with real coastlines and borders. Spin it and tap any of 238 countries and territories, or one of 12 seas. Small countries appear as you zoom in. Point at a country to see its name and flag. Countries with no animals yet are grey, and show the nearest animals instead.
- **3D places**: every country and sea opens a scene in a fitting style (savanna, jungle, beach, snowy forest, reef, sky...) with its animals moving around. Tap one to meet it.
- **Built to grow**: a place shows six animals at a time, and lists have search, filters (food, group, at risk) and sorting, so it works with 10 species or thousands.
- **3D animals**: spin and zoom each one, and watch it walk, swim or fly.
- **Scratch to reveal**: drag across the pixel art to knock the pixels off and uncover the real animal. Past 50% the rest falls away.
- **Photos and videos**: each animal has a gallery of hand-picked real photos and short videos, unlocked by the reveal.
- **Animal pages**: key stats, IUCN conservation status, a to-scale "size vs. you" drawing, facts and a live Wikipedia summary.
- **Quiz**: five questions per animal, with the reason after every answer. Four right answers win the animal's star.
- **First-visit guide**: a pixel red panda shows new visitors around, and each tip moves on when you do the thing.
- **My Dex**: your collection. Every animal starts as a mystery shadow and fills in when you reveal it.
- **Hide and seek**: a guessing game. A real photo hides behind bushes, and you win more points with fewer peeks. Two levels, hints and saved best scores.
- **Progress**: revealed animals, quiz stars and best quiz scores are saved in your browser.
- **Classic page**: the first version, a living pixel savanna, is still at `savanna.html`.

## Habitats

| Habitat | Status | Animals |
| --- | --- | --- |
| Land | In focus now | Lion, African elephant, giraffe, plains zebra, red fox, giant panda, red kangaroo, gray wolf, jaguar, brown-throated sloth, llama, western gorilla, ring-tailed lemur, Bornean orangutan, emperor penguin |
| Water | One test animal | Bottlenose dolphin |
| Sky | One test animal | Bald eagle |
| Creepy crawlies | Planned | Honeybee, chameleon, monarch butterfly, tarantula |

## How it works

Plain HTML, CSS and JavaScript modules, with no build step. The only library is [three.js](https://threejs.org/), saved in `vendor/three/`.

- `js/planet.js` builds the Earth: raised continents, biomes, sea, clouds and borders. `js/countries.js` reads the country map and `js/areas.js` adds the seas.
- `js/land.js` builds the 3D place you land in. `js/home.js` runs the home page.
- `js/lowpoly.js` builds most 3D animals from short recipes in code. `js/stage3d.js` shows one animal on a small scene.
- `js/species.js` is the full list of animals and answers who lives where, search, filters and sorting.
- `js/pixel.js` is a tiny rasteriser that draws the pixel art from shapes, and `js/reveal.js` handles the scratch-to-reveal.
- Photos, videos and live summaries come from Wikipedia and Wikimedia Commons at runtime, so none are stored here. `js/media.js` lists the reveal photos and gallery files and `js/gallery.js` shows them with their author and licence.

## Run it locally

ES modules need a web server, so opening the file directly won't work. You only need Python 3:

```bash
git clone https://github.com/DanBai10/terradex-encyclopedia.git
cd terradex-encyclopedia
python tools/serve.py
```

Then open http://localhost:5173. `tools/models3d.html` shows every 3D model, `tools/sprites.html` every sprite and `tools/media.html` every gallery photo and video.

## Adding an animal

1. Add its facts and pixel sprite to `js/animals.js` (land), `js/water.js` or `js/sky.js`. Copy a similar animal and adjust it.
2. Add its five quiz questions to `js/quizzes.js`.
3. Add the countries (by code, like `KE`) and seas it lives in to `HOME` in `js/places.js`.
4. Add a 3D recipe for it in `js/lowpoly.js`.
5. Add photos and videos from Wikimedia Commons to `js/media.js`, and check them in `tools/media.html`.

The Earth, the 3D places, search and filters pick it up by themselves.

## Credits

Pixel art and most 3D models are made with code. The wolf, fox and eagle models are by Quaternius (CC0, see `assets/models/CREDITS.md`). The country map is [Natural Earth](https://www.naturalearthdata.com/) data (public domain), packaged by [world-atlas](https://github.com/topojson/world-atlas); its borders are only a guide. Flags are [Twemoji](https://github.com/jdecked/twemoji) artwork (CC-BY 4.0, see `assets/fonts/README.md`). three.js is under the MIT licence. Photos and summaries come from [Wikipedia](https://www.wikipedia.org/) and [Wikimedia Commons](https://commons.wikimedia.org/) under their own licences. Conservation status comes from the [IUCN Red List](https://www.iucnredlist.org/).
