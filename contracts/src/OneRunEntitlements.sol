// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title OneRunEntitlements
 * @notice Soulbound cosmetic entitlements for One Run: character skins and
 * season-pass tiers. Deployed on Arbitrum Sepolia (TESTNET ONLY).
 *
 * Design notes (Phase 1):
 * - Entitlements are pure cosmetics. They never affect gameplay, scores,
 *   or leaderboard standing. There is no token, no price, and no payout
 *   attached to them — ever.
 * - Entitlements are soulbound: there is no transfer function at all, so
 *   an entitlement can never leave the wallet that unlocked it. This
 *   matches the StreakBadge philosophy (identity, not an asset).
 * - An entitlement is identified by a bytes32 id = keccak256 of a slug
 *   string, e.g. keccak256("skin:ember-cloak"). The catalog of slugs
 *   lives in the client (app/src/lib/entitlements.ts); the contract only
 *   records who holds what.
 *
 * TESTNET MOCK PURCHASE: `mockPurchase` grants an entitlement for free.
 * It exists so the complete unlock flow (browse → unlock → equip) can be
 * exercised end-to-end on testnet without any payment rail. This
 * contract must never be deployed to a network with real value: on a
 * production deployment the grant path would sit behind a real payment
 * check instead. The deploy script hard-requires chain 421614.
 */
contract OneRunEntitlements {
    /// player => entitlementId => owned.
    mapping(address => mapping(bytes32 => bool)) public hasEntitlement;

    /// How many entitlements a player holds (for quick UI counts).
    mapping(address => uint256) public entitlementCount;

    event EntitlementGranted(address indexed player, bytes32 indexed entitlementId);

    error AlreadyOwned(bytes32 entitlementId);
    error EmptyEntitlementId();

    /**
     * @notice TESTNET ONLY: grant the caller an entitlement, free of charge.
     * Named "mock" on purpose — no payment happens here, and the client
     * labels it as a testnet preview everywhere it is offered.
     */
    function mockPurchase(bytes32 entitlementId) external {
        if (entitlementId == bytes32(0)) revert EmptyEntitlementId();
        if (hasEntitlement[msg.sender][entitlementId]) revert AlreadyOwned(entitlementId);
        hasEntitlement[msg.sender][entitlementId] = true;
        entitlementCount[msg.sender] += 1;
        emit EntitlementGranted(msg.sender, entitlementId);
    }

    /// Batch read for the wardrobe / season-pass UI: one call for the
    /// whole catalog instead of one call per item.
    function hasEntitlements(address player, bytes32[] calldata entitlementIds)
        external
        view
        returns (bool[] memory owned)
    {
        owned = new bool[](entitlementIds.length);
        for (uint256 i = 0; i < entitlementIds.length; i++) {
            owned[i] = hasEntitlement[player][entitlementIds[i]];
        }
    }
}
