# Two experiments in plain JavaScript

Both programs import game code directly and run from the repository root. They can be read before launching the browser.

```sh
node examples/first-gust.mjs
node examples/cisterns.mjs
```

**First gust.** The first experiment samples either side of the accepted release interval and repeats the same releases with an offset. Compare the `grade` and `caught` columns. You can aim badly even with a valid release.

**Cisterns.** The second experiment walks the graph of resting water levels. It prints a shortest solution. Run it after playing if you prefer to discover the route yourself. For a challenge, change the starting volumes while keeping nine litres and ask which valid states have the longest shortest path to the goal.

For an interactive version, run `npm run dev` in `game/` and open `/lab/` on its local address.
