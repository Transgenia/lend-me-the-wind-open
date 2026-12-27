# Contributing to Lend Me the Wind

Small changes with a reproducible observation are particularly helpful. An issue can be as short as “On the first roof, I held Right, pressed V and released Space. The hand moved away from the bow.”

1. Describe what you expected and what happened. Include the action immediately before the discrepancy.
2. Record browser, renderer, viewport, input device and whether Calm or reduced motion was enabled. Use broad hardware categories. Remove addresses, personal paths and other identifying information from attachments.
3. Add a focused test. Run `npm test` and `npm run build` in `game/`. Try the affected interaction in 3D and the illustrated edition.
4. For a story change, run both the first visit and a revisit. A character can remember only events that occurred in that playthrough.
5. Include the origin and licence of any new media. Keep the size change visible in the proposal. Use original or appropriately licensed assets. Keep voice recordings, work logs and account information out of contributions.

## Browser checks

After building the game, run the following from the repository root. Install Chrome or Edge separately. The tests start their own local preview and close it on completion. They use a fresh browser context.

```sh
cd qa
npm ci
node player.mjs
node lab.mjs
node player.mjs --dev paper
node player.mjs --nested webgl
node graphics.mjs no-gpu no-adapter no-3d paper explicit-gl compatibility
node graphics.mjs recover
```

Use `--dev` to check the source server and `--nested` to check a static build under a nested path. Set `BROWSER_CHANNEL` to `msedge` for Edge. `node player.mjs paper` runs just the illustrated journey. `auto` asks for WebGPU and reports the renderer actually selected. A graphics-capable machine is required for the WebGL assertion. The test checks controls, local asset requests and the absence of media calls in the standalone version. It does not stand in for a human playtest.

The last command requires hardware WebGPU. It injects an error event into the test page's own device and checks that the player keeps control of the walk and the crossing. This is a simulated error. It does not reset a display driver.

The [manual checklist](docs/playtest.md) covers understanding, accessibility and continuity. Avoid posting an answer to a puzzle in an issue title. Place spoilers in a collapsed section.

## Sharing work responsibly

Submit original software contributions under Apache 2.0 and preserve notices. The story, characters, original artwork and GEN remain reserved. Please limit contributions to code, tests or technical corrections unless the rights holders have agreed to a creative change. If a report contains personal data, send only a redacted description through the hosting service’s private reporting channel, when available. Do not paste identifying data into a public issue.
