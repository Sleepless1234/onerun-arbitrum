// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {OneRunLeaderboard} from "../src/OneRunLeaderboard.sol";
import {StreakBadge} from "../src/StreakBadge.sol";

/**
 * Deploy One Run to Arbitrum Sepolia (TESTNET ONLY — chain 421614).
 *
 *   forge script script/Deploy.s.sol --rpc-url arbitrum-sepolia \
 *     --private-key $DEPLOYER_KEY --broadcast
 *
 * Deploys the leaderboard + badge, then pre-commits the daily seed
 * commitments for the next 30 days so the "seed verified on-chain"
 * badge works from day one. Anyone can extend the schedule later by
 * calling commitDailySeed for a future day.
 *
 * After broadcasting, run `node scripts/write-deployment.mjs` to write
 * the deployed addresses into app/src/lib/deployment.json.
 */
contract Deploy is Script {
    /// How many future days of seed commitments to pre-commit.
    uint32 internal constant SEED_DAYS = 30;

    function run() external {
        uint256 deployerKey = vm.envUint("DEPLOYER_KEY");
        address deployer = vm.addr(deployerKey);
        console.log("Deployer:", deployer);
        console.log("Chain:", block.chainid);
        require(block.chainid == 421614, "Deploy script is Arbitrum Sepolia only");

        vm.startBroadcast(deployerKey);

        OneRunLeaderboard board = new OneRunLeaderboard();
        console.log("OneRunLeaderboard:", address(board));

        StreakBadge badge = new StreakBadge(address(board));
        console.log("StreakBadge:", address(badge));

        uint32 today = board.currentDay();
        console.log("Today (UTC day number):", today);
        for (uint32 i = 1; i <= SEED_DAYS; i++) {
            uint32 day = today + i;
            board.commitDailySeed(day, board.expectedSeedCommitment(day));
        }
        console.log("Seed commitments pre-committed for days", today + 1, "to", today + SEED_DAYS);

        vm.stopBroadcast();
    }
}
