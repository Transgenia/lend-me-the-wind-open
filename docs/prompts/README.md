# Prompts for building a small world

[Translated excerpts](original-excerpts.txt) preserve parts of the original Spanish design request. [A short design brief](design-brief.txt) combines several requests into a single starting point. The exercises below were written afterwards so another team can adapt the methods. They are not a transcript.

Use a copy of the game. Pick one exercise, change the setting or prop, and decide how you will observe the result before asking an agent to edit anything. Provide only the files and original assets needed for that exercise.

## 1. Start with something the player can misunderstand

> Watch a new player approach the paper boat. Tell me which visual cue first suggests the action, where the player can see the correct control and what the first failed attempt teaches. If you cannot watch a player, describe a test and label the result unknown. Change one cue. Keep the dialogue intact. Run a keyboard attempt and a two-finger attempt.

**Check.** Can the next person retry without verbal help? Record the first thing they did and the consequence they saw. [Playtest sheet](../playtest.md)

## 2. Make a gust legible

> A loose petal, a pennant, a wake and the bow all respond to the same gust. Give each a different inertia and distance from the viewer. Start with the bow. Add only enough motion elsewhere for the player to predict the next turn. Provide a reduced-motion version. Remove the extra particles for a diagnostic run and compare the headings.

**Check.** Keep the same steering inputs. The boat must arrive at the same place. [Wind checks](../../game/test/wind-drift.test.mjs)

## 3. Carry a decision across a cut

> The player is holding the bow. Cut from a side view to a moving camera behind it. Preserve the grip, heading and current action. Measure the bow on the last frame before the cut and the first frame afterwards. Report horizontal and vertical drift in screen pixels, normalise by viewport width and repeat in portrait. Introduce a visible error once to prove the check notices it.

**Check.** Explain the source of the displacement before adding easing. Compare your result with [the shared helm frame](../../game/src/viento/helm-frame.js).

## 4. Give a small planet a back

> Build a street that wraps around a sphere. The player can enter a room, return to the same door and find a landmark just beyond the seam. Use a single local frame for steering and the journal arrow. Place a temporary landmark on either side of the seam. Report distance and direction before and after crossing.

**Check.** The nearest mark stays near when the coordinates wrap. [Movement](../../game/src/viento/roam.js) and [bearing](../../game/src/viento/navigation.js)

## 5. Give a prop a consequence

> Pick one highlighted prop. Describe what changes for the player or a neighbour after using it. Make that result visible in the street, audible in a quiet room or legible in the journal. Handle the second visit. If the prop has no consequence, leave it as unmarked scenery. Show the interaction in 3D and in the illustrated edition.

**Check.** The second visit must not grant a duplicate keepsake. [Interaction rules](../../game/src/viento/keepsake-actions.js)

## 6. Prove that a near miss is a miss

> Put the same simulation behind the visual meter and the test. Sample values immediately below, on and above both ends of the valid interval. Reproduce a trajectory that crosses the target with invalid tension and a valid launch that misses the target. Write a failing assertion for each mistake before changing a reward rule.

**Check.** Explain which observation is made at release and which is made later. [Kite experiment](../../examples/first-gust.mjs)

## 7. Find the difference between planning and clicking

> Model the cisterns as a graph. Generate the successors of each resting state using the actual pour function. Ignore moves that transfer zero. Count the reachable states and shortest route. Test undo on a move where the other direction transfers a different amount. Give one visual hint about the next volume without naming the solution.

**Check.** Water is conserved through animation as well as at rest. Keep answer keys out of the interface. [Cistern experiment](../../examples/cisterns.mjs)

## 8. Add a moment of life without steering for the player

> Design a seated gesture for two siblings sharing a small deck. One child shifts weight and the other reacts a moment later. Pin the hips to the seat and let the feet swing freely. Use a separate animation clock. Interrupt the motion at its peak with a steering action. Compare the course against a run with the gesture disabled.

**Check.** No change to puzzle state or random events that affect the route. [Deck cues](../../game/src/deck-life.js)

## 9. Bring a memory home

> Describe an original object the siblings notice before departure. Write a quiet response to one choice midway through the trip. Bring the object back in the final scene only if the player met it. Use a gesture or a sound before a line of dialogue. Let the player draw the conclusion. Give me two traces of actual decisions and the last three shots for each.

**Check.** Read the journal in both runs. Nobody should remember an action that never happened. [Journal logic](../../game/src/viento/chapters-wind.js)

## A final request for any of these exercises

> Hand back the smallest runnable change, a before-and-after observation, the exact command you ran and one limitation you could not verify. Keep the player’s choices, the first scene and the other rendering path working. Remove private project material from examples and screenshots.
