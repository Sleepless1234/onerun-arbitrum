# One Run — a daily dungeon, one life (Arbitrum)

Entry for the **Arbitrum Open House Dubai: Online Buildathon** (HackQuest).
One Run is a daily seeded micro-roguelike dungeon game with a genuinely
on-chain game loop: the daily dungeon seed is committed on-chain before the
day starts, scores are submitted via commit/reveal, and streaks are tracked
on-chain. Positioned as a **daily-habit consumer-crypto product** — daily
seeded content as a retention mechanic, streaks as returning users, gameplay
as wallet onboarding — targeting **Best Promising Products**, with the Open
category as a stretch. There is no gaming track in this format; see
[research.md](research.md) for the evidence behind that positioning.

> **Deployment status: DEPLOYED to Arbitrum Sepolia (chain 421614) on 21 Nov 2026 22:26 WIB.**
> OneRunLeaderboard: `0x14cAa6B29463583E05d15cF6Ad662f6092a1Edf4`
> StreakBadge: `0xb06e3bABa413Ac2DE2339BF5AE5f59f1B437f608`
> OneRunEntitlements: `0xE9F5342F85f9C512f93A0B4CE8f8f4006242cA0F` (deployed 2 Dec 2026, Phase 1 cosmetics — testnet only)
> Both contracts Sourcify-verified (exact_match). Seed commitments
> pre-committed for days 20779–20808. Deployer
> `0x385CcA02e8F87c08Dd8ab12C4447F10fa5fd5BDd` holds ~0.0199 Arbitrum
> Sepolia ETH remaining. Explorer: https://sepolia.arbiscan.io
> The Anvil dry-run described under "Deployment" was a **local dry run
> only** that preceded the real deployment above. `app/src/lib/deployment.json`
> holds the live Arbitrum Sepolia addresses, so the app reads the on-chain
> seed verification and leaderboard by default; it falls back to offline
> practice mode only when no wallet or RPC is reachable.

## What it is

Every player plays the **same dungeon on the same UTC day**: a 13×9 grid
with 4 rooms, a secret room behind a cracked wall, enemies (slimes, bats,
skeletons, a brute guarding the exit), coins, hearts and a sword — all
generated deterministically from the date. One life: death ends the run.
Each weekday has a twist (Gold Rush, Slime Tide, Glass Heart, Second Wind,
Greed, Bat Swarm, Iron Will). Keyboard (arrows/WASD), tap, swipe and an
on-screen D-pad all work; the art is procedural canvas rendering in a warm
lantern-lit palette. No account needed to play; a wallet is only needed to
put a score on-chain.

## Architecture

```
arbitrum-dubai/
├── research.md                  buildathon research (requirements, judging, winners)
├── BASELINE.md                  provenance of the Reddit baseline (tag: reddit-baseline)
├── app/                         standalone web app (Vite + React 19 + Tailwind 4, no Devvit)
│   ├── src/shared/              game logic reused from the Reddit version:
│   │                            seeded dungeon gen + solver, modifiers, scoring
│   ├── src/game/                engine, canvas renderer, HUD, D-pad, leaderboard, result card,
│   │                            skins, wardrobe, season pass
│   ├── src/lib/chain.ts         viem over window.ethereum: reads, commit/reveal, badge claim
│   ├── src/lib/telegram.ts      Telegram Mini App shell (init, haptics, theme, user)
│   ├── src/lib/entitlements.ts  cosmetic ownership: on-chain + local testnet-preview grants
│   ├── src/lib/season.ts        Season of Embers: XP tiers, free/premium reward tracks
│   └── src/lib/deployment.json  deployed Arbitrum Sepolia contract addresses (live)
├── contracts/                   Foundry project (Solidity 0.8.24)
│   ├── src/OneRunLeaderboard.sol
│   ├── src/StreakBadge.sol      soulbound 7-day streak badge (minimal ERC-721)
│   ├── src/OneRunEntitlements.sol  soulbound cosmetic entitlements (testnet mock purchase)
│   ├── test/                    45 forge tests
│   ├── script/Deploy.s.sol      Sepolia deploy + 30 days of seed pre-commitments
│   ├── script/DeployEntitlements.s.sol  entitlements deploy (chain-id guarded to 421614)
│   └── scripts/write-deployment.mjs
└── docs/
    ├── demo-video-script.md     60–90s demo video outline
    └── TOURNAMENT-DESIGN.md     weekly skill tournament design (cosmetic prizes only)
```

