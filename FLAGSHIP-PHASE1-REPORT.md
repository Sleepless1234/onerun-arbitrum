# One Run on-chain — Flagship Phase 1 build report

Date: 2 Dec 2026 · Builder: Muse (subagent) · Repo: Sleepless1234/onerun-arbitrum
Commit: `0b4feeb` (main) · Demo deploy: `6b6b983` (gh-pages)
Live demo: https://sleepless1234.github.io/onerun-arbitrum/ (verified serving the new build)

Phase 1 goal: turn the existing Arbitrum One Run build into the flagship
casual-game product — Telegram Mini App distribution + entertainment
monetization (cosmetics, season pass) — testnet only, no token, no real
money, no return promises anywhere.

## What was built

### 1. Telegram Mini App integration
- `app/index.html` loads the Telegram WebApp SDK; `viewport-fit=cover` +
  theme-color for the Mini App shell.
- New `app/src/lib/telegram.ts`: `ready()`/`expand()`, header/background
  colors matched to the game shell, theme params mirrored to CSS vars,
  vertical-swipe lock, haptics (impact on hits/kills/pickups, success on
  secret/win, error on death, selection on equip), Telegram user greeting.
- Graceful wallet degradation: with no injected wallet (the normal case
  inside Telegram), the game/wardrobe/season pass run fully in local
  mode; the connect button is replaced by an explanation + an "Open in
  wallet browser" handoff. ResultCard shows the same honest local-mode
  note instead of a dead connect button.
- Mobile-first: safe-area insets in CSS, existing 520px column layout.
- Honest limit: `initData` is used for display only, NOT validated
  (validation needs a bot backend — later phase).

### 2. Cosmetic skins (Wardrobe)
- Six cloaks (Wanderer default, Verdant, Ember, Moonlit, Gilded, Void),
  procedural palettes wired into the canvas renderer (`src/game/skins.ts`,
  `render.ts`, `DungeonCanvas.tsx`), Wardrobe picker UI with ownership
  labels (on-chain vs local preview). Purely visual — no gameplay effect.

### 3. Season pass — "Season of Embers"
- 10 tiers; XP = run score (local progression meter, not a currency).
- Free track: Lanternbearer title (T2), Verdant Cloak (T4), Ember Cloak
  (T7), Ember Warden title (T10).
- Premium track: Moonlit Cloak (T1), Gilded Cloak (T5), Gilded Delver
  title (T8), Void Cloak (T10).
- Premium unlock = free mock purchase, labeled "Testnet preview — this
  unlock is free and no payment is taken" in the UI. No prices anywhere.

### 4. Entitlements — on-chain, soulbound (design choice)
**Choice: on-chain soulbound registry** (`OneRunEntitlements`), not
signed off-chain entitlements. Why: there is no server in this product,
so a signing key would have to live in client code (public = forgeable);
an on-chain registry is publicly verifiable, needs no backend, matches
the existing StreakBadge soulbound philosophy, and reads with one batch
call. `mockPurchase` grants for free on testnet so the whole flow is
exercisable; the deploy script hard-requires chain 421614 so the free
grant can never exist on a value-bearing network. Without a wallet,
grants fall back to localStorage labeled "local preview".

Deployed 2 Dec 2026 to Arbitrum Sepolia:
`0xE9F5342F85f9C512f93A0B4CE8f8f4006242cA0F` (existing throwaway deployer,
~0.000023 testnet ETH). Flow proven live: mockPurchase tx
`0xa3f0c15c49ea4d65f63ed73bc19d241723286b1d32fbd46ae05858e060f3497b`,
`hasEntitlement` read back `true`.

### 5. Skill tournament (design doc)
`docs/TOURNAMENT-DESIGN.md`: weekly best-3-of-7 from existing
commit/reveal data; prizes = soulbound badge + exclusive cloak; no entry
fee, no cash; Phase 2 implementation sketch prefers on-chain recompute
over a trusted snapshot. App shows a "coming soon" teaser.

## Files changed

New: `contracts/src/OneRunEntitlements.sol`,
`contracts/test/OneRunEntitlements.t.sol`,
`contracts/script/DeployEntitlements.s.sol`,
`app/src/lib/telegram.ts`, `app/src/lib/entitlements.ts`,
`app/src/lib/season.ts`, `app/src/game/skins.ts`,
`app/src/game/Wardrobe.tsx`, `app/src/game/SeasonPass.tsx`,
`app/src/lib/telegram.test.ts`, `app/src/lib/entitlements.test.ts`,
`app/src/lib/season.test.ts`, `docs/TOURNAMENT-DESIGN.md`.

Modified: `app/src/App.tsx`, `app/src/game/render.ts`,
`app/src/game/DungeonCanvas.tsx`, `app/src/game/ResultCard.tsx`,
`app/src/lib/chain.ts`, `app/src/lib/deployment.json`, `app/index.html`,
`app/src/index.css`, `README.md`.

Untouched: OneRunLeaderboard + StreakBadge (contracts and addresses),
game engine/shared logic, the Reddit/Devvit original.

## Test evidence

- `forge test`: **45 passed** (38 existing + 7 new entitlements tests).
- `npm run test:unit`: **32 passed**, 1 skipped (live integration test,
  env-gated as before) — was 15 before Phase 1.
- `npm run test:types` (tsc --noEmit): clean. `npm run lint`: clean.
- `npm run build`: clean (pre-existing chunk-size warning only).
- Live testnet check: entitlements deploy + mockPurchase + read-back
  verified on Arbitrum Sepolia (tx above).
- Live demo: GitHub Pages verified serving the Phase 1 build
  (Telegram SDK tag + new asset hash present).

## Pending user steps (not done by the agent)

1. **Create the Telegram bot via @BotFather** (user's phone/account):
   create bot → set its Mini App / menu-button URL to
   https://sleepless1234.github.io/onerun-arbitrum/ → the game then opens
   inside Telegram. No bot token was created or used by the agent.
2. **Try the Mini App on a real phone** once the bot exists: check
   haptics, expand behavior, and the wallet-browser handoff.
3. **Decide the production premium-pass price/rail** when moving beyond
   testnet (Phase 1 deliberately has no payment integration).

## What remains for later phases

- Bot backend: validate Telegram `initData`, bot commands/notifications.
- Tournament implementation (TournamentBadge + weekly standings UI).
- Real payment rail for the premium pass (replaces mockPurchase grants).
- Mainnet decision: needs explicit user approval + real ETH — not part
  of Phase 1.
