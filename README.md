<p align="center"><img src="assets/logo.svg" width="258" alt="TerraDexx logo"></p>

<h1 align="center">TerraDexx</h1>
<p align="center"><i>Interactive species encyclopedia</i></p>
<p align="center"><b>Spin the Earth. Tap a country. Meet who lives there.</b></p>
<p align="center"><b><a href="https://terradexx.pages.dev">Open the website: terradexx.pages.dev</a></b></p>

<p align="center"><img src="docs/images/demo.webp" width="720" alt="Demo: spinning the Earth, landing in DR Congo, meeting the lion in 3D and rubbing away its pixels to reveal a real photo"></p>

TerraDexx is a website for curious people of all ages. Explore the world and meet the animals that live there. The home page is a 3D Earth with every country and sea on it. Tap one to land there and see its animals move in 3D. Then rub away an animal's pixels to reveal a real photo, and learn about it.

**28 animals · 238 countries and territories · 12 seas · three.js · React and TypeScript for My Dex and Compare**

The long-term goal is to cover every animal on Earth, step by step.

## What you can do

| | |
|---|---|
| <img src="docs/images/earth.webp" alt="The 3D Earth with DR Congo highlighted, a world clock and the red panda"> | **Explore the Earth.** Spin it, zoom in and tap a country or a sea. Point at one to see its flag, its local time and who lives there. Search and filters help you find an animal. |
| <img src="docs/images/place.webp" alt="A savanna in Kenya with a lion, an elephant, a giraffe and a zebra"> | **Land in a 3D place.** Savanna, jungle, reef, ice and more, with the animals walking, swimming or flying around you. |
| <img src="docs/images/animal.webp" alt="The tiger's page with its 3D model and key numbers"> | **Meet an animal.** A 3D model you can turn, key numbers, how endangered it is, facts, a map of where it lives, its size next to you and a five-question quiz. |
| <img src="docs/images/reveal.webp" alt="Pixel art of a lion, half rubbed away to show the real photo"> | **Rub to reveal.** Knock the pixels off to uncover the real animal. This opens more photos and videos, and adds the animal to your Dex. |
| <img src="docs/images/dex.webp" alt="My Dex with found animals and mystery shadows"> | **Fill your Dex.** Animals you have not found yet are mystery shadows. Progress is saved in your browser, with no account. |
| <img src="docs/images/compare.webp" alt="The African elephant and the lion side by side, with a table of facts"> | **Compare two animals.** Search for any two and see their facts side by side, then watch them race, sit on a seesaw and light their birthday candles. Every comparison has its own link. |
| <img src="docs/images/chat.webp" alt="The red panda chat answering why elephants have big ears"> | **Ask the red panda.** It answers from the facts on the site, takes you to places, and plays a race or a quiz with you. |

There is also **Hide and seek**, a guessing game with real photos behind bushes, and a short tour for first-time visitors.

## Habitats

| Habitat | Animals |
|---|---|
| Land (17) | Lion, African elephant, giraffe, plains zebra, red fox, giant panda, red kangaroo, gray wolf, jaguar, brown-throated sloth, llama, western gorilla, ring-tailed lemur, Bornean orangutan, emperor penguin, tiger, polar bear |
| Water (6) | Bottlenose dolphin, green sea turtle, clownfish, great white shark, humpback whale, common octopus |
| Sky (5) | Bald eagle, Philippine eagle, barn owl, scarlet macaw, ruby-throated hummingbird |
| Creepy crawlies | Planned |

## How it works

