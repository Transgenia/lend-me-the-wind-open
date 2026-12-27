# What players taught us

These are observations from making Lend Me the Wind. They describe specific failures and design decisions. They are not a survey or a claim about every player.

![A playable experiment showing why a kite catches a hoop](images/field-notes.jpg)

Run `npm run dev` in `game/` and open `/lab/`. The kite and cisterns use the same functions as the game. The camera page is a measuring exercise. You can also [run two examples from the terminal](../examples/).

## The first press

**Observation.** A player reached the bread and tried one key after another. The action was obvious to someone who had spent a week writing it.

**Change.** Put the verb and the input together where the player is looking. Change both as the action changes. “Take”, “hold” and “release” describe different moments in a single gesture.

**Try it.** Give someone the keyboard without naming the Space key. Count the unrelated keys they press. If a player has to remember a title-screen instruction three rooms later, put the hint closer to the object.

## The kite that won on a miss

A kite could cross the hoop after an invalid release. Testing just the position rewarded a lucky trajectory. The game now grades the unrounded release and checks the catch independently.

| Release | Expected grade | Can a perfect aim score? |
| --- | --- | --- |
| 54.9% | Slack | No |
| 55.0% | Ready | Yes |
| 93.0% | Ready | Yes |
| 93.1% | Snap | No |

Move the starting offset in the lab while keeping the force the same. The two decisions become visible. [Regression test](../game/test/mapa-tension.test.mjs)

### The frame before the click

While testing the teaching lab, the flight occasionally disappeared on replay. The next animation callback used a frame timestamp a few milliseconds earlier than the click. Sampling the curve at a negative index failed. Clamp elapsed time at zero and use the last point when a tab wakes late. [The clock tests](../game/test/lab-time.test.mjs) cover both cases. The browser test deliberately supplies a frame eight milliseconds before the click.

## A puzzle with a reason to pause

A pair of equalising gates invited repeated clicks. In [Cisterns](../game/src/viento/cisterns.js), a move transfers as much as possible between two jars. Capacities are nine, seven and three litres. The wheel requires three litres in each. An undo restores the amount actually moved, even when reversing a full pour would move a different amount.

Use a queue to explore states. Label each resting state by its three volumes. Visit a state only once and ignore moves that transfer nothing. The graph has 19 reachable resting states. A shortest solution takes five pours. Those numbers measure the puzzle’s structure. Watch a player to learn whether they saw a reason to plan.

## A tower that swallowed the children

The arch looked right from the entrance. From inside the bell tower it covered the player and the mechanism. Test the view from the destination looking back toward the entrance. Fade only the foreground blockers and restore them when they clear the line of sight. Repeat in the side camera, the follow camera and portrait mode. [Visibility test](../game/test/mapa-occlusion.test.mjs)

## The instant between two scenes

When a journey returned to the boat, a small change in its apparent position could feel like a different boat. Place a marker on the bow in the last guided frame and the first playable frame. Compare the points at the same viewport size. In the lab, keep horizontal displacement fixed and switch aspect ratio. A vertical error becomes far more expensive on a tall screen.

A separate story problem needed a different fix. If Nico suddenly joins the ship, a perfect camera match cannot explain why he is there. Let him arrive from a visible path, ask for a place, and wait for the player to make room. Test the scene with sound off.

## Three ways to tell a gust from a road

1. Let nearby petals respond first. A distant object can react later and less strongly.
2. Put a quiet interval between encounters so the next motion reads as an event.
3. Temporarily hide the decorative layer. The player should still be able to steer, aim and choose a destination.

The same principle works in audio. Listen through more than one crossing. A short, recognisable pattern becomes tiring much sooner than a soft change in the environment. Keep a quiet interval and verify that a caption can carry the scene alone.

## Give an object a job

Before adding a glowing prop, finish the sentence “After I use this, I can see or hear…”. A useful answer names a changed state, a response from someone nearby or a new way to understand a route. Ordinary scenery can stay quiet. Keep the ring and action prompt for things that respond.

When the player checks the map, preserve the next decision. A route can mark an intention without walking the player there. One useful regression test is to close the journal, leave the controls alone and check the coordinates again.
