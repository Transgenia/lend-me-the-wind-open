# Papel y luz · Paper and light

In the story, Nico folds a corner of the map into a paper boat. At the usual camera distance, the original hull read as a bright triangle. We printed a river, a route and a compass rose on the paper. Look for the river just below the children’s feet.

These pairs show the [previous community build](https://github.com/Transgenia/lend-me-the-wind-open/tree/3af6656cd98b200b6b5e3e92cb176c8f3660c516) and the new one. We held the camera, scene time and 1024 × 576 viewport constant for each pair. The images are frames rendered by the game.

## Compare the scenes

| Before | Paper and light |
| --- | --- |
| ![Plain folds in the original crossing](../game/lab/papel-y-luz/images/crossing-before.webp) | ![A river crosses the folds under the children and the pennant bends in the wind](../game/lab/papel-y-luz/images/crossing-after.webp) |
| ![The original patio in Tepic](../game/lab/papel-y-luz/images/courtyard-before.webp) | ![Illuminated curtains, flower boxes and clay tiles in the patio](../game/lab/papel-y-luz/images/courtyard-after.webp) |
| ![The bakery counter in Tejados with six small loaves](../game/lab/papel-y-luz/images/tejados-before.webp) | ![A basket of three conchas on the counter under the striped awning](../game/lab/papel-y-luz/images/tejados-after.webp) |
| ![Plain pots and lanterns at the edge of the kite square](../game/lab/papel-y-luz/images/kites-before.webp) | ![Painted pots and pools of light at the edge of the kite square](../game/lab/papel-y-luz/images/kites-after.webp) |
| ![The bakery interior with a checkered floor mat](../game/lab/papel-y-luz/images/bakery-before.webp) | ![A woven rug, a fresh roll and bread baskets on the bakery shelves](../game/lab/papel-y-luz/images/bakery-after.webp) |
| ![The original boat in the illustrated edition](../game/lab/papel-y-luz/images/paper-before.webp) | ![The same printed map applied to the illustrated folds](../game/lab/papel-y-luz/images/paper-after.webp) |

### Run the interactive gallery

From the repository root, use Node.js 24 or 26 and npm.

```sh
cd game
npm ci
npm run dev -- --open /lab/papel-y-luz/
```

Drag the divider or use the arrow keys. Choose **14 miniatures** to rotate the models, then press **Home** to reset the view. Without WebGL 2 the gallery shows each reference drawing. This [development gallery](../game/lab/papel-y-luz/) keeps the comparison images out of the player build.

## From illustration to object

| Conchas | Painted clay | Lantern | Bougainvillea |
| --- | --- | --- | --- |
| ![Basket of conchas](../game/lab/papel-y-luz/images/panera.webp) | ![A turquoise band around a flowerpot](../game/lab/papel-y-luz/images/maceta.webp) | ![Amber lantern with a teal roof](../game/lab/papel-y-luz/images/farol.webp) | ![A window box with pink flowers](../game/lab/papel-y-luz/images/jardinera.webp) |

We made 24 images with GPT Image 2.6 Sunburst through Voyager. Six supplied surface textures, fourteen showed individual objects and four sheets held smaller illustrations. Ten individual drawings and selected cells from those sheets give the 24 keepsakes distinct pictures. In [the journal and illustrated streets](../game/src/viento/collection.js), each picture uses the same island and item bit as the saved discovery.

Tripo P2 turned the fourteen object references into textured models. We simplified the geometry with glTF Transform and meshoptimizer, resized the textures and embedded them in the GLB files. The [placement code](../game/src/oficios/pieces.js) turns the models to face the player and sets each object on its base. A clock that looks right in a thumbnail can show its back in the game.

The original models totaled about 146 MiB. The fourteen files in [the game](../game/src/oficios/) total about 1.6 MiB. All player changes together added about 3 MiB to the uncompressed static build. The browser loads local files and needs no Voyager account.

## Three choices worth testing

- **Keep the seats fixed.** The [printing plate](../game/src/chart.js) feeds the illustrated canvas and [the 3D boat](../game/src/art.js). The twelve triangles still support the children. Only the [flag](../game/src/viento/ship-flag.js) changes shape as it flutters.
- **Spend detail where it shows.** Placing detailed pottery along every distant rail raised one Tejados view from 323,319 to 438,481 triangles. Keeping simple shapes on those rails brought the final frame to 339,826. These are WebGL draw counts for one camera position. Frame rate depends on the device.
- **Keep the fallback playable.** Block a model request, reload and try the same walk. Compare the route with `?view=paper`. The [asset and geometry tests](../game/test/oficios.test.mjs) also check the illustrated collection, embedded textures and the flag’s attachment.

See [graphics settings](graphics.md) and [credits and rights](../NOTICE.md). The software is Apache-licensed. The story, characters, artwork and screenshots remain reserved.
