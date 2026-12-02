// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {OneRunEntitlements} from "../src/OneRunEntitlements.sol";

contract OneRunEntitlementsTest is Test {
    OneRunEntitlements internal entitlements;

    address internal alice = address(0xA11CE);
    address internal bob = address(0xB0B);

    bytes32 internal emberCloak = keccak256("skin:ember-cloak");
    bytes32 internal gildedCloak = keccak256("skin:gilded-cloak");
    bytes32 internal premiumPass = keccak256("pass:season-1:premium");

    function setUp() public {
        entitlements = new OneRunEntitlements();
    }

    function test_mockPurchase_grantsEntitlement() public {
        vm.prank(alice);
        entitlements.mockPurchase(emberCloak);
        assertTrue(entitlements.hasEntitlement(alice, emberCloak));
        assertEq(entitlements.entitlementCount(alice), 1);
    }

    function test_mockPurchase_emitsEvent() public {
        vm.expectEmit(true, true, false, false);
        emit OneRunEntitlements.EntitlementGranted(alice, emberCloak);
        vm.prank(alice);
        entitlements.mockPurchase(emberCloak);
    }

    function test_mockPurchase_revertsOnDuplicate() public {
        vm.startPrank(alice);
        entitlements.mockPurchase(emberCloak);
        vm.expectRevert(
            abi.encodeWithSelector(OneRunEntitlements.AlreadyOwned.selector, emberCloak)
        );
        entitlements.mockPurchase(emberCloak);
        vm.stopPrank();
    }

    function test_mockPurchase_revertsOnEmptyId() public {
        vm.prank(alice);
        vm.expectRevert(OneRunEntitlements.EmptyEntitlementId.selector);
        entitlements.mockPurchase(bytes32(0));
    }

    function test_entitlements_arePerPlayer() public {
        vm.prank(alice);
        entitlements.mockPurchase(emberCloak);
        assertFalse(entitlements.hasEntitlement(bob, emberCloak));
        assertEq(entitlements.entitlementCount(bob), 0);
    }

    function test_hasEntitlements_batchRead() public {
        vm.startPrank(alice);
        entitlements.mockPurchase(emberCloak);
        entitlements.mockPurchase(premiumPass);
        vm.stopPrank();

        bytes32[] memory ids = new bytes32[](3);
        ids[0] = emberCloak;
        ids[1] = gildedCloak;
        ids[2] = premiumPass;
        bool[] memory owned = entitlements.hasEntitlements(alice, ids);
        assertTrue(owned[0]);
        assertFalse(owned[1]);
        assertTrue(owned[2]);
        assertEq(entitlements.entitlementCount(alice), 2);
    }

    function test_hasEntitlements_emptyCatalog() public view {
        bytes32[] memory ids = new bytes32[](0);
        bool[] memory owned = entitlements.hasEntitlements(alice, ids);
        assertEq(owned.length, 0);
    }
}
