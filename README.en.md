# Modulate (調調助手)

Pick two keys and Modulate generates the key-change chords, four-part voicing, passing tones and staff notation — listen instantly and export in one tap. It runs in the browser on phones and tablets, in English, Traditional Chinese and Simplified Chinese.

**Try it: https://joshuachungcs.github.io/modulate/?lang=en** (opens in quick mode; full version: https://joshuachungcs.github.io/modulate/full.html?lang=en)

[中文 README](README.md) | [User guide](docs/manual.en.md) | [Knowledge base](docs/knowledge-base.en.md)

![Modulate main screen](docs/images/en/01-overview.png)

## Intro video

<!-- When the intro video is ready, edit this file on GitHub and drag the MP4 in here; GitHub uploads it and shows a player.
     Or, after uploading to YouTube: [![Modulate intro](https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg)](https://www.youtube.com/watch?v=VIDEO_ID) -->
(Coming soon)

## Features

- **Choose keys** with menus, a tappable circle of fifths, or quick buttons (up a half or whole step, dominant, relative, parallel).
- **Methods**: the full version lists 11 methods — the arranger favorites (pivot chord, dominant approach, direct modulation) plus chromatic, enharmonic, sequence and Coltrane-style methods and Dorian and other modes. Every method is scored on six criteria and ranked by stars.
- **Readable results**: chord cards, Roman numerals in both keys, the pivot chord, SATB voices, passing tones, a piano roll, and a staff that scales to one page.
- **Your own progression**: enter what comes before and after the change; keys are detected automatically and the bridge goes in between.
- **Playback** with 10 grooves (ballad, rock, soul, jazz, blues, bossa nova, funk, reggae, country, whole notes) and optional drums.
- **Export** MIDI (separate piano, bass and drum channels), MusicXML, staff SVG and a text chord chart.
- **Help where you need it**: an i bubble next to every option, a knowledge base of 18 methods, and 74 song examples with YouTube timestamps.
- **Material Design 3 and chord colors**: the circles of fifths and the method cards use the chordcolors.com circle-of-fifths palette; on each card every chord’s root color sits at its own spot — left to right by chord order, bottom to top by root pitch. Light and dark themes.
- **Quick mode**: just a two-finger draggable circle of fifths and a few quick buttons — tap “+1 step” or drag, and the transition chords are there in two or three seconds, perfect for a mid-song key lift. It is the page the web address opens; the button at the bottom takes you to the full version.
- **Mobile-ready**: responsive layout, Add to Home Screen, offline use and instant language switching.

## Three steps

1. Choose the old and new keys, or tap the circle of fifths.
2. Pick a method — more stars, smoother change.
3. Press “▶ Play”, then “Export” when you need it.

See the illustrated [user guide](docs/manual.en.md); for advanced features tap any i in the app or open the Knowledge tab.

## Demo videos

<!-- One line per demo: a title plus the video (same method as above). Suggested topics: joining two worship songs in different keys, a last-minute chorus key lift, exporting MIDI and MusicXML. -->
(Coming soon)

## Build from source

`index.html` (the home page, quick mode) and `full.html` (the full version) are single files assembled from `src/`; `quick.html` only redirects old links to the home page. After editing the sources run:

```bash
node src/build.js     # writes index.html (quick mode) and full.html (full version)
node src/gen_md.js    # writes docs/knowledge-base*.md
node src/gen_guide.js # builds guide.html and guide.en.html from docs/manual*.md
```

or `npm run build`. No dependencies — just Node.js 16 or later.

## License

Code is released under the MIT license (see [LICENSE](LICENSE)). Sources used by the knowledge base are listed in its references; linked YouTube videos belong to their owners.
