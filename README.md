# Transgenia · Lend Me the Wind

**Software under [Apache 2.0](LICENSE). All rights reserved in the story, characters and GEN.** Read [credits and rights](NOTICE.md) and [how to reuse the code](docs/reuse.md) before adapting the game.

It is Lía and Nico’s last night in Tepic, Mexico. She wants to take the sky with her. He folds the corner of a map into a paper boat. You decide where the wind goes.

[Play the alpha](https://transgenia.org/lend-me-the-wind/) · [Illustrated edition](https://transgenia.org/lend-me-the-wind/?view=paper) · [Graphics settings](docs/graphics.md) · [How it works](docs/architecture.md) · [Prompts](docs/prompts/README.md) · [Lessons from playtesting](docs/field-notes.md)

![A curved street of Tejados seen from orbit, with a small house above Tepic’s mountains](docs/images/tejados.jpg)

## Papel y luz · Paper and light

Nico folds a map into a boat. We wanted players to see the river he drew even when the boat is small on screen. Follow the ink across the folds, then look for the shadows beneath Lía and Nico.

| Before | Paper and light |
| --- | --- |
| ![Lía and Nico cross the water on a plain paper boat](game/lab/papel-y-luz/images/crossing-before.webp) | ![The same boat with printed contours, a compass rose and a curved flag](game/lab/papel-y-luz/images/crossing-after.webp) |
| ![The original courtyard with amber windows and plain pots](game/lab/papel-y-luz/images/courtyard-before.webp) | ![Curtains, bugambilias and painted pottery in the same courtyard](game/lab/papel-y-luz/images/courtyard-after.webp) |

[Compare all six scenes and follow the art process](docs/papel-y-luz.md). To turn the 14 miniatures in 3D, run the development server below and open `/lab/papel-y-luz/`. The [gallery](game/lab/papel-y-luz/) reads the same models as the game.

## Run it

Use Node.js 24 or 26 and npm. The browser checks and unit tests were run on Node 26.13.

```sh
cd game
npm ci
npm run dev
```

Open the local address printed by Vite. Visit `/lab/` on the same server for three interactive experiments. No API account, model download, game engine or external media folder is required.

For a static build, run these commands from `game/`.

```sh
npm test
npm run build
npm run preview
```

Serve the complete `game/dist/` folder over HTTP. The opening and the map share an origin. Keep the directory structure, including `mapa/index.html`. The build writes a list of output files and their SHA-256 digests to `dist/manifest.json`. A rebuild verifies the previous output first. If you added or changed files inside `dist/`, move your copy somewhere safe before building again. The game uses ES modules, so opening a source HTML file directly from disk will not work.

**What you get.** The community edition includes the story in English, the game’s 3D meshes, the illustrated renderer, the minigames and procedural sound. The hosted edition also carries voice performances and films. The community build uses timed captions and works independently of those files. Progress stays in the current tab.

## Graphics

The game starts in 3D and tries WebGPU from the first courtyard scene on a supported, secure origin. A device without WebGPU can still play using WebGL 2 or the illustrated edition. The pause screen shows the active renderer and the size of the drawing buffer. See [graphics settings and tests](docs/graphics.md) for the optional detail levels.

## Your first trip

1. Choose **Set up & play**, keep **Hold** and **Adventure**, and begin the story.
2. Walk right until the prompt changes. Hold **Space**, add **Right**, then release **Space** when the bow is ready. Let go of **Right**.
3. Steer under Tejados and press **Space**. Guide the mast through three lights.
4. Follow the curved street. Find two keepsakes to open the square. The third is optional. When someone asks for the wind, watch what changes.

| Input | Action |
| --- | --- |
| Arrows or WASD | Walk. On the boat, steer, accelerate or brake. |
| Space | Take, release, act or confirm, according to the prompt. |
| Shift / hold Z | Jump / crouch. |
| J | Open the journal and mark a place. You still need to walk there. |
| C | Call or rest the hummingbird after you meet it. |
| V / X | Change between 2.5D and 3D / change the 3D camera. |
| F | Orbit a planet outdoors in 3D. Press again to return. |
| Q | Change who leads where the siblings can trade places. |
| B / Escape | Step back from the current activity / pause. |
| M | Toggle sound. |

Touch controls follow the same actions. **Calm** assists with steering. The illustrated edition can run without GPU acceleration. Camera changes should preserve a held action.

## Learn from the game

| Start here | What to try |
| --- | --- |
| [Interactive field notes](game/lab/) | Test a release just above a limit, undo a pour and measure a camera transition. |
| [Two small Node programs](examples/) | Trace a kite’s flight and enumerate every reachable water state. |
| [Playtest protocol](docs/playtest.md) | Observe a new player without giving away the route. |
| [Prompt collection](docs/prompts/README.md) | Adapt a brief, state an invariant and verify the result. |
| [Source map](docs/architecture.md) | Follow the boat across the page boundary and inspect the gesture clock. |
| [Contributing](CONTRIBUTING.md) | Reproduce a bug, add a small test and keep both renderers in sync. |

The story and creative direction are by Efraín Carreón Ortiz for Transgenia. The imagery draws on two poems by Amado Nervo. See [credits and reuse](NOTICE.md) for authorship, AI assistance, dependencies and the separate terms for software and creative material.
