/**
 * @vitest-environment jsdom
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { keccak256, toBytes } from 'viem';
import {
  addSeasonXp,
  allEntitlementSlugs,
  entitlementId,
  equippedSkinId,
  fetchOwnership,
  grantEntitlement,
  seasonXp,
  setEquippedSkinId,
} from './entitlements';
import { SKINS, skinById, skinSlug, unlockLabel } from '../game/skins';
import { PREMIUM_PASS_SLUG, seasonRewardSlugs } from './season';

beforeEach(() => {
  window.localStorage.clear();
});

describe('entitlementId', () => {
  it('is keccak256 of the slug bytes (matches Solidity keccak256("..."))', () => {
    expect(entitlementId('skin:ember-cloak')).toBe(keccak256(toBytes('skin:ember-cloak')));
    expect(entitlementId('skin:ember-cloak')).toMatch(/^0x[0-9a-f]{64}$/);
    expect(entitlementId('skin:ember-cloak')).not.toBe(entitlementId('skin:gilded-cloak'));
  });
});

describe('catalog', () => {
  it('covers every non-default skin, the pass, and season rewards', () => {
    const slugs = allEntitlementSlugs();
    for (const skin of SKINS) {
      if (skin.unlock.type !== 'default') expect(slugs).toContain(skinSlug(skin.id));
    }
    expect(slugs).toContain(PREMIUM_PASS_SLUG);
    for (const slug of seasonRewardSlugs()) expect(slugs).toContain(slug);
    expect(new Set(slugs).size).toBe(slugs.length); // no duplicates
  });

  it('every skin has a complete palette and an unlock label', () => {
    for (const skin of SKINS) {
      expect(skin.palette.cloak).toMatch(/^#[0-9a-f]{6}$/i);
      expect(skin.palette.cloakDark).toMatch(/^#[0-9a-f]{6}$/i);
      expect(skin.palette.hood).toMatch(/^#[0-9a-f]{6}$/i);
      expect(unlockLabel(skin).length).toBeGreaterThan(0);
    }
    expect(skinById('does-not-exist').id).toBe('wanderer');
  });
});

describe('local preview grants (no wallet)', () => {
  it('grantEntitlement falls back to local storage without a wallet', async () => {
    const where = await grantEntitlement('skin:ember-cloak', null);
    expect(where).toBe('local');
    const ownership = await fetchOwnership(null);
    expect(ownership.owned.has('skin:ember-cloak')).toBe(true);
    expect(ownership.localOnly.has('skin:ember-cloak')).toBe(true);
    expect(ownership.onChain.size).toBe(0);
  });

  it('equipped skin persists', () => {
    expect(equippedSkinId()).toBeNull();
    setEquippedSkinId('gilded-cloak');
    expect(equippedSkinId()).toBe('gilded-cloak');
  });

  it('season XP accumulates and floors at zero', () => {
    expect(seasonXp()).toBe(0);
    expect(addSeasonXp(500)).toBe(500);
    expect(addSeasonXp(250)).toBe(750);
    expect(addSeasonXp(-100)).toBe(750);
    expect(seasonXp()).toBe(750);
  });
});
