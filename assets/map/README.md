# Country map

`countries-50m.json` holds the shapes of the world's countries (TopoJSON, 1:50m).

- Data: [Natural Earth](https://www.naturalearthdata.com/), public domain
- Packaged by: [world-atlas](https://github.com/topojson/world-atlas) (ISC licence), version 2

`js/data/countries.js` turns it into the coastlines, borders and tappable countries on the Earth. Natural Earth draws borders by who controls the land; some are disputed, so treat them as a guide.
