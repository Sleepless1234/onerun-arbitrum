/**
 * On-chain layer for One Run on Arbitrum Sepolia.
 *
 * The game itself is fully client-side (see src/shared + src/game); the
 * contract is the source of truth for the daily leaderboard, streaks and
 * the daily seed commitment. Wallet access is plain viem over
 * `window.ethereum` — no wallet SDK, no RainbowKit — so the app stays
 * light and the connect flow is one button.
 *
 * If the contracts are not deployed yet (deployment.json still holds the
 * zero address) or the RPC is unreachable, the app falls back to offline
 * practice mode: fully playable, no submission.
 */
import {
  createPublicClient,
  createWalletClient,
  custom,
  encodePacked,
  getAddress,
  http,
  keccak256,
  zeroAddress,
  type Address,
  type Hex,
} from 'viem';
import { arbitrumSepolia } from 'viem/chains';
import type { DayKey } from '../shared/seed';
import deployment from './deployment.json';

export const CHAIN = arbitrumSepolia;
export const RPC_URL = 'https://sepolia-rollup.arbitrum.io/rpc';
export const EXPLORER_URL = 'https://sepolia.arbiscan.io';

export const LEADERBOARD_ADDRESS = deployment.leaderboard as Address;
export const STREAK_BADGE_ADDRESS = deployment.streakBadge as Address;
export const ENTITLEMENTS_ADDRESS = deployment.entitlements as Address;

/** True once `contracts/script/Deploy.s.sol` has run and the addresses
 * were written into deployment.json. */
export const isContractConfigured =
  LEADERBOARD_ADDRESS !== zeroAddress && STREAK_BADGE_ADDRESS !== zeroAddress;

/** True once OneRunEntitlements is deployed (cosmetics / season pass). */
export const isEntitlementsConfigured = ENTITLEMENTS_ADDRESS !== zeroAddress;

