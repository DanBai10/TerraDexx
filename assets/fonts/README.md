# Flag font

`TwemojiCountryFlags.woff2` (78 KB) draws the country flags. Windows has no flag emoji of its own, so without it a flag shows as two letters.

- Artwork: [Twemoji](https://github.com/jdecked/twemoji), © Twitter, Inc and other contributors, [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Font: the flags-only part of [Twemoji Mozilla](https://github.com/mozilla/twemoji-colr), from [country-flag-emoji-polyfill](https://github.com/talkjs/country-flag-emoji-polyfill) 0.1.8 (MIT)

`flag(code)` in `js/areas.js` turns a country code into its flag; the `.flag` style in `css/earth.css` uses this font.