### How the daily seed / leaderboard flow works

1. **Seed commitment (provably fair daily content).** A "day" is a UTC
   calendar day (`block.timestamp / 86400`). The seed commitment for a day
   is `keccak256(abi.encodePacked("ONE_RUN_SEED", day))` — anyone can
   recompute it. `commitDailySeed` stores it, but only **before the day
   starts** and only once; the deploy script pre-commits the next 30 days.
   The app reads `isSeedVerified(today)` and shows a "seed verified
   on-chain" badge when the stored commitment matches. The dungeon itself
   is generated client-side from the date, so the game is playable even
   before the contract is reachable.
2. **Play.** The client generates today's dungeon, the player runs it.
   Replays are allowed; only the best score per day counts on-chain.
3. **Submit (commit/reveal, two transactions).** The client commits
   `keccak256(player, day, score, salt)`, waits for the receipt, then
   reveals with the preimage. The commitment binds the submitting address,
   so nobody can copy another player's reveal. The contract keeps only the
   player's best score per day (a lower score never replaces a higher one)
   and rejects scores above a loose sanity cap (10,000 — a real run scores
   at most ~2,000). Reveals are accepted for today or yesterday (grace for
   runs that straddle midnight UTC).
4. **Streaks (on-chain).** Each recorded score updates the player's
   streak: consecutive days increment it, a missed day resets it to 1, a
   same-day replay leaves it unchanged, and a late yesterday-reveal never
   corrupts a streak that already includes today.
5. **Leaderboard (on-chain reads).** `getDayScores(day)` / `getAllTimeScores()`
   return raw entries; the client sorts and ranks them. No server, no
   database, no API key.
6. **Badge (stretch, done).** `StreakBadge` is a minimal soulbound ERC-721:
   a player with a 7+ day streak may claim exactly one badge; every
   transfer/approval path reverts. Metadata is an on-chain data URI.

### Honest anti-cheat note

Scores are submitted by the client, so **a player can submit a score they
did not earn**. Commit/reveal prevents front-running and copying another
player's reveal, and the 10,000-point cap rejects absurd values — but
neither proves a run happened. Real verifiability would need a server-side
signature oracle that replays and validates runs before signing a
submission; that is a deliberate stretch goal, **not** claimed here. The
on-chain guarantees are exactly: the dungeon seed was fixed before the day
started, each player's best score per day is tamper-evident, and streaks
are computed from recorded play days. Do not overclaim beyond this.

## Cosmetics, season pass & Telegram (Phase 1 — flagship build)

One Run is also the team's flagship casual-game product: people pay for
entertainment they enjoy — cosmetics and a season pass — never for
financial returns. Phase 1 (2 Dec 2026) builds that layer on testnet.

### Monetization model (entertainment only)

- **Cosmetic skins** (Wardrobe): six delver cloaks, purely visual. They
  never change stats, scores, or leaderboard standing.
- **Season pass — "Season of Embers"**: 10 tiers, XP = run score. The
  free track rewards everyone (Verdant/Ember cloaks, titles); the
  premium track adds Moonlit/Gilded/Void cloaks and a title. On testnet
  the premium unlock is a **free mock purchase, labeled as a testnet
  preview everywhere** — no payment rail exists in Phase 1. A production
  version would gate the same entitlement behind a real purchase.
- **Weekly skill tournament** (design only, [docs/TOURNAMENT-DESIGN.md](docs/TOURNAMENT-DESIGN.md)):
  best-3-of-7 daily scores from the existing commit/reveal data; prizes
  are a soulbound badge and an exclusive cloak. No entry fee, no cash.
- **No token, no prices, no earnings language anywhere.** Cosmetics and
  badges are soulbound identity, not assets.

### Entitlements: on-chain, soulbound

