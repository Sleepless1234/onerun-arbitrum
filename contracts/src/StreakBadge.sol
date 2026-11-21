// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title StreakBadge
 * @notice Soulbound streak-achievement badge for One Run: a minimal
 * ERC-721 that can be minted but never transferred. A player who has a
 * 7-day streak on the OneRunLeaderboard may claim exactly one badge.
 *
 * Soulbound by design: transferFrom / safeTransferFrom / approve /
 * setApprovalForAll all revert. There is no owner, no admin mint, no
 * allowlist — eligibility is read live from the leaderboard contract.
 *
 * tokenURI is a fully on-chain data URI (plain JSON, no base64) so the
 * badge needs no external metadata host.
 */
interface IOneRunLeaderboard {
    function streak(address player) external view returns (uint32);
}

contract StreakBadge {
    IOneRunLeaderboard public immutable leaderboard;

    string public constant name = "One Run Streak Badge";
    string public constant symbol = "ONERUN-STREAK";

    /// Streak length required to claim.
    uint32 public constant REQUIRED_STREAK = 7;

    uint256 internal nextTokenId = 1;
    uint256 public totalSupply;

    mapping(uint256 => address) internal owners;
    mapping(address => uint256) internal balances;
    mapping(address => bool) public hasClaimed;

    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);

    error Soulbound();
    error StreakTooShort(uint32 current, uint32 required);
    error AlreadyClaimed();

    constructor(address leaderboardAddress) {
        leaderboard = IOneRunLeaderboard(leaderboardAddress);
    }

    /// Mint one badge to the caller. Requires a 7+ day streak on the
    /// leaderboard and no previous claim.
    function claim() external returns (uint256 tokenId) {
        if (hasClaimed[msg.sender]) revert AlreadyClaimed();
        uint32 current = leaderboard.streak(msg.sender);
        if (current < REQUIRED_STREAK) revert StreakTooShort(current, REQUIRED_STREAK);
        tokenId = nextTokenId++;
        hasClaimed[msg.sender] = true;
        owners[tokenId] = msg.sender;
        balances[msg.sender] += 1;
        totalSupply += 1;
        emit Transfer(address(0), msg.sender, tokenId);
    }

    function tokenOf(address player) external view returns (uint256) {
        // Linear scan is fine: the badge population is small and this is
        // a view. Returns 0 when the player holds no badge.
        for (uint256 id = 1; id < nextTokenId; id++) {
            if (owners[id] == player) return id;
        }
        return 0;
    }

    // --- Minimal ERC-721 read surface ---

    function balanceOf(address owner) external view returns (uint256) {
        require(owner != address(0), "zero address");
        return balances[owner];
    }

    function ownerOf(uint256 tokenId) external view returns (address) {
        address owner = owners[tokenId];
        require(owner != address(0), "nonexistent token");
        return owner;
    }

    function tokenURI(uint256 tokenId) external view returns (string memory) {
        require(owners[tokenId] != address(0), "nonexistent token");
        return string(
            abi.encodePacked(
                "data:application/json,{",
                '"name":"One Run 7-Day Streak Badge",',
                '"description":"Awarded on-chain to a player who kept a One Run streak alive for 7 consecutive days. Soulbound - it can never leave its owner.",',
                '"attributes":[{"trait_type":"Streak","value":7},{"trait_type":"Soulbound","value":"yes"}]',
                "}"
            )
        );
    }

    // --- Soulbound: every transfer / approval path reverts ---

    function approve(address /* to */, uint256 /* tokenId */) external pure {
        revert Soulbound();
    }

    function getApproved(uint256 /* tokenId */) external pure returns (address) {
        return address(0);
    }

    function setApprovalForAll(address /* operator */, bool /* approved */) external pure {
        revert Soulbound();
    }

    function isApprovedForAll(address /* owner */, address /* operator */)
        external
        pure
        returns (bool)
    {
        return false;
    }

    function transferFrom(address /* from */, address /* to */, uint256 /* tokenId */)
        external
        pure
    {
        revert Soulbound();
    }

    function safeTransferFrom(address /* from */, address /* to */, uint256 /* tokenId */)
        external
        pure
    {
        revert Soulbound();
    }

    function safeTransferFrom(
        address /* from */,
        address /* to */,
        uint256 /* tokenId */,
        bytes calldata /* data */
    ) external pure {
        revert Soulbound();
    }

    /// ERC-165: ERC-721 + ERC-721 metadata.
    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == 0x80ac58cd || interfaceId == 0x5b5e139f || interfaceId == 0x01ffc9a7;
    }
}
