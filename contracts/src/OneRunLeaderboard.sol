// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title OneRunLeaderboard
 * @notice Daily leaderboard, streaks and seed commitments for One Run, a
 * daily seeded micro-roguelike. Deployed on Arbitrum Sepolia (testnet).
 *
 * How it works:
 * - A "day" is a UTC calendar day: block.timestamp / 86400. Every player
 *   plays the same dungeon on a given day; the dungeon seed is derived
 *   from the day, and the seed commitment is published on-chain BEFORE
 *   the day starts so anyone can verify the dungeon was fixed in advance
 *   (provably fair daily content).
 * - Scores are submitted via commit/reveal: commit
 *   keccak256(player, day, score, salt) first, then reveal with the
 *   preimage. The commitment binds the submitting address, so nobody can
 *   copy another player's reveal. Only the player's best score per day
 *   is kept.
 * - Streaks are computed on-chain from daily submissions: playing on
 *   consecutive days increments the streak; a missed day resets it.
 *
 * Honest anti-cheat note (see also the README): scores are submitted by
 * the client, so a player can submit a score they did not earn.
 * Commit/reveal prevents front-running and copying, not fabrication.
 * The contract caps scores at a loose sanity bound and rejects
 * submissions for days that are not today or yesterday, but real
 * verifiability would need a server-side signature oracle over replayed
 * runs — that is a deliberate stretch goal, not claimed here.
 *
 * No admin, no owner, no token, no minting, no upgradeability. Anyone
 * may commit a future day's seed; first commitment wins.
 */
