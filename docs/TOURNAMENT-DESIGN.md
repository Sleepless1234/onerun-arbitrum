# One Run — Weekly Skill Tournament (design)

Status: **design only** (Phase 1). No tournament contract exists yet; the
app shows a "coming soon" teaser. This document fixes the rules before
any code is written, so the implementation phase has no open questions.

## Principles

- **Skill only.** Ranking comes from playing the same seeded daily
  dungeons as everyone else. No entry fee, no cash prize, no token, no
  payout of any kind — now or later. Prizes are cosmetics and a
  soulbound badge: identity, not assets.
- **No new trust assumptions.** Scores already live on-chain through the
  existing commit/reveal flow. The tournament is a *reading* of that
  data, not a new scoring system.
- **Fun first.** The tournament must never distort the daily game:
  no exclusive dungeons, no paid advantages, no reason to play
  differently than you would for the daily board.

## Format

- **Window:** one UTC week, Monday 00:00 UTC → Sunday 23:59 UTC
  (7 daily dungeons).
- **Entry:** automatic. Every wallet that submits at least one score
  that week (existing `revealScore` flow) is entered. No registration,
  no fee, no stake.
- **Scoring:** sum of the player's **best 3 daily scores** across the
  week. Best-3-of-7 rewards consistency without punishing a missed day
  or one bad dungeon — it keeps the tournament winnable for casual
  players who play 3–4 days a week.
- **Tie-breakers, in order:** (1) higher single best day, (2) more days
  played that week, (3) earlier first submission of the week.
- **Standings:** computed client-side (or by any indexer) from
  `getDayScores(day)` for the 7 days of the week. Anyone can recompute
  the standings from chain data — the tournament table is a view, not a
  claim.

## Prizes (cosmetic only)

| Place | Prize |
|---|---|
| 1st | Soulbound "Tournament Champion" badge (new, modeled on StreakBadge) + exclusive **Champion's Cloak** skin entitlement (`skin:champion-cloak`) |
| 2nd–3rd | Soulbound "Tournament Finalist" badge + exclusive skin entitlement |
| Top 10% | Tournament title entitlement (`title:tournament-delver`) |
| Everyone who played ≥3 days | Participation title (`title:weekly-delver`) |

- Badges follow the StreakBadge pattern: minimal soulbound ERC-721,
  eligibility read live from on-chain data, `tokenURI` as an on-chain
  data URI, no admin mint.
- Skins/titles are granted as entitlements in OneRunEntitlements.

## Anti-cheat honesty

The known limitation of the base game applies unchanged: scores are
client-submitted, so commit/reveal prevents copying and front-running,
not fabrication. The leaderboard contract caps scores at a loose sanity
bound. For a cosmetics-only tournament this risk is acceptable and
stated plainly; a future verifiability upgrade (server-side replay
signatures) is a stretch goal shared with the base game, not a
tournament-specific promise. Tournament prizes carry no monetary value
precisely so that the incentive to fabricate stays near zero.

## Implementation sketch (Phase 2)

1. `TournamentBadge.sol` — clone of StreakBadge with eligibility =
   final tournament standing. Eligibility needs the week's standings,
   which are not stored on-chain today; two options:
   a. **Snapshot root:** after the week ends, anyone can submit the
      Merkle root of the final standings (computed from `getDayScores`);
      claims verify a Merkle proof against that root. First root wins,
      like seed commitments — but a wrong root is possible, so claims
      open only after a challenge window. More moving parts.
   b. **On-chain recompute:** the badge contract reads `getDayScores`
      for the 7 days and computes the caller's best-3 sum and rank
      directly at claim time. No trusted snapshot; gas cost grows with
      player count, acceptable at community scale.
   Option (b) is preferred: it keeps the "no admin, anyone can verify"
   property of the existing contracts.
2. Client: tournament tab showing the live weekly table (best-3 sums),
   countdown to week end, and claim buttons after Sunday 23:59 UTC.
3. Entitlement slugs reserved: `skin:champion-cloak`,
   `title:tournament-delver`, `title:weekly-delver`.

## Out of scope

Cash or token prizes, entry fees, wagering, paid boosts, exclusive
paid dungeons, and anything that would make a tournament result worth
money. If any of those ever appear, this design must be revisited from
scratch — they are not extensions of it.
