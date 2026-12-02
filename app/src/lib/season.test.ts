import { describe, expect, it } from 'vitest';
import {
  MAX_TIER,
  PREMIUM_PASS_SLUG,
  SEASON_TIERS,
  TIER_XP,
  claimableRewards,
  seasonRewardSlugs,
  tierForXp,
  tierProgress,
} from './season';

describe('season tiers', () => {
  it('has 10 tiers with strictly increasing XP thresholds', () => {
    expect(MAX_TIER).toBe(10);
    expect(SEASON_TIERS).toHaveLength(10);
    for (let i = 1; i < TIER_XP.length; i++) {
      expect(TIER_XP[i]!).toBeGreaterThan(TIER_XP[i - 1]!);
    }
    SEASON_TIERS.forEach((t, i) => {
      expect(t.tier).toBe(i + 1);
      expect(t.xpRequired).toBe(TIER_XP[i]);
    });
  });

  it('tierForXp maps XP to tiers', () => {
    expect(tierForXp(0)).toBe(0);
    expect(tierForXp(249)).toBe(0);
    expect(tierForXp(250)).toBe(1);
    expect(tierForXp(599)).toBe(1);
    expect(tierForXp(600)).toBe(2);
    expect(tierForXp(11000)).toBe(10);
    expect(tierForXp(99999)).toBe(10);
  });

  it('tierProgress reports position inside the tier', () => {
    const p = tierProgress(400); // tier 1 (250..600)
    expect(p.tier).toBe(1);
    expect(p.intoTier).toBe(150);
    expect(p.tierSpan).toBe(350);
    expect(p.nextTierAt).toBe(600);
    const maxed = tierProgress(50000);
    expect(maxed.tier).toBe(10);
    expect(maxed.nextTierAt).toBeNull();
  });

  it('every skin reward slug matches the wardrobe catalog shape', () => {
    for (const slug of seasonRewardSlugs()) {
      expect(slug).toMatch(/^(skin|title):[a-z0-9-]+$/);
    }
    expect(PREMIUM_PASS_SLUG).toBe('pass:season-1:premium');
  });
});

describe('claimableRewards', () => {
  it('offers free rewards once their tier is reached', () => {
    const rewards = claimableRewards(1800, false, new Set());
    const slugs = rewards.map((r) => r.slug);
    expect(slugs).toContain('title:lanternbearer'); // tier 2
    expect(slugs).toContain('skin:verdant-cloak'); // tier 4
    expect(slugs).not.toContain('skin:ember-cloak'); // tier 7 not reached
  });

  it('hides premium rewards without the pass', () => {
    const rewards = claimableRewards(11000, false, new Set());
    const slugs = rewards.map((r) => r.slug);
    expect(slugs).not.toContain('skin:moonlit-cloak');
    expect(slugs).not.toContain('skin:gilded-cloak');
    expect(slugs).not.toContain('skin:void-cloak');
  });

  it('offers premium rewards with the pass', () => {
    const rewards = claimableRewards(11000, true, new Set());
    const slugs = rewards.map((r) => r.slug);
    expect(slugs).toContain('skin:moonlit-cloak');
    expect(slugs).toContain('skin:gilded-cloak');
    expect(slugs).toContain('skin:void-cloak');
  });

  it('skips rewards already owned', () => {
    const owned = new Set(['title:lanternbearer', 'skin:verdant-cloak']);
    const rewards = claimableRewards(1800, false, owned);
    expect(rewards).toHaveLength(0);
  });
});
