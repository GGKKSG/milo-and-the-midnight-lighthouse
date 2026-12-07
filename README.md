# milo-and-the-midnight-lighthouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/GGKKSG/milo-and-the-midnight-lighthouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/GGKKSG/milo-and-the-midnight-lighthouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Milo and the Midnight Lighthouse** — an original, complete point-and-click
adventure game that plays offline in a desktop browser from its own static
files. The lighthouse has gone dark and the night ships are coming. You are
Milo, the young keeper: fill the oil can at the harbour barrel, unlock the
lighthouse door with the brass key, find a polishing cloth and a flint box in
the workshop (Miso the cat supervises), then climb to the lantern room —
clean the great lens, fill the lamp, strike the flint, and bring the light
back before the ships reach the rocks. Along the way you can trade a
starfish with Mr. Pinch the Crab and consult Captain the Gull. Three scenes,
a full inventory puzzle chain, dialogue, hints, sound, and full keyboard
support.

## Run it

```sh
node main.ts   # copies game/ + screenshots/ to out/ and writes dossier.json
# then play the game by opening game/index.html in a desktop browser
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=030s5zee&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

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

The entrypoint `node main.ts` uses the vendored make.fun library and is
deterministic. Node.js 22.18 or later; no dependencies.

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
