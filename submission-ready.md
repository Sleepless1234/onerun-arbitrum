# Arbitrum One Run — HackQuest submission-ready summary

Prepared 28 Nov 2026 (all steps approved by user 28 Nov 19:08 WIB).
Remaining: HackQuest account + registration + submit (BROWSER steps for
the parent agent). Registration closes 5 Dec 2026, submissions close
6 Dec 2026 — VERIFY both dates on the HackQuest listing at submit time.

## Paste-ready fields

**Project name:** One Run — a daily dungeon, one life (Arbitrum)

**One-liner:** A daily seeded micro-roguelike dungeon game whose game
loop is genuinely on-chain: the daily seed is committed on-chain before
the day starts, scores go through commit/reveal, and streaks are tracked
on-chain.

**Description:** see `hackquest-draft.md` § "Description" (full
paste-ready text, includes the honest limitation about client-submitted
scores).

**Category:** Open (Best Promising Products lane — no gaming track).

## Links (all live, verified 28 Nov 2026)

- Live demo: https://sleepless1234.github.io/onerun-arbitrum/
  (HTTP 200 verified; title "One Run — a daily dungeon, one life
  (Arbitrum)"; JS/CSS assets 200)
- GitHub (public): https://github.com/Sleepless1234/onerun-arbitrum
  (main + gh-pages branches; tag `reddit-baseline` pushed;
  .deployer-key verified absent from pushed tree)
- Pitch video (75s): `~/workspace/arbitrum-dubai/pitch-video.mp4`
  (also in repo root; upload to YouTube if the form needs a video URL)
- Demo video (24s gameplay): `~/workspace/arbitrum-dubai/demo-video.mp4`
- Cover image: `~/workspace/arbitrum-dubai/cover.png`

## Contracts (Arbitrum Sepolia, chain 421614, Sourcify exact_match)

- OneRunLeaderboard: 0x14cAa6B29463583E05d15cF6Ad662f6092a1Edf4
  https://sepolia.arbiscan.io/address/0x14cAa6B29463583E05d15cF6Ad662f6092a1Edf4
- StreakBadge (soulbound ERC-721): 0xb06e3bABa413Ac2DE2339BF5AE5f59f1B437f608
  https://sepolia.arbiscan.io/address/0xb06e3bABa413Ac2DE2339BF5AE5f59f1B437f608
- Deployer: 0x385CcA02e8F87c08Dd8ab12C4447F10fa5fd5BDd
- 30 daily seed commitments pre-committed (days 20779–20808)

## Browser steps for the parent agent

1. Create HackQuest account with soundstream1980@gmail.com (may need an
   OTP from the user).
2. Register for the Arbitrum Open House Dubai: Online Buildathon
   (by 5 Dec 2026).
3. Verify registration/submission dates on the listing.
4. Create project, paste fields above, upload cover.png + videos
   (YouTube upload if the form requires a video URL).
5. Submit before 6 Dec 2026.

## Notes / blockers

- Prize still officially "Announcing Soon" ($30,000 per aggregators,
  unverified).
- Pitch video Scene 3 (commit/reveal) is text cards, not live wallet
  footage — optional upgrade needs 2 testnet txs from the deployer
  (~0.0199 Arb Sepolia ETH available).
- Mainnet: NOT now — post-win milestone only, explicit approval +
  real ETH required.
