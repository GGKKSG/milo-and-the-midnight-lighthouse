# Milo and the Midnight Lighthouse

An original, complete point-and-click adventure game that plays offline in a
desktop browser from its own static files. Built for make.fun's
[“Make the best point and click game”](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty ($100 in USDC).

## The story

The lighthouse has gone dark and the night ships are coming. You are Milo, the
young keeper. Fill the oil can at the harbour barrel, unlock the lighthouse
door with the brass key, find a polishing cloth and a flint box in the
workshop (Miso the cat supervises), then climb to the lantern room: clean the
great lens, fill the lamp, strike the flint — and bring the light back before
the ships reach the rocks. Along the way you can trade a starfish with
Mr. Pinch the Crab and consult Captain the Gull.

## Play it

Open `game/index.html` in desktop Chrome (or any current desktop browser).
No server, no network, no build step.

- **Mouse:** click glowing hotspots to walk there, talk and investigate.
  Click an inventory item to select it, then click a hotspot to use it.
  Click the dialogue box to continue a conversation.
- **Keyboard:** Tab / Enter reach every hotspot and item, number keys
  `1`–`9` select inventory items, `H` shows a hint, `Esc` deselects.

For testing and screenshots the game accepts `?chapter=2` (workshop),
`?chapter=3` (lantern room) and `?chapter=3&lit=1` (the lit ending scene).

## Run the entrypoint

```sh
node main.ts
```

This copies `game/` and `screenshots/` into `out/` (or
`$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`, the summary the judge
reads, using the vendored make.fun library. The run is deterministic.
Node.js 22.18 or later; no dependencies.

## Layout

- `main.ts` — Node 22 entrypoint the grader runs
- `game/` — the playable game (`index.html`, `style.css`, `game.js`)
- `screenshots/` — real renders of the game running in Chrome
- `vendor/makefun-game.ts` — copied unchanged from the competition kit
- `serve.ts` — the kit's local dev server (`node serve.ts`, then
  http://localhost:8080)
- `shots.json` — the page states the screenshots were rendered from

## License

MIT — see `LICENSE`.
