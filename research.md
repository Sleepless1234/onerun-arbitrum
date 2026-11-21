# Arbitrum Open House Dubai: Online Buildathon — Research

Researched 21 Nov 2026 (WIB). Sources are linked inline; anything marked UNVERIFIED could not be confirmed from public pages accessible without sign-in.

## TL;DR

- **Dubai's official prize is still "Announcing Soon."** The $30,000 figure comes from a third-party aggregator only — do not treat it as confirmed. (Note: the NYC edition's total pool was also $30,000, so the figure is plausible, but it is not official.)
- **There is no dedicated gaming track in the Open House format.** Past editions ran an Open/General category plus a frontier category (AI Agentic in London, Promising Products in Singapore). Gaming is listed as an allowed theme for Dubai, but it competes in the Open category against finance products.
- **Every named winner across all editions is a finance product** (perps, RWA yield, risk ratings, lending, escrow, prediction markets, liquidity vaults). Zero gaming winners found. Winners overwhelmingly had **live products with real traction** (TVL, volume, mainnet deployments), not just demos.
- The realistic prize lane for a game is **Best Promising Products** (novel consumer product), with the Open category as the stretch goal.
- The buildathon is a **funnel**: top-3 buildathon teams get confirmed seats at the in-person Founder House, where a separate, larger pool ($300K in London/Singapore) is awarded. Winners keep winning — Atoma won both the Singapore Buildathon and Founder House.

---

## (a) Submission requirements checklist

### Dubai edition — confirmed from official pages

Sources: https://arbitrum-dubai.hackquest.io/ and https://www.hackquest.io/hackathons/Arbitrum-Open-House-Dubai-Online-Buildathon (both fetched 21 Nov 2026).

- [ ] **Register on HackQuest** before the registration deadline (5 Dec 2026 per brief — NOT visible in the fetched page text; verify on the listing).
- [ ] **Submit before 6 Dec 2026** (per brief — NOT visible in the fetched page text; verify on the listing).
- [ ] **Build with Stylus (Rust) or Solidity.**
- [ ] **Deploy on Arbitrum One or your own Orbit chain** (Dubai listing). The standard terms also allow **Arbitrum Sepolia** — see below.
- [ ] **Themes:** DeFi, Gaming, Social, Tools, "or something entirely new."
- [ ] **Existing products allowed** ("Bring an existing product or start from scratch") — but see the "more than trivial development" rule below.
- [ ] **Prize: "Announcing Soon"** on the official page. Aggregator devgrantsdaily lists a $30,000 prize pool — UNVERIFIED.
- [ ] **Founder House Dubai: "Coming Soon"** on the landing page — dates and prize pool unknown.

### Standard Open House terms (São Paulo T&C, used as proxy — Dubai-specific T&C not found)

Source: São Paulo Buildathon Terms & Conditions, openhouse.arbitrum.io, last updated 19 Nov 2026. This is the current standard template; Dubai's terms are presumed near-identical but were not located.

