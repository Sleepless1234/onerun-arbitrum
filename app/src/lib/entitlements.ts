/**
 * Entitlement ownership: who owns which cosmetic.
 *
 * Two sources, one honest model:
 *  - On-chain (preferred): OneRunEntitlements on Arbitrum Sepolia.
 *    Soulbound, publicly verifiable, read with one batch call. Grants
 *    happen through `mockPurchase` — free on testnet, labeled as a
 *    testnet preview in the UI. No payment exists in Phase 1.
 *  - Local preview: when there is no wallet (e.g. inside Telegram's
 *    in-app browser) or the contract is unreachable, grants are stored
 *    in localStorage so the full unlock/equip flow still works. The UI
 *    labels these as local testnet-preview grants. They do not sync
 *    across devices and are not on-chain proof of anything.
 *
 * Equipped skin and season XP are local preferences/progression and
 * always live in localStorage.
 */
import { keccak256, toBytes, type Address, type Hex } from 'viem';
import {
  ENTITLEMENTS_ABI,
  ENTITLEMENTS_ADDRESS,
  createReadClient,
  createWriteClient,
  isEntitlementsConfigured,
} from './chain';
import { SKINS, skinSlug } from '../game/skins';
import { PREMIUM_PASS_SLUG, seasonRewardSlugs } from './season';

/** keccak256 of the slug's UTF-8 bytes — matches Solidity keccak256("..."). */
export function entitlementId(slug: string): Hex {
  return keccak256(toBytes(slug));
}

/** Every slug the app knows how to display (skins + pass + rewards). */
export function allEntitlementSlugs(): string[] {
  const slugs = new Set<string>();
  for (const skin of SKINS) {
    if (skin.unlock.type !== 'default') slugs.add(skinSlug(skin.id));
  }
  slugs.add(PREMIUM_PASS_SLUG);
  for (const slug of seasonRewardSlugs()) slugs.add(slug);
  return [...slugs];
}

// ------------------------------------------------------------------
// Local store (testnet-preview grants + preferences)
// ------------------------------------------------------------------

const LOCAL_OWNED_KEY = 'onerun:entitlements:v1';
const EQUIPPED_SKIN_KEY = 'onerun:equipped-skin';
const SEASON_XP_KEY = 'onerun:season-xp';

function readLocalOwned(): string[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_OWNED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

export function grantLocalEntitlement(slug: string): void {
  try {
    const owned = new Set(readLocalOwned());
    owned.add(slug);
    window.localStorage.setItem(LOCAL_OWNED_KEY, JSON.stringify([...owned]));
  } catch {
    /* storage unavailable — the grant simply won't persist */
  }
}

export function equippedSkinId(): string | null {
  try {
    return window.localStorage.getItem(EQUIPPED_SKIN_KEY);
  } catch {
    return null;
  }
}

export function setEquippedSkinId(skinId: string): void {
  try {
    window.localStorage.setItem(EQUIPPED_SKIN_KEY, skinId);
  } catch {
    /* ignore */
  }
}

export function seasonXp(): number {
  try {
    const n = Number(window.localStorage.getItem(SEASON_XP_KEY) ?? '0');
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

export function addSeasonXp(amount: number): number {
  const next = seasonXp() + Math.max(0, Math.floor(amount));
  try {
    window.localStorage.setItem(SEASON_XP_KEY, String(next));
  } catch {
    /* ignore */
  }
  return next;
}

// ------------------------------------------------------------------
// Ownership resolution
// ------------------------------------------------------------------

export type Ownership = {
  /** All slugs the player owns (union of both sources). */
  owned: Set<string>;
  /** Slugs proven on-chain (empty without a wallet). */
  onChain: Set<string>;
  /** Slugs held only as local testnet-preview grants. */
  localOnly: Set<string>;
};

export async function fetchOwnership(wallet: Address | null): Promise<Ownership> {
  const local = new Set(readLocalOwned());
  const onChain = new Set<string>();
  if (wallet && isEntitlementsConfigured) {
    const slugs = allEntitlementSlugs();
    const ownedFlags = await createReadClient().readContract({
      address: ENTITLEMENTS_ADDRESS,
      abi: ENTITLEMENTS_ABI,
      functionName: 'hasEntitlements',
      args: [wallet, slugs.map(entitlementId)],
    });
    slugs.forEach((slug, i) => {
      if (ownedFlags[i]) onChain.add(slug);
    });
  }
  const owned = new Set([...onChain, ...local]);
  const localOnly = new Set([...local].filter((s) => !onChain.has(s)));
  return { owned, onChain, localOnly };
}

/**
 * Grant an entitlement. With a wallet this is a real (testnet)
 * transaction; without one it is a local preview grant. Returns where
 * the grant landed so the UI can label it honestly.
 */
export async function grantEntitlement(
  slug: string,
  wallet: Address | null
): Promise<'onchain' | 'local'> {
  if (wallet && isEntitlementsConfigured) {
    const write = createWriteClient();
    const read = createReadClient();
    const hash = await write.writeContract({
      account: wallet,
      address: ENTITLEMENTS_ADDRESS,
      abi: ENTITLEMENTS_ABI,
      functionName: 'mockPurchase',
      args: [entitlementId(slug)],
    });
    await read.waitForTransactionReceipt({ hash });
    return 'onchain';
  }
  grantLocalEntitlement(slug);
  return 'local';
}
