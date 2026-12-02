/**
 * Season pass — Season 1: "Season of Embers".
 *
 * How it works (Phase 1, testnet):
 *  - Every completed run earns season XP equal to its score. XP is
 *    tracked locally in the browser; it is a progression meter, not a
 *    currency — it cannot be bought, traded, or converted into anything.
 *  - 10 tiers. Each tier has a free-track reward for everyone, and a
 *    premium-track reward for pass holders.
 *  - The premium pass itself is an entitlement
 *    ("pass:season-1:premium"). On testnet it is obtained through the
 *    clearly-labeled mock purchase (no payment). A future production
 *    version would gate the same entitlement behind a real purchase.
 *  - Rewards are cosmetics and titles only. Nothing in the pass gives
 *    gameplay power, score multipliers, or anything with monetary value.
 */

export const SEASON_ID = 'season-1';
export const SEASON_NAME = 'Season of Embers';
export const PREMIUM_PASS_SLUG = `pass:${SEASON_ID}:premium`;

/** Cumulative XP required to REACH each tier (index 0 = tier 1). */
export const TIER_XP: readonly number[] = [
  250, 600, 1100, 1800, 2700, 3800, 5100, 6600, 8500, 11000,
];

export const MAX_TIER = TIER_XP.length;

export type SeasonReward = {
  /** Entitlement slug granted by this reward. */
  slug: string;
  /** Display name. */
  label: string;
  kind: 'skin' | 'title';
};

export type SeasonTier = {
  tier: number;
  xpRequired: number;
  free: SeasonReward | null;
  premium: SeasonReward | null;
};

export const SEASON_TIERS: SeasonTier[] = [
  {
    tier: 1,
    xpRequired: TIER_XP[0]!,
    free: null,
    premium: { slug: 'skin:moonlit-cloak', label: 'Moonlit Cloak', kind: 'skin' },
  },
  {
    tier: 2,
    xpRequired: TIER_XP[1]!,
    free: { slug: 'title:lanternbearer', label: 'Title: Lanternbearer', kind: 'title' },
    premium: null,
  },
  { tier: 3, xpRequired: TIER_XP[2]!, free: null, premium: null },
  {
    tier: 4,
    xpRequired: TIER_XP[3]!,
    free: { slug: 'skin:verdant-cloak', label: 'Verdant Cloak', kind: 'skin' },
    premium: null,
  },
  {
    tier: 5,
    xpRequired: TIER_XP[4]!,
    free: null,
    premium: { slug: 'skin:gilded-cloak', label: 'Gilded Cloak', kind: 'skin' },
  },
  { tier: 6, xpRequired: TIER_XP[5]!, free: null, premium: null },
  {
    tier: 7,
    xpRequired: TIER_XP[6]!,
    free: { slug: 'skin:ember-cloak', label: 'Ember Cloak', kind: 'skin' },
    premium: null,
  },
  {
    tier: 8,
    xpRequired: TIER_XP[7]!,
    free: null,
    premium: { slug: 'title:gilded-delver', label: 'Title: Gilded Delver', kind: 'title' },
  },
  { tier: 9, xpRequired: TIER_XP[8]!, free: null, premium: null },
  {
    tier: 10,
    xpRequired: TIER_XP[9]!,
    free: { slug: 'title:ember-warden', label: 'Title: Ember Warden', kind: 'title' },
    premium: { slug: 'skin:void-cloak', label: 'Void Cloak', kind: 'skin' },
  },
];

/** Highest tier reached for a given XP total (0 = none yet). */
export function tierForXp(xp: number): number {
  let tier = 0;
  for (let i = 0; i < TIER_XP.length; i++) {
    if (xp >= TIER_XP[i]!) tier = i + 1;
    else break;
  }
  return tier;
}

/** Progress within the current tier: xp into tier / xp span of tier. */
export function tierProgress(xp: number): {
  tier: number;
  intoTier: number;
  tierSpan: number;
  nextTierAt: number | null;
} {
  const tier = tierForXp(xp);
  const floor = tier === 0 ? 0 : TIER_XP[tier - 1]!;
  const nextTierAt = tier >= MAX_TIER ? null : TIER_XP[tier]!;
  return {
    tier,
    intoTier: xp - floor,
    tierSpan: nextTierAt === null ? 0 : nextTierAt - floor,
    nextTierAt,
  };
}

/** Rewards a player may claim right now: tier reached, track unlocked,
 * not already owned. */
export function claimableRewards(
  xp: number,
  hasPremium: boolean,
  ownedSlugs: ReadonlySet<string>
): SeasonReward[] {
  const tier = tierForXp(xp);
  const rewards: SeasonReward[] = [];
  for (const t of SEASON_TIERS) {
    if (t.tier > tier) break;
    if (t.free && !ownedSlugs.has(t.free.slug)) rewards.push(t.free);
    if (t.premium && hasPremium && !ownedSlugs.has(t.premium.slug)) {
      rewards.push(t.premium);
    }
  }
  return rewards;
}

/** All entitlement slugs the season can grant (for batch ownership reads). */
export function seasonRewardSlugs(): string[] {
  const slugs: string[] = [];
  for (const t of SEASON_TIERS) {
    if (t.free) slugs.push(t.free.slug);
    if (t.premium) slugs.push(t.premium.slug);
  }
  return slugs;
}