Most pages are plain HTML, CSS and JavaScript modules, with [three.js](https://threejs.org/) for the 3D. **My Dex** and **Compare** are built with **React and TypeScript**, and share their data, pictures and saved progress with the other pages. **Vite** runs the website while developing and packs it into small files for visitors.

```mermaid
flowchart LR
  M[World map] --> E[3D Earth<br>and places]
  A[One list of animals:<br>facts, quizzes, drawings<br>and 3D recipes] --> E
  A --> P[Animal pages,<br>My Dex, Compare<br>and game]
  W[Photos and videos<br>from Wikimedia] --> P
  A --> R[Red panda chat]
  P --> S[(Progress saved<br>on the device)]
  R -.-> X[AI server, after<br>a grown-up agrees]
```

- **3D without big files.** Most animals are short recipes in `js/world/lowpoly.js`, not downloaded models. The pixel art is also drawn by code.
- **A map you can tap.** `js/data/countries.js` paints a hidden picture in which each country has its own number, so the page knows at once which country you point at.
- **Built to grow.** Places, search, filters, the Dex and the chat all read the same list of animals, so a new one appears everywhere by itself.
- **Mistakes are found early.** TypeScript compares every animal with a list of what an animal must have, so a missing weight or a misspelled name stops the build.
- **Honest comparisons.** When a number is not known, the page says so and picks no winner. Close numbers count as the same. The tests check every pair of animals.
- **Smooth on slower devices.** The 3D picture gets less sharp when a device cannot keep up, and heavy work waits for a quiet moment.
- **Private.** No accounts, no ads and no tracking. See `privacy.html`.

### The AI panda

The panda starts with simple rules and a search through the site's own facts. A grown-up can turn on **AI answers** with the line under the chat, so that it understands more questions.

- The AI gets only facts from this site. Its answer is checked for unknown numbers, unknown places and links, and a second AI checks that it is safe.
- The answers come from DeepSeek, chosen after testing several models with the same questions. If the AI fails, the simple rules answer.
- A grown-up has to read what is sent, and agree, before the AI answers. The server checks this too.
- A daily token limit and a question limit for each visitor stop misuse and surprise costs.
- Five models were compared on accuracy, speed, cost and rules about children, with up to 75 questions each.

[How it works, and the test results](docs/ai-panda.md)

### Adding animals with AI agents

New animals are added with a small team of [Claude Code](https://claude.com/claude-code) agents, and a person approves each one:

```mermaid
flowchart LR
  Q["'Add tiger'"] --> R[Researcher:<br>two sources<br>for each fact] --> W[Page, quiz,<br>drawing, 3D model<br>and photos] --> F[Fact checker:<br>own sources, does not<br>see the research] --> T[Automatic<br>checks] --> P{A person<br>says yes?}
  P -- yes --> L[On the site]
  P -- change it --> W
```

The steps are in [`.claude/skills/add-species`](.claude/skills/add-species/SKILL.md), and the sources of the animals added this way are in [`docs/species`](docs/species).

## Built with

JavaScript, React, TypeScript, three.js, Vite, HTML and CSS. Cloudflare Pages runs the website, and DeepSeek answers for the AI panda.

## Run it

You need [Node.js](https://nodejs.org/) 24 or newer.

```bash
git clone https://github.com/DanBai10/TerraDexx.git
cd TerraDexx
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the website and shows your changes at once |
| `npm run check` | Looks for mistakes in the TypeScript code and in the animal lists |
| `npm test` | Tests the rules behind Compare with every pair of animals, and the AI server with a pretend DeepSeek, its limits included |
| `npm run build` | Checks, then makes the finished website in `dist/` |
| `npm run preview` | Shows the finished website on http://localhost:4173 |

### Checks

Open these in the browser while the server runs:

| Page | What it does |
|---|---|
| `tools/check.html` | Tests that every animal is complete: text, home, quiz, drawing, 3D model, photos and licences |
| `tools/ai-panda.html` | 38 checks of the panda chat and its server, with a pretend AI |
| `tools/models3d.html`, `tools/sprites.html`, `tools/media.html`, `tools/panda-homes.html` | Show every 3D model, pixel drawing, photo and chat background, to check by eye |

## Folders

| Folder | What is in it |
|---|---|
| `*.html` | The pages: Earth, animal, My Dex, Compare, Hide and seek, About, Privacy |
| `src/` | My Dex and Compare, in React and TypeScript, the tests, and the check of the animal lists |
| `js/pages/` | The code of the Earth, animal and Hide and seek pages |
| `js/data/` | The animals, their homes, photos and quizzes, and the countries and seas |
| `js/world/` | Everything in 3D: the Earth, the places and the animals |
| `js/panda/` | The red panda: chat, guide and cheering |
| `js/parts/` | Pieces that pages share: reveal, quiz, gallery, clock, saved progress |
| `css/` | The styles |
| `assets/` | Logo, fonts, the world map and three ready-made 3D models |
| `worker/` | The server for the AI panda, a Cloudflare Pages function |
| `tools/` | Check pages and AI tests |
| `docs/` | How the AI panda works, sources of the facts, and the pictures on this page |
| `vendor/three/` | The three.js library |

## Credits

- **Photos, videos and summaries:** [Wikimedia Commons](https://commons.wikimedia.org/) and [Wikipedia](https://www.wikipedia.org/), loaded while you visit and credited on each page.
- **The lion photo in the pictures above:** [Giles Laurent](https://commons.wikimedia.org/wiki/File:020_The_lion_king_Snyggve_in_the_Serengeti_National_Park_Photo_by_Giles_Laurent.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), shown partly covered by the website's pixels.
- **Wolf, fox and eagle models:** Quaternius, CC0 ([details](assets/models/CREDITS.md)). The other models and all pixel art are made with code.
- **Country map:** [Natural Earth](https://www.naturalearthdata.com/), public domain, packaged by [world-atlas](https://github.com/topojson/world-atlas). Its borders are only a guide.
- **Fonts and flags:** Nunito, Press Start 2P and [Twemoji](https://github.com/jdecked/twemoji) ([licences](assets/fonts/README.md)).
- **Libraries:** [three.js](https://threejs.org/) and [React](https://react.dev/), MIT licence.
- **Conservation status:** [IUCN Red List](https://www.iucnredlist.org/).