`OneRunEntitlements` (Arbitrum Sepolia, testnet only — the deploy script
refuses any other chain) records who owns which cosmetic
(`keccak256(slug)`, e.g. `skin:ember-cloak`). There is no transfer
function: entitlements can never leave their wallet, matching the
StreakBadge philosophy. The `mockPurchase` grant path is free on testnet
so the full unlock flow can be exercised end-to-end; it must never exist
on a network with real value. When no wallet is available (e.g. inside
Telegram), grants fall back to localStorage and are labeled "local
preview" in the UI — they do not sync across devices and are not
on-chain proof.

### Telegram Mini App

The same static build runs as a Telegram Mini App: `index.html` loads the
Telegram WebApp SDK, `src/lib/telegram.ts` handles `ready()`/`expand()`,
shell colors, safe areas, and haptics on game events. Inside Telegram
there is normally no injected wallet, so the game, wardrobe, and season
pass run fully in local mode; on-chain submission is offered via an
"Open in wallet browser" handoff. The Telegram user's name is used for a
greeting only — `initData` is **not** validated in Phase 1 (that needs a
bot backend; see "Pending user steps" in FLAGSHIP-PHASE1-REPORT.md).

## Provenance (existing product, in-window development)

One Run already exists as a Reddit game (Devvit) built for the "Game of
the Day" Devpost hackathon on 21 Nov 2026. The buildathon allows existing
products with more-than-trivial development during the event. This repo
preserves that split in git:

- Tag **`reddit-baseline`** — verbatim copy of the Reddit game code
  (shared logic + client UI; no Devvit/server code). See `BASELINE.md`.
- Every commit after it is the in-window Arbitrum work: the standalone
  web app, the smart contracts, wallet integration, on-chain leaderboard,
  seed verification, and the soulbound badge.

The original Reddit files were never modified (read-only source).

## Run locally

```bash
cd app
npm install
npm run dev          # http://localhost:5173 — practice mode until contracts deploy
```

With the contracts deployed and `src/lib/deployment.json` updated, the app
connects to Arbitrum Sepolia automatically; connect any injected wallet
(MetaMask etc.) to submit scores. Without a wallet or a reachable contract,
the game is fully playable in offline practice mode.

**As a Telegram Mini App:** serve the same build over HTTPS (e.g. the
GitHub Pages demo), create a bot with @BotFather, and set the bot's menu
button / Mini App URL to the page. No code changes are needed — the app
detects Telegram at runtime. Inside Telegram, on-chain actions degrade to
local mode with a wallet-browser handoff button.

## Tests & checks

```bash
# Contracts (45 tests)
cd contracts && forge test

# Web app (32 tests: reused game tests + chain hash/day tests + season,
# entitlements, and Telegram-shell tests; the live integration test is
# skipped unless LIVE_* env is set)
cd app && npm run test:unit && npm run test:types && npm run lint && npm run build
```

Live integration test (needs a deployed leaderboard + a funded key):

```bash
cd app
LIVE_RPC_URL=http://127.0.0.1:8545 \
LIVE_LEADERBOARD=0x... \
LIVE_PRIVATE_KEY=0x... \
npx vitest run src/lib/chain.live.test.ts
```

## Deployment

**Status: DEPLOYED to Arbitrum Sepolia on 21 Nov 2026 22:26 WIB** (see the
banner at the top for addresses). The deployer is a fresh throwaway keypair
generated for this project only. Its private key lives in
`contracts/.deployer-key` (mode 600, gitignored) and is **never printed**
anywhere. The public address is
`0x385CcA02e8F87c08Dd8ab12C4447F10fa5fd5BDd` — it was funded from testnet
faucets (0.05 Sepolia ETH via the Google Cloud faucet, then bridged/held as
Arbitrum Sepolia ETH; ~0.0199 ETH remained after deploy).

Faucet attempts (21 Nov 2026, all via API/curl — no browser):
Triangle (suspended), QuickNode (requires a mainnet balance on the wallet),
Zalalena (hCaptcha/Turnstile required), GetBlock (login + Turnstile),
BitBond (wallet + login), Bware Labs (down, Cloudflare 1016), L2Faucet
(device attestation), Chainlink (no direct API; wallet + captcha flow),
Sepolia PoW faucet (captcha required to start a session), Alchemy /
Thirdweb / LearnWeb3 / Google Cloud / Coinbase (accounts required). A
browser-based claim (e.g. Zalalena, no login, captcha only) is the fastest
remaining route — the parent agent is handling a Google Cloud faucet claim.

