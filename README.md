# There's a city inside this GPU

**[jainamshahhh.github.io](https://jainamshahhh.github.io/)**

![The city at sunset, with my name on a tower and my tools on hot air balloons](assets/og.jpg)

My portfolio. You start at a desk, fall into the laptop, take apart a GPU, and find a city on the chip. Every job, hackathon and project I've done is a place in it. It ends back at the desk, so it never really ends.

In a hurry? There's a [plain CV](https://jainamshahhh.github.io/?plain) with no helicopters.

## Things to try

- Ask the elf on the desk something. It has opinions and no neural network.
- Touch the coffee. Then don't.
- Press **View** to see the world as ASCII, pixels or a blueprint.
- Press **Fly it yourself** and take the helicopter. W, A, S, D, Space and Shift.
- Find all seven elves.

## How it works

It's [three.js](https://threejs.org), custom shaders and no video. Almost everything is drawn by code: the buildings, trees, people, signs and sky have no model or texture files behind them.

| File | What's in it |
| --- | --- |
| `src/story.js` | The script: every stop, its words and its camera move |
| `src/map.js` | Where everything is |
| `src/director.js` | Scroll, cameras, transitions, view modes, flying |
| `src/chip.js` | The GPU |
| `src/city.js` | Streets, buildings, water, weather, sun and shadows |
| `src/land.js`, `src/works.js` | The landmarks |
| `src/room.js`, `src/desk.js` | The desk and everything you can poke on it |
| `src/swarm.js`, `src/resume.js`, `src/wardrobe.js` | Animated screens, drawn on canvas |
| `src/chat.js` | The elf |
| `src/lite.js` | Smaller pictures for phones and tablets, which have less memory |

The counts are real. There are 60,000 sheets of paper over PluginLive, 26,032 stalks of wheat, and 277 lit lanterns for 277 wins out of 300.

## Run it

No build step and nothing to install.

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Visitors who prefer reduced motion get the plain CV first.

## Privacy

No analytics, no cookies and no requests to other sites. The content security policy blocks them.

## Credits

Built with Claude Code. three.js is MIT licensed ([licence](vendor/three/LICENSE)). Instrument Serif is under the SIL Open Font License ([licence](assets/fonts/OFL.txt)). Logos belong to their owners and only show who hosted each event.
