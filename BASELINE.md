# Baseline provenance

The files under `app/src/` in the `reddit-baseline` tag are a **verbatim copy**
of the One Run game code as built for the Reddit "Game of the Day" Devpost
hackathon (21 Nov 2026), taken from `~/workspace/reddit-game-of-the-day/one-run/`
(read-only source; the original was not modified).

Copied verbatim:
- `src/shared/` — seeded dungeon generation, solver, daily modifiers, scoring
- `src/client/game/` — engine, canvas renderer, HUD, D-pad, leaderboard, result card
- `src/client/App.tsx`, `game.tsx`, `index.css`, `lib/effects.ts`
- `src/client/game.smoke.test.tsx`
- `LICENSE` (BSD-3-Clause, as in the original repo)

**Not** copied: anything Devvit/Reddit-specific (`@devvit/*`, the Hono server,
Redis store, `devvit.json`, `src/server/`, `src/shared/api.ts`).

This baseline is a snapshot, not a working build: import paths still point at
the old Reddit layout and the Devvit imports are still present. The commit
immediately after this tag adapts the code into a standalone Vite web app with
no Devvit dependency, and the Arbitrum work (smart contracts, wallet
integration, on-chain leaderboard) is built as separate commits on top.

The Arbitrum Open House Dubai buildathon allows existing products with
more-than-trivial development during the event. This tag is the pre-event
baseline; everything after it is the in-window Arbitrum work.
