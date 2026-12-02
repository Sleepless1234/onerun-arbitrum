/**
 * Cosmetic skins for the delver. Skins are purely visual — they never
 * change stats, scores, or leaderboard standing.
 *
 * Unlock model (Phase 1, testnet):
 *  - `default`        — everyone has it.
 *  - `season-free`    — reward on the free season-pass track.
 *  - `season-premium` — reward on the premium season-pass track.
 *  - `tournament`     — reserved for skill-tournament prizes
 *                       (see docs/TOURNAMENT-DESIGN.md).
 *
 * Ownership of non-default skins is an on-chain soulbound entitlement
 * (OneRunEntitlements on Arbitrum Sepolia) when a wallet is connected,
 * or a local testnet-preview grant when it is not. See
 * src/lib/entitlements.ts.
 */

export type SkinPalette = {
  cloak: string;
  cloakDark: string;
  hood: string;
  /** Lantern glow color (rgba center). */
  glow: string;
  /** Soft ring under the player. */
  ring: string;
};

export type SkinUnlock =
  | { type: 'default' }
  | { type: 'season-free'; tier: number }
  | { type: 'season-premium'; tier: number }
  | { type: 'tournament' };

export type Skin = {
  id: string;
  name: string;
  description: string;
  palette: SkinPalette;
  unlock: SkinUnlock;
};

/** Entitlement slug for a skin, e.g. "skin:ember-cloak". */
export function skinSlug(skinId: string): string {
  return `skin:${skinId}`;
}

export const SKINS: Skin[] = [
  {
    id: 'wanderer',
    name: 'Wanderer',
    description: 'The classic lantern-bearer. Every delver starts here.',
    palette: {
      cloak: '#d97b2f',
      cloakDark: '#b25c1d',
      hood: '#f4e3c8',
      glow: 'rgba(255, 190, 90, 0.5)',
      ring: 'rgba(245, 185, 66, 0.18)',
    },
    unlock: { type: 'default' },
  },
  {
    id: 'verdant-cloak',
    name: 'Verdant Cloak',
    description: 'Moss-green wool, woven for the deep places where things grow in the dark.',
    palette: {
      cloak: '#4f9d5d',
      cloakDark: '#35703f',
      hood: '#e9f2d8',
      glow: 'rgba(150, 230, 140, 0.45)',
      ring: 'rgba(127, 176, 105, 0.22)',
    },
    unlock: { type: 'season-free', tier: 4 },
  },
  {
    id: 'ember-cloak',
    name: 'Ember Cloak',
    description: 'Smoulders at the hem. For delvers who run toward the fire.',
    palette: {
      cloak: '#b3402e',
      cloakDark: '#7e2a1e',
      hood: '#f6ddc8',
      glow: 'rgba(255, 120, 70, 0.5)',
      ring: 'rgba(229, 72, 77, 0.2)',
    },
    unlock: { type: 'season-free', tier: 7 },
  },
  {
    id: 'moonlit-cloak',
    name: 'Moonlit Cloak',
    description: 'Pale silver-blue, quiet as the hour before dawn.',
    palette: {
      cloak: '#7d9bbf',
      cloakDark: '#4d6a8f',
      hood: '#e8eef7',
      glow: 'rgba(170, 200, 255, 0.5)',
      ring: 'rgba(157, 184, 220, 0.22)',
    },
    unlock: { type: 'season-premium', tier: 1 },
  },
  {
    id: 'gilded-cloak',
    name: 'Gilded Cloak',
    description: 'Threaded with gold. The dungeon notices when you arrive.',
    palette: {
      cloak: '#d9a521',
      cloakDark: '#a87c14',
      hood: '#fdf3d0',
      glow: 'rgba(255, 215, 110, 0.55)',
      ring: 'rgba(245, 185, 66, 0.3)',
    },
    unlock: { type: 'season-premium', tier: 5 },
  },
  {
    id: 'void-cloak',
    name: 'Void Cloak',
    description: 'Deep violet, lightless at the edges. Earned, never given.',
    palette: {
      cloak: '#5b3a8a',
      cloakDark: '#3a245c',
      hood: '#d9c8f5',
      glow: 'rgba(170, 130, 255, 0.5)',
      ring: 'rgba(155, 142, 196, 0.25)',
    },
    unlock: { type: 'season-premium', tier: 10 },
  },
];

export const DEFAULT_SKIN_ID = 'wanderer';

export function skinById(id: string): Skin {
  return SKINS.find((s) => s.id === id) ?? SKINS[0]!;
}

export function unlockLabel(skin: Skin): string {
  switch (skin.unlock.type) {
    case 'default':
      return 'Yours from the start';
    case 'season-free':
      return `Season pass · free track · tier ${skin.unlock.tier}`;
    case 'season-premium':
      return `Season pass · premium track · tier ${skin.unlock.tier}`;
    case 'tournament':
      return 'Skill tournament prize';
  }
}
