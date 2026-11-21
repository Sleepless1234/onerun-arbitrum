/**
 * Cross-checks that the client-side hashes match the Solidity packing
 * exactly. The expected values were computed with `cast keccak` over the
 * packed bytes (see contracts/test for the same values on-chain):
 *
 *   seed:  keccak256("ONE_RUN_SEED" ++ uint32(20781))
 *   score: keccak256(address(0xA11CE) ++ uint32(20781) ++ uint32(750)
 *                    ++ bytes32("s1"))
 *
 * If either of these fails, the app's commits will never match what the
 * contract expects and every reveal will revert.
 */
import { describe, expect, it } from 'vitest';
import {
  currentDayNumber,
  dayKeyForDay,
  expectedSeedCommitment,
  scoreCommitment,
  toSortedEntries,
} from './chain';

describe('on-chain hash compatibility', () => {
  it('computes the seed commitment exactly like the contract', () => {
    expect(expectedSeedCommitment(20781)).toBe(
      '0xd0c146edd04e0fa39812af923512e82380457c76236fd928d76e1ef65f0ad109'
    );
  });

  it('computes the score commitment exactly like the contract', () => {
    const salt = '0x7331000000000000000000000000000000000000000000000000000000000000';
    expect(
      scoreCommitment('0x00000000000000000000000000000000000A11CE', 20781, 750, salt)
    ).toBe('0x58927366c3d896d826fb8c0a2254c43c154404f16e87d97f4c0fa04afd6656c9');
  });

  it('agrees with the contract on what "today" is', () => {
    // 2026-11-24 12:00 UTC is day 20781.
    const noon = new Date(Date.UTC(2026, 10, 24, 12, 0, 0));
    expect(currentDayNumber(noon)).toBe(20781);
    expect(dayKeyForDay(20781)).toBe('2026-11-24');
    // The day boundary is midnight UTC, not local time.
    const justBefore = new Date(Date.UTC(2026, 10, 24, 0, 0, 0) - 1);
    expect(currentDayNumber(justBefore)).toBe(20780);
  });
});

describe('toSortedEntries', () => {
  it('sorts by score descending and assigns ranks', () => {
    const entries = toSortedEntries(
      [
        '0x00000000000000000000000000000000000A11CE',
        '0x00000000000000000000000000000000000000B0',
        '0x00000000000000000000000000000000000000C0',
      ],
      [500, 900, 300]
    );
    expect(entries.map((e) => e.score)).toEqual([900, 500, 300]);
    expect(entries.map((e) => e.rank)).toEqual([1, 2, 3]);
    expect(entries[0]?.address).toBe('0x00000000000000000000000000000000000000B0');
  });

  it('handles an empty board', () => {
    expect(toSortedEntries([], [])).toEqual([]);
  });
});
