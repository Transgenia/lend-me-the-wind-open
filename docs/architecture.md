# One boat, two scenes

Start at [the courtyard](../game/src/main.js) and walk toward the boat. The interesting engineering problem is the moment you let go. A camera, a second document, a simulation and two children have to agree on what happened.

## Follow the handoff

| Step | Owner | What has to survive |
| --- | --- | --- |
| Set up and grip the bow | [Courtyard](../game/src/main.js), [simulation](../game/src/sim.js) | Direction, action held, chosen view and assistance settings |
| Prepare the chart | [Continuity bridge](../game/src/continuity.js) | A single pending departure and a bounded wait for the map |
| Embark or rejoin | [Map controller](../game/src/viento/main.js) | The first journey creates a course. A rejoin keeps discoveries. |
| Select a planet | [Sailing](../game/src/viento/sailing.js) | Origin, available ports, progress through the lights and the last steer |
| Arrive and walk | [Landfall](../game/src/viento/landfalls/timing.js), [walk](../game/src/viento/roam.js) | Heading, actor placement and the place where the boat moored |
| Read the journal | [Chapters](../game/src/viento/chapters-wind.js) | Only events already played, in that player’s order |

The opening prepares a same-origin frame. In development its entry is `mapa.html`. The compiled entry is `mapa/index.html`. The bridge waits for the scene and a departure request before posting `wind-embark`. A guard prevents sending it twice. After a failed load the player gets a retry. Keep both pages on one origin when moving the build to a subdirectory.

Think of a journal page as a projection of completed actions. Visiting a location, repeating its animation or opening the journal must not count as progress. The return to the courtyard and the replay paths have different jobs. A replay clears story progress and can retain accessibility preferences.

<details>
<summary>Route rules, including the middle crossing</summary>

Tejados opens the journey. Choose two distinct workshop worlds. The lighthouse calls the boat to Ventanas for the fourth main landing. The other workshops return after that crossing. A revisit contributes no extra completion. All five workshops and Ventanas unlock the homeward trip. A route based on decisions can add an optional stop. It never blocks the ending.

Read [sailing](../game/src/viento/sailing.js) for port availability, [the journal](../game/src/viento/chapters-wind.js) for ordering and [the port tests](../game/test/mapa-puertos.test.mjs) for examples.

</details>

## Keep the rules independent of the screen

[The workshop simulation](../game/src/viento/tide.js) advances by 1/60 of a second. A rendering frame can contain several steps. Input changes state, a step produces positions and events, then the renderer interprets them. A hidden test window or a slower GPU should never change a puzzle’s accepted interval.

Try [the kite experiment](../examples/first-gust.mjs). The raw release value is classified before simulating the flight. A rounded value on the meter is for display. The reward also needs a real catch. The [cistern experiment](../examples/cisterns.mjs) uses the opposite separation. The decision is discrete and the visible water height moves continuously between two resting states.

## A curved street that keeps its direction

[Roaming](../game/src/viento/roam.js) stores east-west distance along an equator of radius six. Convert a distance to longitude by dividing by the radius. To find the nearest door across the seam, wrap the difference into the interval `[-πR, πR)` before comparing distances. Two points close to opposite ends of that interval may be a single step apart.

[Navigation](../game/src/viento/navigation.js) rotates movement and the journal arrow into the current camera basis. Try changing cameras with the destination just over the seam. The easing of the camera should not reverse the intended direction.

[Visibility](../game/src/viento/sight.js) follows both the children and the object in use. [The blocker test](../game/src/viento/blocker.js) checks candidate sections of a mesh before testing triangles. A tower can fade where it hides a child while the floor and distant architecture remain solid. Check restoration as the camera comes around the other side.

## Match the camera at the helm

[The shared frame](../game/src/viento/helm-frame.js) defines the lens, scale and lift of the boat. [The tracking shot](../game/src/viento/helm-match.js) moves the hull toward that projection. A fixed step in world space would move much faster on screen when the boat comes near the camera. The shot accounts for depth and interpolates the hull orientation. The seats move with it.

To compare two views, project the same bow point onto both screens. Divide the pixel displacement by screen width. When coordinates are already normalised independently to width and height, use `hypot(dx, dy * height / width)`. The interactive lab gives a two-percent reference circle for evaluating a cut. Test portrait and wide windows separately.

## Make the world feel alive without moving the player

* [Deck life](../game/src/deck-life.js) shuffles 32 small seated actions. A child can shift a foot while the player keeps steering.
* [The idle clock](../game/src/idle-clock.js) waits 30 seconds and deals from 24 cues for each sibling and the planet. It owns its random sequence. Pausing at a difficult jump must not change the next decision.
* [The three travel environments](../game/src/viento/visits/rhythm.js) each have five passing encounters. A pelican can dive, a kite can graze the bow, a comet can cross the sky. The timing code hands composition to the artists and leaves the course alone.
* [Sound](../game/src/viento/sounds.js) and [ambience](../game/src/viento/ambience.js) provide local sound. Captions carry the story with sound off.

## Trace a build

[The build script](../game/tools/build.mjs) combines the courtyard, the map and the teaching lab. It checks the loose assets against [a list of digests](../game/runtime-files.json). Other assets are imported by the scene modules. The build records the output digests separately. The browser checks exercise the static build with requests restricted to the local origin. This catches mistakes such as a missing map chunk or an accidental dependency on narration.

Use Blender to edit a copy of an exported GLB if you want to change the geometry. Keep the node names, units and pivot required by the loader. Check the silhouette in motion, then update the digest for a deliberately changed loose asset. The game runs in a browser. The hosted edition’s rendered film and speech are separate from this build.
