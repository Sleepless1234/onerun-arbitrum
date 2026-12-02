// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {OneRunEntitlements} from "../src/OneRunEntitlements.sol";

/**
 * Deploy OneRunEntitlements to Arbitrum Sepolia (TESTNET ONLY — chain 421614).
 *
 *   forge script script/DeployEntitlements.s.sol --rpc-url arbitrum-sepolia \
 *     --private-key $DEPLOYER_KEY --broadcast
 *
 * The entitlements contract contains a free `mockPurchase` grant path, so
 * it must only ever exist on a valueless testnet. The chain-id guard below
 * makes an accidental mainnet deploy impossible from this script.
 *
 * After broadcasting, add the address to app/src/lib/deployment.json
 * under the "entitlements" key.
 */
contract DeployEntitlements is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("DEPLOYER_KEY");
        address deployer = vm.addr(deployerKey);
        console.log("Deployer:", deployer);
        console.log("Chain:", block.chainid);
        require(block.chainid == 421614, "DeployEntitlements is Arbitrum Sepolia only");

        vm.startBroadcast(deployerKey);
        OneRunEntitlements entitlements = new OneRunEntitlements();
        console.log("OneRunEntitlements:", address(entitlements));
        vm.stopBroadcast();
    }
}
