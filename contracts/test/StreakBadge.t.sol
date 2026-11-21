// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {OneRunLeaderboard} from "../src/OneRunLeaderboard.sol";
import {StreakBadge} from "../src/StreakBadge.sol";

contract StreakBadgeTest is Test {
    OneRunLeaderboard internal board;
    StreakBadge internal badge;

    address internal alice = address(0xA11CE);
    address internal bob = address(0xB0B);

    uint32 internal constant DAY0 = 20781;
    uint256 internal constant T0 = uint256(DAY0) * 1 days;

    function setUp() public {
        board = new OneRunLeaderboard();
        badge = new StreakBadge(address(board));
        vm.warp(T0 + 12 hours);
    }

    function _playDay(address player, uint32 day, bytes32 salt) internal {
        bytes32 commitment =
            keccak256(abi.encodePacked(player, day, uint32(100), salt));
        vm.prank(player);
        board.commitScore(commitment);
        vm.prank(player);
        board.revealScore(day, 100, salt);
    }

    /// Play `dayCount` consecutive days starting at DAY0.
    function _playStreak(address player, uint32 dayCount) internal {
        for (uint32 i = 0; i < dayCount; i++) {
            vm.warp(T0 + uint256(i) * 1 days + 12 hours);
            _playDay(player, DAY0 + i, bytes32(uint256(i + 1)));
        }
    }

    function test_claim_requiresSevenDayStreak() public {
        _playStreak(alice, 6);
        assertEq(board.streak(alice), 6);
        vm.prank(alice);
        vm.expectRevert(abi.encodeWithSelector(StreakBadge.StreakTooShort.selector, 6, 7));
        badge.claim();
    }

    function test_claim_succeedsAtSevenDays() public {
        _playStreak(alice, 7);
        assertEq(board.streak(alice), 7);
        vm.prank(alice);
        uint256 tokenId = badge.claim();
        assertEq(tokenId, 1);
        assertEq(badge.totalSupply(), 1);
        assertEq(badge.balanceOf(alice), 1);
        assertEq(badge.ownerOf(1), alice);
        assertTrue(badge.hasClaimed(alice));
        assertEq(badge.tokenOf(alice), 1);
    }

    function test_claim_onlyOnce() public {
        _playStreak(alice, 7);
        vm.prank(alice);
        badge.claim();
        vm.prank(alice);
        vm.expectRevert(StreakBadge.AlreadyClaimed.selector);
        badge.claim();
    }

    function test_claim_independentPerPlayer() public {
        _playStreak(alice, 7);
        _playStreak(bob, 7);
        vm.prank(alice);
        uint256 a = badge.claim();
        vm.prank(bob);
        uint256 b = badge.claim();
        assertEq(a, 1);
        assertEq(b, 2);
        assertEq(badge.totalSupply(), 2);
    }

    function test_tokenOf_returnsZeroWithoutBadge() public {
        assertEq(badge.tokenOf(alice), 0);
    }

    function test_tokenURI_isOnChainJson() public {
        _playStreak(alice, 7);
        vm.prank(alice);
        badge.claim();
        string memory uri = badge.tokenURI(1);
        // The URI is a data: URI carrying JSON with the badge name.
        assertTrue(bytes(uri).length > 40);
        assertEq(bytes(uri)[0], bytes("d")[0]); // "data:application/json,..."
    }

    function test_transfersAlwaysRevert() public {
        _playStreak(alice, 7);
        vm.prank(alice);
        badge.claim();

        vm.prank(alice);
        vm.expectRevert(StreakBadge.Soulbound.selector);
        badge.transferFrom(alice, bob, 1);

        vm.prank(alice);
        vm.expectRevert(StreakBadge.Soulbound.selector);
        badge.safeTransferFrom(alice, bob, 1);

        vm.prank(alice);
        vm.expectRevert(StreakBadge.Soulbound.selector);
        badge.safeTransferFrom(alice, bob, 1, "");

        vm.prank(alice);
        vm.expectRevert(StreakBadge.Soulbound.selector);
        badge.approve(bob, 1);

        vm.prank(alice);
        vm.expectRevert(StreakBadge.Soulbound.selector);
        badge.setApprovalForAll(bob, true);

        assertEq(badge.ownerOf(1), alice);
    }

    function test_supportsInterface_erc721() public view {
        assertTrue(badge.supportsInterface(0x80ac58cd)); // ERC-721
        assertTrue(badge.supportsInterface(0x5b5e139f)); // ERC-721 metadata
        assertTrue(badge.supportsInterface(0x01ffc9a7)); // ERC-165
        assertFalse(badge.supportsInterface(0xffffffff));
    }

    function test_metadata() public view {
        assertEq(badge.name(), "One Run Streak Badge");
        assertEq(badge.symbol(), "ONERUN-STREAK");
        assertEq(badge.REQUIRED_STREAK(), 7);
    }
}
