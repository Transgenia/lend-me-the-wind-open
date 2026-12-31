# Graphics on the journey

The browser renders the game on the player's device. A static web server can deliver the whole community edition. Use HTTPS when publishing or loopback during development. The [WebGPU specification](https://www.w3.org/TR/webgpu/) describes adapter selection and the role of the browser.

## Choose a view

Append a setting to the game's entry URL. Use `&` to combine options. Keep the original URL for the default experience.

| Setting | Behavior |
| --- | --- |
| No parameters | Start in 3D and try hardware WebGPU. Continue in WebGL 2 if needed, then fall back to illustrated 2D. |
| `?gpu=on` | Same preference as the default. The browser still chooses the hardware. |
| `?gpu=off` or `?view=webgl` | Request WebGL 2 and keep the illustrated fallback. |
| `?view=paper` | Load the illustrated edition, including on GPU-capable devices. |
| `?camera=2.5` | Start with the side camera. V changes the view during play. |
| `?quality=native` | Use native pixel density up to the explicit caps. Use on devices with enough headroom. |
| `?quality=light` | Lower the frame budget for a constrained device. |

The map follows the choice made at the courtyard. The pause screen reports the active 3D API and buffer dimensions. The graphics renderer is independent of the language, narration and steering assistance.

## What the automatic setting does

In the desktop profile, the initial budget covers up to 2560 × 1440 drawing pixels. Most 1920 × 1080 desktop displays at device pixel ratio 1 start at full resolution. A low-power adapter or the tested Intel Gen 9 graphics profile uses a 1600 × 900 initial ceiling and a smaller reflection pass. It retains the full street geometry. At 4K the optional native mode allows up to 3840 × 2160. The compact budget protects small screens, where device pixel ratio can be high. See [the actual thresholds](../game/src/graphics.js).

Automatic mode looks for sustained slow frames and changes drawing scale in steps. There is a warm-up period and a longer recovery window. No model of desktop GPU is penalized solely by its manufacturer's name. The browser or operating system still determines which adapter is available. Native mode can consume more energy or run more slowly. Automatic mode is a better starting point for unknown devices.

## From one engine to the other

The original [GL river](../game/src/river.js) and its [GPU counterpart](../game/src/courtyard-water.js) take the same hull position, time and wind. [GPU sparks](../game/src/courtyard-sparks.js) use instanced sprites for variable point sizes. [Node materials](../game/src/courtyard-gpu.js) extend the same treatment to the last crossing and the star puzzle. The [map](../game/src/viento/gpu.js) keeps its own scene-specific reflections and lighting.

The renderer can be replaced while the simulation remains in the same tab. A rejected adapter request, a stalled initialization and a reported device error have separate recovery paths. A loaded scene should keep its position and selected destination after switching to WebGL. If the browser or OS terminates the tab completely, a fresh page starts a new playthrough.

## Compare two builds

1. Fix the viewport, device pixel ratio, browser version, adapter, view and comfort settings.
2. Check the pause panel and record both buffer dimensions. The size of a screenshot is not necessarily the size the GPU drew.
3. Compare the same story tick with the camera at rest. Wait for the background, meshes and fonts. Repeat one run as a control for normal variation.
4. Measure animation cadence separately at real speed. Report slow frames as well as the median. A controlled animation clock is useful for stills, not for frame rates.
5. Try a real phone, an integrated GPU and a discrete GPU. A successful desktop emulation does not measure phone temperature, power or touch comfort.

[Three.js WebGPU renderer](https://threejs.org/manual/pages/webgpurenderer) · [WebGPU adapter preferences](https://www.w3.org/TR/webgpu/#dom-gpurequestadapteroptions-powerpreference) · [Browser regression tests](../qa/graphics.mjs)

## Paper and light edition

The courtyard, the voyage and the illustrated view share a printed chart. The coordinates in `game/src/chart.js` cover the 280 mm hull. Keep the twelve original triangular folds and both seat positions when changing the artwork. The flag uses the same elapsed time as the boat. Its free edge moves while its sewn edge stays on the pole.

The files in `game/src/oficios/` travel with the build. WebP supplies the original paper, wood, textile, tile and clay surfaces. Ten individual drawings and four sheets supply the journal. Each entry uses its existing island and find bit, so picking up an object and returning through the journal select the same drawing. The illustrated street uses the same art with the original paths as fallback.

The 14 GLB files contain their own JPEG textures. The miniatures were generated from individual references with Tripo P2, then simplified with glTF Transform and meshoptimizer. The lantern uses its color texture for emission. Each model is normalized to its longest side on placement. The master faces +X and the theatre faces +Z. Distant street rails continue to use the simple geometry. The scene loader gives the optional models 1.1 seconds in parallel with the existing scenery. A model that misses the first scene can appear on the next visit. Textured meshes keep their UVs when other geometry is batched.

To check the art, run `npm test` and `npm run build` in `game/`. Serve `game/dist/` over HTTP. Compare the courtyard, the first crossing and the Tejados bakery with `?gpu=off` and `?view=paper`. Check the journal on a phone, the carpet in the bakery and the six o'clock face of the clock. After clearing the cache, blocking one optional model request should leave the route playable.