/** Minimal ABI — must match contracts/src/OneRunLeaderboard.sol. */
export const LEADERBOARD_ABI = [
  {
    type: 'function',
    name: 'currentDay',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint32' }],
  },
  {
    type: 'function',
    name: 'isSeedVerified',
    stateMutability: 'view',
    inputs: [{ name: 'day', type: 'uint32' }],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'expectedSeedCommitment',
    stateMutability: 'pure',
    inputs: [{ name: 'day', type: 'uint32' }],
    outputs: [{ name: '', type: 'bytes32' }],
  },
  {
    type: 'function',
    name: 'seedCommitment',
    stateMutability: 'view',
    inputs: [{ name: 'day', type: 'uint32' }],
    outputs: [{ name: '', type: 'bytes32' }],
  },
  {
    type: 'function',
    name: 'commitDailySeed',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'day', type: 'uint32' },
      { name: 'commitment', type: 'bytes32' },
    ],
    outputs: [],
  },
  {
    type: 'function',
    name: 'commitScore',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'commitment', type: 'bytes32' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'revealScore',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'day', type: 'uint32' },
      { name: 'score', type: 'uint32' },
      { name: 'salt', type: 'bytes32' },
    ],
    outputs: [],
  },
  {
    type: 'function',
    name: 'bestScore',
    stateMutability: 'view',
    inputs: [
      { name: 'day', type: 'uint32' },
      { name: 'player', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint32' }],
  },
  {
    type: 'function',
    name: 'hasPlayed',
    stateMutability: 'view',
    inputs: [
      { name: 'player', type: 'address' },
      { name: 'day', type: 'uint32' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'dayPlayerCount',
    stateMutability: 'view',
    inputs: [{ name: 'day', type: 'uint32' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'getDayScores',
    stateMutability: 'view',
    inputs: [{ name: 'day', type: 'uint32' }],
    outputs: [
      { name: 'players', type: 'address[]' },
      { name: 'scores', type: 'uint32[]' },
    ],
  },
  {
    type: 'function',
    name: 'getAllTimeScores',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      { name: 'players', type: 'address[]' },
      { name: 'scores', type: 'uint32[]' },
    ],
  },
  {
    type: 'function',
    name: 'getPlayerStats',
    stateMutability: 'view',
    inputs: [{ name: 'player', type: 'address' }],
    outputs: [
      { name: 'streak_', type: 'uint32' },
      { name: 'lastDay', type: 'uint32' },
      { name: 'allTime', type: 'uint32' },
    ],
  },
  {
    type: 'function',
    name: 'MAX_SCORE',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint32' }],
  },
] as const;

/** Minimal ABI — must match contracts/src/StreakBadge.sol. */
export const STREAK_BADGE_ABI = [
  {
    type: 'function',
    name: 'claim',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [{ name: 'tokenId', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'hasClaimed',
    stateMutability: 'view',
    inputs: [{ name: 'player', type: 'address' }],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'tokenOf',
    stateMutability: 'view',
    inputs: [{ name: 'player', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'REQUIRED_STREAK',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint32' }],
  },
] as const;

/** Minimal ABI — must match contracts/src/OneRunEntitlements.sol. */
export const ENTITLEMENTS_ABI = [
  {
    type: 'function',
    name: 'mockPurchase',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'entitlementId', type: 'bytes32' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'hasEntitlement',
    stateMutability: 'view',
    inputs: [
      { name: 'player', type: 'address' },
      { name: 'entitlementId', type: 'bytes32' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'hasEntitlements',
    stateMutability: 'view',
    inputs: [
      { name: 'player', type: 'address' },
      { name: 'entitlementIds', type: 'bytes32[]' },
    ],
    outputs: [{ name: 'owned', type: 'bool[]' }],
  },
  {
    type: 'function',
    name: 'entitlementCount',
    stateMutability: 'view',
    inputs: [{ name: 'player', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const;

// ------------------------------------------------------------------
// Days: the contract counts UTC days since the epoch, exactly like
// Math.floor(Date.now() / 86400000). The game's day key is the UTC
// calendar date for that day number.
// ------------------------------------------------------------------

export function currentDayNumber(now: Date = new Date()): number {
  return Math.floor(now.getTime() / 86_400_000);
}

export function dayKeyForDay(day: number): DayKey {
  return new Date(day * 86_400_000).toISOString().slice(0, 10);
}

// ------------------------------------------------------------------
// Hashes — these MUST match the Solidity packing exactly:
//   seed:  keccak256(abi.encodePacked("ONE_RUN_SEED", day))
//   score: keccak256(abi.encodePacked(player, day, score, salt))
// chain.test.ts pins both against values computed with `cast keccak`.
// ------------------------------------------------------------------

export function expectedSeedCommitment(day: number): Hex {
  return keccak256(encodePacked(['string', 'uint32'], ['ONE_RUN_SEED', day]));
}

export function scoreCommitment(
  player: Address,
  day: number,
  score: number,
  salt: Hex
): Hex {
  return keccak256(
    encodePacked(
      ['address', 'uint32', 'uint32', 'bytes32'],
      // Normalize to the checksummed form: viem rejects non-checksummed
      // mixed-case addresses, and wallets may return either casing.
      [getAddress(player), day, score, salt]
    )
  );
}

export function randomSalt(): Hex {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return `0x${[...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')}` as Hex;
}

// ------------------------------------------------------------------
// Clients
// ------------------------------------------------------------------

// No explicit return-type annotation: the inferred client type carries
// the chain, so writeContract does not need a `chain` argument per call.
export function createReadClient() {
  return createPublicClient({ chain: arbitrumSepolia, transport: http(RPC_URL) });
}

export function hasInjectedWallet(): boolean {
  return typeof window !== 'undefined' && (window as { ethereum?: unknown }).ethereum !== undefined;
}

export function createWriteClient() {
  if (!hasInjectedWallet()) {
    throw new Error('No wallet found — install MetaMask or another injected wallet.');
  }
  return createWalletClient({
    chain: arbitrumSepolia,
    transport: custom(
      (window as unknown as { ethereum: Parameters<typeof custom>[0] }).ethereum
    ),
  });
}

export function shortAddress(address: Address): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function explorerAddressUrl(address: Address): string {
  return `${EXPLORER_URL}/address/${address}`;
}

export function explorerTxUrl(hash: Hex): string {
  return `${EXPLORER_URL}/tx/${hash}`;
}

// ------------------------------------------------------------------
// Leaderboard reads (sorted client-side — the contract returns raw
// entries in first-play order).
// ------------------------------------------------------------------

export type BoardEntry = { address: Address; score: number; rank: number };

export function toSortedEntries(players: readonly Address[], scores: readonly number[]): BoardEntry[] {
  const entries = players.map((address, i) => ({
    address,
    score: scores[i] ?? 0,
  }));
  entries.sort((a, b) => b.score - a.score);
  return entries.map((entry, i) => ({ ...entry, rank: i + 1 }));
}
