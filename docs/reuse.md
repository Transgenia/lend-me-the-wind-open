# Reusing the software

The original program code is available under [Apache 2.0](../LICENSE). The story, characters and GEN are reserved. Read [NOTICE](../NOTICE.md) for the complete scope and third-party credits.

## Start with a small piece

| Goal | Start here | Replace for a new game |
| --- | --- | --- |
| A physical release window | [Fixed-step simulation](../game/src/viento/tide.js), [example](../examples/first-gust.mjs) | Use your own targets and presentation. |
| A conserved puzzle state | [Water transfers](../game/src/viento/cisterns.js), [graph search](../examples/cisterns.mjs) | Change capacities, labels and artwork. |
| Movement around a small planet | [Coordinates](../game/src/viento/roam.js), [heading](../game/src/viento/navigation.js) | Author your own landmarks and place descriptions. |
| A smooth camera handoff | [Projection](../game/src/viento/helm-frame.js), [animation](../game/src/viento/helm-match.js) | Bind the transform to your own vessel and characters. |
| An idle animation system | [Clock](../game/src/idle-clock.js), [shuffling](../game/src/deck-life.js) | Build your own gestures and character rigs. |

## Separate source code from creative material

The public project lets you inspect how the original scenes fit together. For an independent adaptation, start with a code module and an empty scene. Write new copy, create new assets and use a new title and visual identity. The table below lists examples of reserved material. A file extension alone does not determine the license.

| Area | What to look for |
| --- | --- |
| Dialogue, captions and story | `game/src/clips.json`, `game/src/viento/lines.json`, narrative strings in HTML and JavaScript, journal entries and passages in the prompts |
| Characters and artwork | The models in `game/public/` and `game/src/viento/`, the Tepic backdrop and original character art expressed in drawing functions |
| Mascot and identity | `game/src/viento/GEN-minima.svg`, maker tiles, logo treatments and identifiers |
| Screenshots | Original game art shown in `docs/images/` |

An archive of the complete player contains both software and reserved content. Packaging the two together does not extend the software license to the creative material. Preserve required notices in any software distribution. Do not imply endorsement by Transgenia.