contract OneRunLeaderboard {
    uint256 public constant DAY_LENGTH = 1 days;

    /// Loose sanity cap: a real run scores at most ~2,000 points (see the
    /// maxScoreFor bound in the game code); 10,000 leaves 5x headroom
    /// while rejecting absurd fabricated values. This is NOT proof that
    /// a submitted score was actually earned.
    uint32 public constant MAX_SCORE = 10_000;

    // ------------------------------------------------------------------
    // Daily seed commitments
    // ------------------------------------------------------------------

    /// day => keccak256(abi.encodePacked("ONE_RUN_SEED", day))
    mapping(uint32 => bytes32) public seedCommitment;

    event SeedCommitted(uint32 indexed day, bytes32 commitment);

    /// The commitment a correct client expects for `day`. Anyone can
    /// recompute this off-chain and compare it with the stored value.
    function expectedSeedCommitment(uint32 day) public pure returns (bytes32) {
        return keccak256(abi.encodePacked("ONE_RUN_SEED", day));
    }

    /// True when the stored commitment for `day` matches the expected one.
    function isSeedVerified(uint32 day) public view returns (bool) {
        bytes32 stored = seedCommitment[day];
        return stored != bytes32(0) && stored == expectedSeedCommitment(day);
    }

    /**
     * @notice Commit the seed hash for a FUTURE day. First commit wins and
     * is immutable; committing after the day has started is impossible,
     * so a committed seed was fixed before anyone could play it.
     * Callable by anyone (no admin) — the deploy script pre-commits the
     * next 30 days, and anyone can extend the schedule.
     */
    function commitDailySeed(uint32 day, bytes32 commitment) external {
        require(commitment != bytes32(0), "empty commitment");
        require(seedCommitment[day] == bytes32(0), "already committed");
        require(block.timestamp < uint256(day) * DAY_LENGTH, "day already started");
        require(commitment == expectedSeedCommitment(day), "commitment mismatch");
        seedCommitment[day] = commitment;
        emit SeedCommitted(day, commitment);
    }

    // ------------------------------------------------------------------
    // Scores
    // ------------------------------------------------------------------

    /// day => player => best score that day.
    mapping(uint32 => mapping(address => uint32)) public bestScore;
    mapping(uint32 => address[]) internal dayPlayers;
    mapping(uint32 => mapping(address => bool)) internal hasPlayedDay;

    /// All-time best score per player.
    mapping(address => uint32) public allTimeBest;
    address[] internal allTimePlayers;
    mapping(address => bool) internal hasAllTimeEntry;

    // ------------------------------------------------------------------
    // Streaks
    // ------------------------------------------------------------------

    mapping(address => uint32) public streak;
    mapping(address => uint32) public lastPlayedDay;

    // ------------------------------------------------------------------
    // Commit / reveal
    // ------------------------------------------------------------------

    /// commitment => block timestamp when committed (0 = never committed).
    mapping(bytes32 => uint256) public commits;
    mapping(bytes32 => bool) public revealed;

    event ScoreCommitted(address indexed player, bytes32 commitment);
    event ScoreSubmitted(
        address indexed player,
        uint32 indexed day,
        uint32 score,
        uint32 streak,
        bool isNewBest
    );

    function currentDay() public view returns (uint32) {
        return uint32(block.timestamp / DAY_LENGTH);
    }

    /**
     * @notice Commit a score hash. The commitment is
     * keccak256(abi.encodePacked(player, day, score, salt)) — it binds
     * the submitting address, so only the committer can reveal it.
     */
    function commitScore(bytes32 commitment) external {
        require(commitment != bytes32(0), "empty commitment");
        require(commits[commitment] == 0, "already committed");
        commits[commitment] = block.timestamp;
        emit ScoreCommitted(msg.sender, commitment);
    }

    /**
     * @notice Reveal a previously committed score. Allowed for today or
     * yesterday (grace for runs that straddle midnight UTC). A commit can
     * be revealed exactly once.
     */
    function revealScore(uint32 day, uint32 score, bytes32 salt) external {
        bytes32 commitment = keccak256(abi.encodePacked(msg.sender, day, score, salt));
        require(commits[commitment] != 0, "no matching commit");
        require(!revealed[commitment], "already revealed");
        uint32 today = currentDay();
        require(day == today || (today > 0 && day == today - 1), "day not submittable");
        require(score <= MAX_SCORE, "score above cap");
        revealed[commitment] = true;
        _recordScore(msg.sender, day, score);
    }

    function _recordScore(address player, uint32 day, uint32 score) internal {
        bool isNewBest = false;
        if (score > bestScore[day][player]) {
            bestScore[day][player] = score;
            isNewBest = true;
            if (score > allTimeBest[player]) {
                allTimeBest[player] = score;
            }
        }
        if (!hasPlayedDay[day][player]) {
            hasPlayedDay[day][player] = true;
            dayPlayers[day].push(player);
        }
        if (!hasAllTimeEntry[player]) {
            hasAllTimeEntry[player] = true;
            allTimePlayers.push(player);
        }
        // Streaks only advance on a strictly newer day, so a late reveal
        // for yesterday never corrupts a streak that already includes
        // today.
        uint32 last = lastPlayedDay[player];
        if (day > last) {
            if (day == last + 1) {
                streak[player] += 1;
            } else {
                streak[player] = 1;
            }
            lastPlayedDay[player] = day;
        }
        emit ScoreSubmitted(player, day, score, streak[player], isNewBest);
    }

    // ------------------------------------------------------------------
    // Read helpers (the client sorts; the contract returns raw entries)
    // ------------------------------------------------------------------

    function hasPlayed(address player, uint32 day) external view returns (bool) {
        return hasPlayedDay[day][player];
    }

    function dayPlayerCount(uint32 day) external view returns (uint256) {
        return dayPlayers[day].length;
    }

    function getDayPlayers(uint32 day) external view returns (address[] memory) {
        return dayPlayers[day];
    }

    /// Parallel arrays (players[i], scores[i]) — the client sorts them.
    function getDayScores(uint32 day)
        external
        view
        returns (address[] memory players, uint32[] memory scores)
    {
        players = dayPlayers[day];
        scores = new uint32[](players.length);
        for (uint256 i = 0; i < players.length; i++) {
            scores[i] = bestScore[day][players[i]];
        }
    }

    function getAllTimeScores()
        external
        view
        returns (address[] memory players, uint32[] memory scores)
    {
        players = allTimePlayers;
        scores = new uint32[](players.length);
        for (uint256 i = 0; i < players.length; i++) {
            scores[i] = allTimeBest[players[i]];
        }
    }

    function getPlayerStats(address player)
        external
        view
        returns (uint32 streak_, uint32 lastDay, uint32 allTime)
    {
        return (streak[player], lastPlayedDay[player], allTimeBest[player]);
    }
}