- [ ] **Eligibility:** 18+; open worldwide except sanctioned jurisdictions (US/UK/EU lists). Organizers' employees/contractors, sponsors, judges and immediate family excluded.
- [ ] **Original work OR existing work adjusted during the Buildathon** — "more than trivial development of the code base." (⚠️ A Singapore entrant's judging-readiness doc notes the attached Code of Conduct says "actual development must not begin before the event" — preserve the pre-event baseline in git and ship a substantive in-window feature; see Recommendation.)
- [ ] **Deployed on Arbitrum Sepolia, Arbitrum One, or a custom Orbit Chain.**
- [ ] **Functional and demonstrable at the time of submission.** Late submissions are not accepted.
- [ ] **Include all required documentation and access information** as specified in the submission guidelines.
- [ ] **Prizes paid in USDG on Arbitrum One**, to the wallet provided during registration. Winners must complete compliance/AML and **sign a grant agreement** with the Arbitrum Foundation or forfeit.
- [ ] **Prize split (except Promising Products track): 50% upfront on winning + grant agreement, 50% only after (a) successful mainnet launch on an Arbitrum chain, (b) meeting mutually agreed KPI(s), (c) future investment rights for the Foundation.** The project must also build **exclusively on an Arbitrum chain** under the grant agreement.
- [ ] **Robinhood Chain reservation (in the template):** in any track with three prizes, at least 1 of 3 is reserved for a Robinhood Chain project and at least 1 of 3 for an Arbitrum project. ⚠️ Dubai pages do not mention Robinhood Chain at all — whether this applies to Dubai is UNVERIFIED.
- [ ] **IP:** you keep ownership; organizers/sponsors get a royalty-free license to use, display, and promote your submission. Your name/likeness may be used in marketing; contact details shared with sponsors/advertising partners.

### HackQuest submission mechanics (evidenced from a Singapore entrant's public repo)

Source: Signal402 (X402AiPolyMarket) `docs/judging-readiness.md` — a Singapore Buildathon entrant's own submission checklist, citing the official HackQuest event page. This shows what a complete HackQuest project page contains:

- [ ] **HackQuest project page** with a readiness score (Signal402 reached 100/100).
- [ ] **Cover image** uploaded to HackQuest.
- [ ] **Demo video AND pitch video** (separate fields on the project page).
- [ ] **GitHub repo link** (public).
- [ ] **Live demo URL** (Signal402 used a Vercel deployment).
- [ ] **Deployed contract addresses with explorer links** (Arbiscan / Sepolia Arbiscan transaction + address links).
- [ ] **Source verification** — Sourcify exact-match for creation and runtime bytecode (Signal402's standard of evidence; Arbiscan auto-verification can hit daily limits, so Sourcify is the fallback proof).
- [ ] **README** documenting features, tech stack, deployment proof.
- [ ] **Submission window** on HackQuest (Singapore's was Sep 14 01:01 – Oct 4 23:59 Asia/Shanghai; the terms stated a different deadline — operate to the earlier one).

### Prize structure (template — NOT Dubai-confirmed)

| | Singapore / London Buildathon | São Paulo Buildathon (current template) |
|---|---|---|
| Overall 1st / 2nd / 3rd | $40K / $20K / $10K | $30K / $15K / $10K USDG |
| Frontier track (Agentic AI in London; Promising Products in Singapore/São Paulo) 1st / 2nd / 3rd | $15K total ($7K / $5K / $3K in Singapore) | $7K / $5K / $3K USDG |
| Milestone grants (case-by-case) | up to $30K | up to $30K USDG |
| **Total** | **$115K** | **$100K** |

Dubai aggregator figure ($30K total) matches neither template — it matches the NYC edition's $30K total instead. Treat Dubai's pool as unknown until the official page updates.

---

## (b) Judging / how it works

### Format (consistent across NYC → London → Singapore → São Paulo)

Two phases, run as one program:

1. **Phase 1 — Online Buildathon (3 weeks).** Open to all; build an MVP on Arbitrum. Top-3 teams earn **confirmed seats at Founder House**.
2. **Phase 2 — In-person Founder House (3 days, ~1 month later).** Application-only (or via buildathon win); mentorship, product/GTM sessions, live pitches on day 3; separate $300K pool in London/Singapore.

Dubai Founder House is listed as "Coming Soon" — no dates yet.

### Judging criteria

**From the official Terms (São Paulo template, §6.1):** a panel of judges appointed solely by the Organizers; decisions final, no appeal. Criteria:

1. Innovation
2. Technical implementation
3. Use of Arbitrum technology
4. Potential impact
5. Presentation quality
6. **Novelty — bonus consideration**

**From the public HackQuest page (Singapore, per the Signal402 doc):** four criteria, worded differently:

1. Smart contract quality
2. Product-Market Fit
3. Innovation and Creativity
4. Real Problem Solving

Practical reading: judges score the working product, the quality and depth of the on-chain implementation, whether it solves a real problem for a real user, and how well it is presented (demo + pitch). Novelty is an explicit bonus, not a core criterion.

### Field size (expect a crowded field)

| Edition | Participants | Submissions | Paid spots (buildathon) |
|---|---|---|---|
| NYC (Mar 2026) | 1,700+ builders | 177 | 6 + grants |
| London (25 May–14 Jun 2026) | 775–782 builders | 278 | 6 + grants |
| Singapore (14 Sep–4 Oct 2026) | 1,266+ | not published | 6 + grants |
| São Paulo (live now) | 34+ (early) | — | 6 + grants |
| Dubai | **unknown — not visible on public pages** | — | unknown |

London: 278 submissions competing for 6 paid places (~2% win rate). Singapore had ~1,266 participants for the same 6 spots.

### Workshops / support

Workshops and feedback sessions run during the buildathon (via the Arbitrum Discord `#open-house` channel in Singapore's case); the Singapore page "strongly encourages attending feedback sessions." Technical support via the event Discord.

---

## (c) Winner-pattern findings with evidence

### Singapore Buildathon winners (14 Sep–4 Oct 2026)

Announced via Arbitrum's X post, 16 Oct 2026 (quoted in CryptoCompass and HTX): **@zona_io, @AquaZero0, @atoma_fi, @LockgateFinance, @peridotprotocol, @AutoRangexyz**. Individual placements were not published in any retrievable source.

Named winners identified:

- **Atoma** — market-neutral RWA yield layer for tokenized stock perps on Arbitrum and Robinhood Chain. **Live since July 2026 with $357K TVL and $44.7K earned by depositors** at the time of winning. Went on to win **Founder House Singapore 1st place ($60K)**. Source: blog.arbitrum.foundation, "From Founder House Singapore to Market: $300K for 9 Standout Teams."
- **AutoRange** — non-custodial Uniswap V3 concentrated-liquidity vault platform (keeper agent rebalances positions; EIP-1167 vault clones). **$463,023 TVL as of 20 Nov 2026**, largest share on Arbitrum ($192,905). Source: defillama.com/protocol/autorange.
- zona_io, AquaZero, Lockgate Finance, Peridot Protocol — names confirmed as winners; what each builds could not be verified from retrievable sources. (A "Zoned Protocol" AI wealth-management site exists at zoned.online, but its connection to @zona_io is unconfirmed — do not assert it.)

### London Buildathon winners (25 May–14 Jun 2026; 782 builders, 278 submissions, $85K prizes)

Winner announcement was X-only; full list not retrievable. Two placements verified:

- **2nd place, Open Category ($20K) — Capricorn (formerly aPriori)**: RWA liquidity on Robinhood Chain. Source: arcolife.in (team member Archit Sharma's site).
- **3rd place, Open Category ($10K) — Denaria Finance**: fully onchain perpetuals trading engine, implementing **Arbitrum Stylus** in its trading engine for cheaper execution. Launched on Arbitrum One 14 Sep 2026; **$3.9M in perps volume and 2,081 positions in its first month**. Source: paragraph.com/@denariafinance; blog.arbitrum.foundation Builder's Block #020 and #028.
- **1st place ($40K) and all three AI Agentic category winners — names NOT retrievable** (announcement was an X post; X content not accessible via text fetch). Recorded as an open question.

### Founder House Singapore winners (23–25 Oct 2026; $300K — separate phase, included because it shows what the same judges reward)

Source: blog.arbitrum.foundation, "From Founder House Singapore to Market: $300K for 9 Standout Teams" (4 Nov 2026).

- **General 1st ($60K) — Atoma** (see above).
- **General 2nd ($40K) — Kurtosis**: layer-by-layer risk ratings for onchain yield positions; **running vault strategies with $800K TVL**.
- **General 3rd (shared, $20K) — Chainwall** (self-custodial control layer for onchain operations) and **WageFlow** (programmable settlement/liquidity network for wage-linked finance).
- **Robinhood Founder-in-Residence ($60K) — Hyperloop Finance**: non-liquidative lending pairing each loan with a matching put option.
- **Robinhood Innovation Award ($30K) — Fables**: market-aware ve(3,3) DEX on Uniswap v4, **already deployed on Robinhood Chain**.
- **Promising Products — StockRip ($10K)** (onchain randomized acquisition mechanism for tokenized stocks), **Vexi ($6K)** (options markets on US equity tokens), **Tawf Finance ($4K)** (tokenization infrastructure for Sharia-compliant rural bank yields).

### NYC Founder House winners (Mar 2026; for the pattern across editions)

Source: blog.arbitrum.foundation, "Open House London: Registration Is Now Open."

- **Kustodia, 1st ($60K)**: programmable escrow across real estate and automotive — fiat to stablecoin, **no wallet required**.
- **Laytus, 2nd**: structured prediction market protocol for mispriced correlated risk.
- **EqualFi, 3rd**: **live on Robinhood Chain testnet with nine index tokens** across crypto and stock baskets.
- **Tilt Protocol, $100K Robinhood Founder-in-Residence**: AI-driven management layer on tokenized RWAs, built natively on Robinhood Chain.
- **Bond.Credit, $50K Robinhood Innovation Award**: credit underwriting engine for autonomous trading agents.

### The patterns

1. **Finance primitives win; games have never won.** Every named winner in NYC, London, and Singapore — buildathon and Founder House alike — is DeFi/RWA/payments/risk infrastructure: perps engines, RWA yield layers, risk ratings, lending, escrow, prediction markets, liquidity vaults, DEXs. CryptoGames.gg, covering Singapore, wrote explicitly: *"There is no gaming track… The Buildathon is pitched at teams building novel financial applications on Arbitrum."* Gaming is an allowed Dubai theme, but no evidence exists that judges reward it.
2. **Live traction beats a demo.** The winners that can be checked were already live with real numbers when they won: Atoma $357K TVL, Kurtosis $800K TVL, AutoRange $463K TVL, Denaria $3.9M volume in month one, Fables deployed on Robinhood Chain, EqualFi live on testnet with 9 tokens. The program's own framing is "turning early-stage onchain products into launch-ready businesses," and Founder House explicitly shifts emphasis to "product-market fit, distribution, fundraising and go-to-market execution" (ChainReport). A polished prototype can place — Denaria came out of stealth *at* the buildathon — but it was a working product with a live launch days later.
3. **Deep Arbitrum-native tech is rewarded.** Denaria won partly on Stylus implementation inside a real trading engine; multiple winners built on Robinhood Chain (with reserved prize slots in every edition so far); Orbit/custom chains are named as first-class options. "Use of Arbitrum technology" is a scored criterion — a thin EVM deployment scores weakly.
4. **The buildathon is a funnel, not a finish line.** Top-3 buildathon teams get confirmed Founder House seats, where the pool is ~3x larger ($300K vs $85–115K). Atoma won the Singapore Buildathon, then won Founder House 1st place. Denaria placed 3rd in London, launched on mainnet, and is now a featured ecosystem project. The prize money itself is also back-loaded: 50% only after mainnet launch + agreed KPIs.
5. **Submission quality is table stakes, not a differentiator.** The Signal402 entrant doc shows the expected standard of evidence: live deployed app, Sourcify-verified contracts, explorer receipts, demo + pitch videos, README. Judges review ~278 submissions; a broken demo or unverified contract is an easy filter-out.
6. **Novelty is a real but secondary lever.** The terms give novelty "bonus consideration," and the frontier track (Agentic AI / Promising Products) exists precisely for unusual ideas — e.g. Cork/bond.credit/Zyfai's agent-to-agent risk trade at Founder House London (first autonomous agents negotiating, pricing, and settling a risk contract onchain with real capital; source: cork.tech blog, Aug 2026). Novelty wins when it is *demonstrated live*, not claimed.

---

## (d) Concept recommendation

### Verdict: build One Run — but reposition it, and set expectations honestly

**Challenge to the premise:** the "gaming track" framing is wrong. There is no gaming track in the Open House format; Dubai lists Gaming as an allowed *theme*, and the entry will compete in the Open category (plus the frontier track) against finance products that judges have rewarded in every edition. A game has never won an Open House buildathon. That does not make the entry futile — it changes the target and the pitch.

**Recommended positioning:**

- **Primary target: Best Promising Products** (the frontier track; $7K/$5K/$3K in the current template). A novel consumer product with a genuinely on-chain mechanic is exactly what this track is for, and it is paid in full without the 50/50 milestone split.
- **Stretch target: Open category.** Only reachable if the game demonstrates real on-chain depth and some live usage signal (plays, scores submitted on-chain, returning players) before judging.
- **Secondary prize: the Founder House seat.** A top-3 Open finish also buys a seat at Founder House Dubai and a shot at the larger pool — worth naming in the submission's roadmap section.

**What would make this entry stand out in a crowded field:**

1. **A genuinely on-chain game loop, not a leaderboard bolt-on.** The single biggest differentiator available: the daily dungeon seed, score submission, and streaks should be verifiable on-chain (e.g. commit/reveal score submission, daily-seed hash committed in advance so runs are provably fair). This is the kind of thing judges can *verify* in two clicks on Arbiscan, and it directly scores "Smart contract quality" and "Use of Arbitrum technology." A game whose contracts only store a high-score table will read as a web game with a wallet attached.
2. **Novelty that is demonstrable in 60 seconds.** No gaming winner exists in this program — a polished, instantly playable daily roguelike is differentiated by category alone. The demo video must show: open the page → connect wallet (or play instantly) → play a run → score lands on-chain → streak updates. If a judge can play it in the browser without setup, it beats 90% of submissions on first impression.
3. **Consumer-crypto framing in the pitch.** Judges think in PMF and impact terms. Frame One Run as a *daily-habit consumer crypto product*: daily seeded content = retention mechanic, streaks = returning users, gameplay = wallet onboarding for non-crypto users. That speaks their language; "fun game" does not.

**Highest-leverage build priorities (in order):**

1. **Fully playable, polished live demo + 2-minute demo video + pitch video.** Presentation quality is a scored criterion and the first filter across ~278 submissions. The game must be playable in-browser with zero setup; the video must show the full loop including the on-chain transaction.
2. **Real, verified on-chain game loop on Arbitrum Sepolia (minimum) — Arbitrum One if mainnet-ready.** Verified contracts (Sourcify exact-match + Arbiscan links), daily seed commitment, score/streak submission. Consider implementing the leaderboard/seed logic in **Stylus (Rust)** — judges demonstrably rewarded Stylus use (Denaria), and it strengthens the "Use of Arbitrum technology" score. Do not deploy a token; no winner needed one, and it adds compliance risk.
3. **One novel on-chain mechanic, done well.** Best candidate: verifiable daily dungeon (seed hash committed on-chain before the day starts; anyone can verify the dungeon was fairly generated) + streak-based soulbound achievement NFTs. This is the "novelty bonus" item and the Promising Products pitch.
4. **Prove the in-window work.** One Run already exists as a Reddit game. The terms allow existing work *only* with more-than-trivial development during the buildathon, and the Code of Conduct warns against pre-event development. Keep the Reddit version as a tagged pre-event baseline in git; make the Arbitrum work (contracts, wallet integration, on-chain leaderboard, seed verification, new UI) a clearly separate, in-window body of work, and say so explicitly in the README/submission. Do not hide the Reddit origin — disclose it as the baseline the Arbitrum version builds on.
5. **Ship early enough to show usage.** Even a small number of real on-chain plays before judging (crew playtests, friends) is a stronger PMF signal than zero. Every day of live play before the deadline helps.

**What the evidence does NOT support:**

- That a game can win the Open category's top prizes — no precedent exists; treat it as a stretch, not the plan.
- That the $30,000 Dubai pool is confirmed — it is aggregator-reported only.
- That Robinhood Chain deployment helps in Dubai — the Dubai pages never mention Robinhood; the reservation existed in London/Singapore because Robinhood co-sponsored those editions. Check the Dubai T&C when published before investing in a Robinhood deployment.
- That a token, prize pool, or play-to-earn mechanic helps — no winner used one; it adds regulatory and scope risk for zero evidenced upside.

---

## (e) Open questions (could not verify)

1. **Dubai prize pool and tracks** — official page says "Announcing Soon"; $30,000 is aggregator-reported (devgrantsdaily) only. Track structure (Open + Promising Products? Agentic?) unknown.
2. **Dubai dates** — submission close 6 Dec 2026 and registration until 5 Dec come from the task brief; neither date appeared in the fetched HackQuest listing or landing-page text. Winner-announcement date unknown.
3. **Dubai Terms & Conditions** — no Dubai-specific T&C PDF found (only the São Paulo template, updated 19 Nov 2026). Prize split, Robinhood reservation, and grant-agreement terms for Dubai are therefore presumed, not confirmed.
4. **Dubai participant count** — not visible on any public page. (Oddity: the Dubai subdomain's Explore page lists São Paulo as the only "Live" buildathon; the Dubai buildathon does not appear there — the Dubai edition may be managed through the hackquest.io listing directly.)
5. **Whether a Dubai Founder House exists, and when** — landing page says "Coming Soon."
6. **London Buildathon 1st-place winner ($40K) and AI Agentic category winners** — announced on X only; not retrievable via text search.
7. **Singapore Buildathon placements** — the six winner names are confirmed (Arbitrum X post, 16 Oct 2026) but not their 1st/2nd/3rd order; what zona_io, AquaZero, Lockgate Finance, and Peridot Protocol build could not be verified.
8. **Exact HackQuest submission form fields for Dubai** — inferred from the Singapore entrant evidence (demo + pitch videos, repo, live URL, contract addresses); the Dubai form itself requires sign-in to view.
9. **Judging panel composition** — "appointed solely by the Organizers"; names not published.

---

## Sources

- https://arbitrum-dubai.hackquest.io/ (landing page; prize "Announcing Soon"; archive cards)
- https://www.hackquest.io/hackathons/Arbitrum-Open-House-Dubai-Online-Buildathon (Dubai listing)
- https://openhouse.arbitrum.io/sao_paulo_version_open_house_buildathon_terms_and_conditions.pdf (standard T&C template)
- https://blog.arbitrum.foundation/open-house-london-registration-is-now-open/ (London prize breakdown; NYC winners)
- https://blog.arbitrum.foundation/open-house-singapore-applications-are-now-open/ (Singapore prize breakdown)
- https://blog.arbitrum.foundation/builders-block-020-final-call-for-founder-house-london-why-enterprises-choose-arbitrum/ (London buildathon: 782 builders, 278 submissions, $85K)
- https://blog.arbitrum.foundation/builders-block-028-opportunities-for-teams-building-with-usdg-join-us-during-devcon-at-arbiverse-mumbai/ (Singapore buildathon winners note; Denaria)
- https://blog.arbitrum.foundation/from-founder-house-singapore-to-market-300k-for-9-standout-teams/ (Founder House Singapore winners)
- https://blog.arbitrum.foundation/arbitrum-founder-house-london-apply-now-to-launch-businesses-powering-the-programmable-economy/ (Founder House London structure)
- https://forum.arbitrum.foundation/t/arbitrum-open-house-london-2026/30975 (London program structure)
- https://chainreport.co/arbitrum-founder-house-awards-nine-singapore-teams/ and https://chainreport.co/open-house-singapore-applications-are-now-open/
- https://cryptogames.gg/arbitrums-115k-buildathon-opens-with-a-robinhood-chain-slot-reserved-at-the-top/ ("no gaming track")
- https://cryptocompass.com/articles/arbitrum-expands-infrastructure-revenue-as-arb-falls-below-0-18 (Singapore buildathon winner names via Arbitrum X post)
- https://paragraph.com/@denariafinance (Denaria 3rd place London, 278 projects)
- https://arcolife.in/ (Capricorn 2nd place London, $20K)
- https://defillama.com/protocol/autorange (AutoRange $463K TVL)
- https://github.com/zedili/x402aipolymarket/blob/HEAD/docs/judging-readiness.md (Singapore entrant: HackQuest criteria + submission mechanics)
- https://github.com/parallax-monad/parallax/blob/HEAD/docs/planning/arbitrum-open-house/02-D-acceptance-timeline.md (Singapore submission deadline cross-check)
- https://www.cork.tech/blog/agents-trade-risk (Founder House London agent risk trade)
- https://opengrants.io/guides/crypto-grants/ (prize-split summary across editions)
- https://devgrantsdaily.com/industry/web3/ (aggregator: Dubai $30,000 — UNVERIFIED)
- https://luma.com/openhouse-singapore (Singapore dates; Founder House format)
