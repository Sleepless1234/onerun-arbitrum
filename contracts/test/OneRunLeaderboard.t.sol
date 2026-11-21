// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {OneRunLeaderboard} from "../src/OneRunLeaderboard.sol";

contract OneRunLeaderboardTest is Test {
    OneRunLeaderboard internal board;

    address internal alice = address(0xA11CE);
    address internal bob = address(0xB0B);

    // A fixed "today": 2026-11-21 00:00 UTC = day 20781.
    uint32 internal constant DAY0 = 20781;
    uint256 internal constant T0 = uint256(DAY0) * 1 days;

    function setUp() public {
        board = new OneRunLeaderboard();
        vm.warp(T0 + 12 hours); // midday on DAY0
    }

    function _commitment(address player, uint32 day, uint32 score, bytes32 salt)
        internal
        pure
        returns (bytes32)
    {
        return keccak256(abi.encodePacked(player, day, score, salt));
    }

    /// Full happy path: commit then reveal as `player`.
    function _submit(address player, uint32 day, uint32 score, bytes32 salt) internal {
        bytes32 commitment = _commitment(player, day, score, salt);
        vm.prank(player);
        board.commitScore(commitment);
        vm.prank(player);
        board.revealScore(day, score, salt);
    }

    // ---------------------------------------------------------------
    // Seed commitments
    // ---------------------------------------------------------------

    function test_seedCommitment_happyPath() public {
        uint32 future = DAY0 + 5;
        bytes32 expected = board.expectedSeedCommitment(future);
        board.commitDailySeed(future, expected);
        assertEq(board.seedCommitment(future), expected);
        assertTrue(board.isSeedVerified(future));
    }

    function test_seedCommitment_rejectsWrongValue() public {
        uint32 future = DAY0 + 5;
        vm.expectRevert("commitment mismatch");
        board.commitDailySeed(future, bytes32(uint256(123)));
    }

    function test_seedCommitment_rejectsDuplicate() public {
        uint32 future = DAY0 + 5;
        bytes32 expected = board.expectedSeedCommitment(future);
        board.commitDailySeed(future, expected);
        vm.expectRevert("already committed");
        board.commitDailySeed(future, expected);
    }

    function test_seedCommitment_rejectsStartedDay() public {
        // Today already started. (Compute the commitments first: an inner
        // contract call would consume the expectRevert.)
        bytes32 todayCommitment = board.expectedSeedCommitment(DAY0);
        bytes32 yesterdayCommitment = board.expectedSeedCommitment(DAY0 - 1);
        vm.expectRevert("day already started");
        board.commitDailySeed(DAY0, todayCommitment);
        // Yesterday too.
        vm.expectRevert("day already started");
        board.commitDailySeed(DAY0 - 1, yesterdayCommitment);
    }

    function test_seedCommitment_uncommittedDayIsNotVerified() public {
        assertFalse(board.isSeedVerified(DAY0 + 99));
    }

    // ---------------------------------------------------------------
    // Best score only
    // ---------------------------------------------------------------

    function test_bestScoreOnly_higherReplacesLower() public {
        _submit(alice, DAY0, 500, bytes32("salt-1"));
        assertEq(board.bestScore(DAY0, alice), 500);
        _submit(alice, DAY0, 900, bytes32("salt-2"));
        assertEq(board.bestScore(DAY0, alice), 900);
        assertEq(board.allTimeBest(alice), 900);
    }

    function test_bestScoreOnly_lowerDoesNotReplace() public {
        _submit(alice, DAY0, 900, bytes32("salt-1"));
        _submit(alice, DAY0, 400, bytes32("salt-2"));
        assertEq(board.bestScore(DAY0, alice), 900);
        // The player is listed exactly once for the day.
        assertEq(board.dayPlayerCount(DAY0), 1);
    }

    function test_bestScoreOnly_scoresArePerDay() public {
        _submit(alice, DAY0, 900, bytes32("salt-1"));
        vm.warp(T0 + 1 days + 12 hours); // DAY0 + 1
        _submit(alice, DAY0 + 1, 300, bytes32("salt-2"));
        assertEq(board.bestScore(DAY0, alice), 900);
        assertEq(board.bestScore(DAY0 + 1, alice), 300);
        assertEq(board.allTimeBest(alice), 900);
    }

    // ---------------------------------------------------------------
    // Streaks
    // ---------------------------------------------------------------

    function test_streak_incrementsOnConsecutiveDays() public {
        _submit(alice, DAY0, 100, bytes32("s1"));
        assertEq(board.streak(alice), 1);
        assertEq(board.lastPlayedDay(alice), DAY0);

        vm.warp(T0 + 1 days + 12 hours);
        _submit(alice, DAY0 + 1, 100, bytes32("s2"));
        assertEq(board.streak(alice), 2);

        vm.warp(T0 + 2 days + 12 hours);
        _submit(alice, DAY0 + 2, 100, bytes32("s3"));
        assertEq(board.streak(alice), 3);
    }

    function test_streak_sameDayReplayDoesNotBumpStreak() public {
        _submit(alice, DAY0, 100, bytes32("s1"));
        _submit(alice, DAY0, 200, bytes32("s2"));
        assertEq(board.streak(alice), 1);
    }

    function test_streak_resetsAfterMissedDay() public {
        _submit(alice, DAY0, 100, bytes32("s1"));
        vm.warp(T0 + 1 days + 12 hours);
        _submit(alice, DAY0 + 1, 100, bytes32("s2"));
        assertEq(board.streak(alice), 2);
        // Skip DAY0 + 2 entirely; play on DAY0 + 3.
        vm.warp(T0 + 3 days + 12 hours);
        _submit(alice, DAY0 + 3, 100, bytes32("s3"));
        assertEq(board.streak(alice), 1);
    }

    function test_streak_lateYesterdayRevealDoesNotCorruptToday() public {
        // Play today first, then reveal yesterday's run late.
        _submit(alice, DAY0, 100, bytes32("s1"));
        assertEq(board.streak(alice), 1);
        vm.warp(T0 + 1 days + 1 hours); // DAY0 + 1, early morning
        _submit(alice, DAY0 + 1, 100, bytes32("s2"));
        assertEq(board.streak(alice), 2);
        // Yesterday (DAY0) reveal again with a new salt: score updates,
        // streak untouched.
        _submit(alice, DAY0, 500, bytes32("s3"));
        assertEq(board.bestScore(DAY0, alice), 500);
        assertEq(board.streak(alice), 2);
        assertEq(board.lastPlayedDay(alice), DAY0 + 1);
    }

    function test_streak_independentPerPlayer() public {
        _submit(alice, DAY0, 100, bytes32("a1"));
        _submit(bob, DAY0, 100, bytes32("b1"));
        vm.warp(T0 + 1 days + 12 hours);
        _submit(alice, DAY0 + 1, 100, bytes32("a2"));
        assertEq(board.streak(alice), 2);
        assertEq(board.streak(bob), 1);
    }

    // ---------------------------------------------------------------
    // Commit / reveal
    // ---------------------------------------------------------------

    function test_commitReveal_happyPath() public {
        bytes32 salt = bytes32("hunter2");
        bytes32 commitment = _commitment(alice, DAY0, 750, salt);
        vm.prank(alice);
        board.commitScore(commitment);
        assertTrue(board.commits(commitment) != 0);
        vm.prank(alice);
        board.revealScore(DAY0, 750, salt);
        assertTrue(board.revealed(commitment));
        assertEq(board.bestScore(DAY0, alice), 750);
    }

    function test_commitReveal_rejectsMismatchedScore() public {
        bytes32 salt = bytes32("s1");
        bytes32 commitment = _commitment(alice, DAY0, 750, salt);
        vm.prank(alice);
        board.commitScore(commitment);
        vm.prank(alice);
        vm.expectRevert("no matching commit");
        board.revealScore(DAY0, 751, salt); // different score, same salt
    }

    function test_commitReveal_rejectsMismatchedSalt() public {
        bytes32 commitment = _commitment(alice, DAY0, 750, bytes32("s1"));
        vm.prank(alice);
        board.commitScore(commitment);
        vm.prank(alice);
        vm.expectRevert("no matching commit");
        board.revealScore(DAY0, 750, bytes32("other-salt"));
    }

    function test_commitReveal_rejectsRevealWithoutCommit() public {
        vm.prank(alice);
        vm.expectRevert("no matching commit");
        board.revealScore(DAY0, 750, bytes32("s1"));
    }

    function test_commitReveal_rejectsDuplicateReveal() public {
        bytes32 salt = bytes32("s1");
        _submit(alice, DAY0, 750, salt);
        vm.prank(alice);
        vm.expectRevert("already revealed");
        board.revealScore(DAY0, 750, salt);
    }

    function test_commitReveal_rejectsDuplicateCommit() public {
        bytes32 commitment = _commitment(alice, DAY0, 750, bytes32("s1"));
        vm.prank(alice);
        board.commitScore(commitment);
        vm.prank(alice);
        vm.expectRevert("already committed");
        board.commitScore(commitment);
    }

    function test_commitReveal_commitBindsTheCommitter() public {
        // Alice commits; Bob cannot reveal the same preimage — the
        // commitment includes Alice's address.
        bytes32 salt = bytes32("s1");
        bytes32 commitment = _commitment(alice, DAY0, 750, salt);
        vm.prank(alice);
        board.commitScore(commitment);
        vm.prank(bob);
        vm.expectRevert("no matching commit");
        board.revealScore(DAY0, 750, salt);
    }

    function test_commitReveal_rejectsEmptyCommitment() public {
        vm.prank(alice);
        vm.expectRevert("empty commitment");
        board.commitScore(bytes32(0));
    }

    // ---------------------------------------------------------------
    // Edge cases
    // ---------------------------------------------------------------

    function test_reveal_rejectsWrongDay() public {
        // A commit for a future day cannot be revealed today.
        _submit(alice, DAY0, 100, bytes32("s1"));
        bytes32 salt = bytes32("future");
        bytes32 commitment = _commitment(alice, DAY0 + 3, 100, salt);
        vm.prank(alice);
        board.commitScore(commitment);
        vm.prank(alice);
        vm.expectRevert("day not submittable");
        board.revealScore(DAY0 + 3, 100, salt);
    }

    function test_reveal_rejectsStaleDay() public {
        // Two days ago is too old (only today + yesterday are allowed).
        vm.warp(T0 + 2 days + 12 hours); // DAY0 + 2
        bytes32 salt = bytes32("stale");
        bytes32 commitment = _commitment(alice, DAY0, 100, salt);
        vm.prank(alice);
        board.commitScore(commitment);
        vm.prank(alice);
        vm.expectRevert("day not submittable");
        board.revealScore(DAY0, 100, salt);
    }

    function test_reveal_allowsYesterdayGrace() public {
        // Commit + reveal for yesterday while today has already started.
        vm.warp(T0 + 1 days + 1 hours); // DAY0 + 1
        _submit(alice, DAY0, 100, bytes32("grace"));
        assertEq(board.bestScore(DAY0, alice), 100);
        assertEq(board.streak(alice), 1);
    }

    function test_reveal_rejectsScoreAboveCap() public {
        bytes32 salt = bytes32("huge");
        bytes32 commitment = _commitment(alice, DAY0, 10_001, salt);
        vm.prank(alice);
        board.commitScore(commitment);
        vm.prank(alice);
        vm.expectRevert("score above cap");
        board.revealScore(DAY0, 10_001, salt);
    }

    function test_reveal_acceptsScoreAtCap() public {
        _submit(alice, DAY0, 10_000, bytes32("cap"));
        assertEq(board.bestScore(DAY0, alice), 10_000);
    }

    function test_zeroScoreStillCountsAsPlayed() public {
        _submit(alice, DAY0, 0, bytes32("zero"));
        assertEq(board.streak(alice), 1);
        assertTrue(board.hasPlayed(alice, DAY0));
    }

    // ---------------------------------------------------------------
    // Read helpers
    // ---------------------------------------------------------------

    function test_readHelpers_dayAndAllTime() public {
        _submit(alice, DAY0, 500, bytes32("a1"));
        _submit(bob, DAY0, 800, bytes32("b1"));
        assertEq(board.dayPlayerCount(DAY0), 2);

        (address[] memory players, uint32[] memory scores) = board.getDayScores(DAY0);
        assertEq(players.length, 2);
        assertEq(players[0], alice);
        assertEq(scores[0], 500);
        assertEq(players[1], bob);
        assertEq(scores[1], 800);

        (address[] memory atPlayers, uint32[] memory atScores) = board.getAllTimeScores();
        assertEq(atPlayers.length, 2);
        assertEq(atScores[1], 800);

        (uint32 streak_, uint32 lastDay, uint32 allTime) = board.getPlayerStats(bob);
        assertEq(streak_, 1);
        assertEq(lastDay, DAY0);
        assertEq(allTime, 800);

        assertTrue(board.hasPlayed(alice, DAY0));
        assertFalse(board.hasPlayed(alice, DAY0 + 1));
    }

    function test_currentDay_matchesWarp() public {
        assertEq(board.currentDay(), DAY0);
        vm.warp(T0 + 3 days);
        assertEq(board.currentDay(), DAY0 + 3);
    }
}
