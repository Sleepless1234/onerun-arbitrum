# HackQuest project page — DRAFT (paste-ready, 25 Nov 2026)

> Prepared for the Arbitrum Open House Dubai: Online Buildathon.
> Registration until 5 Dec 2026, submissions close 6 Dec 2026 (per brief —
> VERIFY both dates on the HackQuest listing before submitting).
> Category: Open (Best Promising Products lane — there is no gaming track).
> Still needed before submit: live demo URL, public GitHub URL, pitch video URL.

## Project name
One Run — a daily dungeon, one life (Arbitrum)

## One-liner
A daily seeded micro-roguelike dungeon game whose game loop is genuinely
on-chain: the daily seed is committed on-chain before the day starts,
scores go through commit/reveal, and streaks are tracked on-chain.

## Description (paste into HackQuest "Project description")
Every player plays the same dungeon on the same UTC day: a 13×9 grid with
4 rooms, a secret room behind a cracked wall, enemies (slimes, bats,
skeletons, a brute guarding the exit), coins, hearts and a sword — all
generated deterministically from the date. One life: death ends the run.
Each weekday has a twist (Gold Rush, Slime Tide, Glass Heart, Second Wind,
Greed, Bat Swarm, Iron Will). Keyboard (arrows/WASD), tap, swipe and an
on-screen D-pad all work. No account is needed to play; a wallet is only
needed to put a score on-chain.

Why Arbitrum: daily seeded content is the retention mechanic, streaks
bring players back, and gameplay onboards wallets — a daily-habit
consumer-crypto product. The on-chain guarantees are exact: the dungeon
seed was fixed before the day started (anyone can recompute
keccak256("ONE_RUN_SEED", day)), each player's best score per day is
tamper-evident via commit/reveal, and streaks are computed from recorded
play days. A 7-day streak earns a soulbound (non-transferable) ERC-721
badge. We are honest about the limit: client-submitted scores cannot
prove a run happened; a server-side signature oracle that replays runs is
the documented stretch goal, not claimed here.

Existing product, in-window development: One Run began as a Reddit
(Devvit) game on 21 Nov 2026. The git tag `reddit-baseline` preserves
that baseline verbatim; every commit after it is the in-window Arbitrum
work (standalone web app, smart contracts, wallet integration, on-chain
leaderboard, seed verification, soulbound badge).

## Links (fill in at submit time)
- Live demo: [TODO — Vercel/Netlify URL of app/dist]
- GitHub (public): [TODO — push this repo; .deployer-key is gitignored]
- Demo video (gameplay, 24s): demo-video.mp4 — [TODO upload; full Scene 3
  commit/reveal footage still needs a funded Sepolia wallet + 2 txs]
- Pitch video (60–90s, separate field): [TODO — script in
  docs/demo-video-script.md]
- Cover image: cover.png

## Contracts (Arbitrum Sepolia, chain 421614, Sourcify exact_match)
- OneRunLeaderboard: 0x14cAa6B29463583E05d15cF6Ad662f6092a1Edf4
  https://sepolia.arbiscan.io/address/0x14cAa6B29463583E05d15cF6Ad662f6092a1Edf4
- StreakBadge (soulbound ERC-721): 0xb06e3bABa413Ac2DE2339BF5AE5f59f1B437f608
  https://sepolia.arbiscan.io/address/0xb06e3bABa413Ac2DE2339BF5AE5f59f1B437f608
- Deployer: 0x385CcA02e8F87c08Dd8ab12C4447F10fa5fd5BDd (~0.0199 Arb Sepolia ETH left)
- 30 daily seed commitments pre-committed (days 20779–20808)

## Pitch video script (60–90s, captions carry it — no voiceover needed)
1. (0–8s) Start screen + "seed verified on-chain" badge → Arbiscan.
   Caption: "One dungeon a day. The seed is fixed on-chain before the day starts."
2. (8–35s) Play a run: kill, coins, secret room, Lantern Blast, stairs.
   Caption: "A real game, not a leaderboard demo. One life."
3. (35–58s) Submit score: commit popup → reveal popup → rank card → Arbiscan tx.
   Caption: "Commit → reveal. Tamper-evident scores, on-chain streaks."
4. (58–75s) Leaderboard tabs + 7-day soulbound badge panel + tomorrow's twist.
   Caption: "Daily content retains. Streaks return players. Gameplay onboards wallets."
   End card: demo URL + contract links.

## Submission checklist
- [ ] Create HackQuest account (soundstream1980@gmail.com) + register (by 5 Dec)
- [ ] Deploy app/dist to Vercel/Netlify → paste live demo URL above
- [ ] Push repo to public GitHub (confirm .deployer-key NOT included) → paste URL
- [ ] Record Scene 3 (commit/reveal with funded Sepolia wallet) + pitch video → upload
- [ ] Verify submission/registration dates on the HackQuest listing
- [ ] Submit before 6 Dec 2026
- [ ] Mainnet: NOT now — post-win milestone only, needs explicit approval + real ETH