**Dry run (local Anvil, chain-id 421614 — NOT a real deployment):**
the full deploy script was run against a local Anvil chain on 21 Nov 2026
and succeeded: both contracts deployed, 30 seed commitments pre-committed
(days 20779–20808), and the live integration test passed against it
(seed verified, commit → reveal → leaderboard read). The Anvil addresses
(`0x5FbDB231…` / `0xe7f1725E…`) are local-only and were not kept.

Once the deployer is funded, the real deploy is:

```bash
cd contracts
export DEPLOYER_KEY=$(jq -r '.data[0].private_key' .deployer-key)
forge script script/Deploy.s.sol --rpc-url arbitrum-sepolia --broadcast
node scripts/write-deployment.mjs   # writes app/src/lib/deployment.json
# Sourcify verification (after deploy):
forge verify-contract --chain 421614 --verifier sourcify \
  <LEADERBOARD_ADDRESS> src/OneRunLeaderboard.sol:OneRunLeaderboard
forge verify-contract --chain 421614 --verifier sourcify \
  <BADGE_ADDRESS> src/StreakBadge.sol:StreakBadge
```

The Phase 1 entitlements contract deploys separately (done 2 Dec 2026 →
`0xE9F5342F85f9C512f93A0B4CE8f8f4006242cA0F`):

```bash
cd contracts
export DEPLOYER_KEY=$(jq -r '.data[0].private_key' .deployer-key)
forge script script/DeployEntitlements.s.sol --rpc-url arbitrum-sepolia --broadcast
# then set "entitlements" in app/src/lib/deployment.json to the logged address
```

**Never deploy to Arbitrum One mainnet** without explicit user approval
(real ETH + grant-agreement implications). The deploy script refuses any
chain other than 421614.

## Submission checklist (HackQuest)

Done:

- [x] Public-ready repo (this repo; push to GitHub when ready — not done by the agent)
- [x] Functional, demonstrable product: playable game + on-chain loop (proven on Anvil)
- [x] Smart contracts with tests (38 forge tests) + honest anti-cheat documentation
- [x] README with architecture + deployment proof (once deployed)
- [x] Demo video script outline ([docs/demo-video-script.md](docs/demo-video-script.md))

Still missing:

- [x] **Fund the deployer + deploy to Arbitrum Sepolia** — done 21 Nov 22:26 WIB; both contracts live + Sourcify-verified (see above)
- [x] **Sourcify verification** of the deployed contracts — done, both `exact_match` (21 Nov 2026)
- [ ] **Live demo hosting** (e.g. Vercel — the app is a static Vite build in `app/dist/`)
- [ ] **Demo video** (record from the script; must show the full loop incl. the on-chain tx)
  - Gameplay demo RECORDED 25 Nov 2026 (`demo-video.mp4`, 24s, 1920×1080): start screen with the live "seed verified on-chain" badge → bot playthrough of the 25 Nov dungeon (Glass Heart) → escape, FINAL SCORE 433 → "Connect wallet to submit your score" shown, NOT clicked. No wallet, no transactions. **Still missing for the full script Scene 3:** the commit → reveal wallet popups + Arbiscan reveal — needs a funded Sepolia wallet + 2 txs (not done here; no transactions were sent).
- [ ] **Pitch video** (separate HackQuest field)
- [x] **Cover image** for the HackQuest project page — done 21 Nov 22:31 WIB (`cover.png`, committed)
- [ ] **HackQuest account + registration** (deadline 5 Dec 2026 per brief — verify on the listing)
- [ ] **Public GitHub repo push** (agent does not push; the repo is git-ready)
- [ ] **Submission** before 6 Dec 2026 (per brief — verify on the listing)
- [ ] Mainnet decision: Arbitrum One deploy is a post-win milestone (50% of most prizes
      is paid only after mainnet launch + KPIs); not done here, needs user approval + ETH
