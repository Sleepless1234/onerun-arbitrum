/**
 * Live integration test: the app's real chain.ts code against a real
 * chain (Anvil with chain-id 421614, or Arbitrum Sepolia after deploy).
 *
 * SKIPPED unless all three env vars are set:
 *   LIVE_RPC_URL           e.g. http://127.0.0.1:8545 or the Sepolia RPC
 *   LIVE_LEADERBOARD       deployed OneRunLeaderboard address
 *   LIVE_PRIVATE_KEY       a funded key for the commit/reveal smoke test
 *                          (Anvil default key for local runs; the
 *                          deployer key for Sepolia — never commit it)
 *
 * The test submits ONE real score (100 points) from the key's account —
 * that is the point: it proves commit → reveal → leaderboard works
 * end to end with the exact code the app ships.
 *
 * Run: LIVE_RPC_URL=... LIVE_LEADERBOARD=0x... LIVE_PRIVATE_KEY=0x... \
 *        npx vitest run src/lib/chain.live.test.ts
 */
import { describe, expect, it } from 'vitest';
import {
  createPublicClient,
  createWalletClient,
  http,
  type Address,
  type Hex,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { arbitrumSepolia } from 'viem/chains';
import {
  LEADERBOARD_ABI,
  currentDayNumber,
  expectedSeedCommitment,
  randomSalt,
  scoreCommitment,
  toSortedEntries,
} from './chain';

const RPC_URL = process.env.LIVE_RPC_URL;
const LEADERBOARD = process.env.LIVE_LEADERBOARD as Address | undefined;
const PRIVATE_KEY = process.env.LIVE_PRIVATE_KEY as Hex | undefined;
const LIVE = Boolean(RPC_URL && LEADERBOARD && PRIVATE_KEY);

describe.skipIf(!LIVE)('live chain integration (skipped without LIVE_* env)', () => {
  it('verifies the seed commitment, submits a score, and reads it back', async () => {
    if (!RPC_URL || !LEADERBOARD || !PRIVATE_KEY) throw new Error('LIVE_* env missing');
    const account = privateKeyToAccount(PRIVATE_KEY);
    const publicClient = createPublicClient({
      chain: arbitrumSepolia,
      transport: http(RPC_URL),
    });
    const walletClient = createWalletClient({
      account,
      chain: arbitrumSepolia,
      transport: http(RPC_URL),
    });

    // 1. The chain agrees with the client on what day it is.
    const onChainDay = await publicClient.readContract({
      address: LEADERBOARD,
      abi: LEADERBOARD_ABI,
      functionName: 'currentDay',
    });
    expect(onChainDay).toBe(currentDayNumber());

    // 2. Tomorrow's seed was pre-committed by the deploy script, and the
    //    client-side hash matches the stored commitment exactly.
    const tomorrow = currentDayNumber() + 1;
    const verified = await publicClient.readContract({
      address: LEADERBOARD,
      abi: LEADERBOARD_ABI,
      functionName: 'isSeedVerified',
      args: [tomorrow],
    });
    expect(verified).toBe(true);
    const stored = await publicClient.readContract({
      address: LEADERBOARD,
      abi: LEADERBOARD_ABI,
      functionName: 'seedCommitment',
      args: [tomorrow],
    });
    expect(stored).toBe(expectedSeedCommitment(tomorrow));

    // 3. Commit → reveal a score of 100 for today.
    const day = currentDayNumber();
    const score = 100;
    const salt = randomSalt();
    const commitment = scoreCommitment(account.address, day, score, salt);
    const commitHash = await walletClient.writeContract({
      address: LEADERBOARD,
      abi: LEADERBOARD_ABI,
      functionName: 'commitScore',
      args: [commitment],
    });
    await publicClient.waitForTransactionReceipt({ hash: commitHash });
    const revealHash = await walletClient.writeContract({
      address: LEADERBOARD,
      abi: LEADERBOARD_ABI,
      functionName: 'revealScore',
      args: [day, score, salt],
    });
    await publicClient.waitForTransactionReceipt({ hash: revealHash });

    // 4. The score is on the board and the streak started.
    const best = await publicClient.readContract({
      address: LEADERBOARD,
      abi: LEADERBOARD_ABI,
      functionName: 'bestScore',
      args: [day, account.address],
    });
    expect(best).toBeGreaterThanOrEqual(score);
    const [players, scores] = await publicClient.readContract({
      address: LEADERBOARD,
      abi: LEADERBOARD_ABI,
      functionName: 'getDayScores',
      args: [day],
    });
    const board = toSortedEntries(players, scores);
    expect(board.some((e) => e.address.toLowerCase() === account.address.toLowerCase())).toBe(true);
    const [streak] = await publicClient.readContract({
      address: LEADERBOARD,
      abi: LEADERBOARD_ABI,
      functionName: 'getPlayerStats',
      args: [account.address],
    });
    expect(streak).toBeGreaterThanOrEqual(1);
  }, 120_000);
});
