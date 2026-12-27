# First playtest

**Question.** Can a person leave home, understand who joined the trip and make a deliberate choice on the chart without the facilitator taking over?

Let the participant choose input and comfort settings. Ask before taking notes or making a recording. Use a fresh tab. If someone wants to stop, end the session. Record broad device categories and the actions you saw. Leave out names, identifying images and account details.

## A script to read aloud

> Lía and Nico are moving tomorrow. Help them take a piece of the night with them. Start whenever you like. If you feel stuck, tell me what you think should happen next. We’re trying out the game. You can take a break at any point.

Wait through the first attempt. Keep the controls out of the introduction. If the player asks for a hint, ask what the object seems to invite them to do. Then offer a single hint if they still want one. Mark where you intervened.

## A short session

| Watch | Record | Ask afterwards |
| --- | --- | --- |
| First 20 seconds of control | First intentional movement, first abandoned input, first grip | What told you that the boat could move? |
| First release | Bow direction, feedback on a miss, recovery | What was the wind doing? |
| A roof and an interior | Whether a foreground wall hides a child, whether they find a way back | What changed when you used the object? |
| The pier | When the player notices the second child | Why did Nico come along? |
| The chart | Which destination they think is available and why | Where do you want to go next? |

A short session ends once the player has made a choice. Record their own words before explaining a rule. For a longer session, return after two workshops, check which place the player expects to see and ask them to retell the departure from Ventanas. At home, ask which object they remember and what they think tomorrow will be like.

## Repeatable checks for the developer

* **Held controls.** Start a grip and change view. Release while holding a direction. Repeat after switching tabs. No stuck movement or duplicated release should survive.
* **Touch.** Use two fingers to hold and turn. Release one at a time, then cancel a gesture. Check that a text overlay does not cover the last reachable action. Repeat on a physical phone.
* **Readability.** Check a portrait screen and a wide screen. Try both 3D camera modes, the orbit and the illustrated version. Approach the bell tower mechanism from the far side. Step away and make sure the architecture returns.
* **Autonomy.** Mark a place in the journal and close it. Stay still for 35 seconds. A gesture may appear. The player should stay in control of the next step. Pause, resume and check again.
* **Sound and motion.** Repeat with sound off, reduced motion and Calm. Make sure a quiet scene still explains why the children are moving.
* **Returning.** Revisit a completed location. Count the journal pages before and after. On a fresh run, make a different choice and compare the ending. Check that replay starts the story over.

## A small report you can copy

```text
Build and edition
Viewport, device class and input
Comfort settings
Starting point
Action immediately before the problem
Expected response
Observed response
What the player tried next
Hint supplied, if any
Smallest reproduction
Retest result and remaining uncertainty
```

[Automated checks](../qa/player.mjs) use real controls and independent browser contexts. They can catch a missing file. They cannot tell you whether a child’s decision made sense.
