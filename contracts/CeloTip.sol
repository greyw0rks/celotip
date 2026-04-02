// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
}

/**
 * @title CeloTip
 * @notice Community tipping contract using cUSD on Celo
 * @dev Emits TipSent events for leaderboard indexing via getLogs
 */
contract CeloTip {
    IERC20 public immutable cUSD;

    struct TipRecord {
        address from;
        address to;
        uint256 amount;
        string message;
        uint256 timestamp;
    }

    // Track totals for leaderboard
    mapping(address => uint256) public totalSent;
    mapping(address => uint256) public totalReceived;
    mapping(address => uint256) public tipCount;

    TipRecord[] public tips;

    event TipSent(
        address indexed from,
        address indexed to,
        uint256 amount,
        string message,
        uint256 timestamp
    );

    error ZeroAmount();
    error InvalidRecipient();
    error TransferFailed();
    error SelfTip();

    constructor(address _cUSD) {
        cUSD = IERC20(_cUSD);
    }

    /**
     * @notice Send a cUSD tip to a recipient with an optional message
     * @param recipient Address to receive the tip
     * @param amount Amount in cUSD (18 decimals)
     * @param message Optional shoutout message (max 280 chars)
     */
    function tip(
        address recipient,
        uint256 amount,
        string calldata message
    ) external {
        if (amount == 0) revert ZeroAmount();
        if (recipient == address(0)) revert InvalidRecipient();
        if (recipient == msg.sender) revert SelfTip();

        bool success = cUSD.transferFrom(msg.sender, recipient, amount);
        if (!success) revert TransferFailed();

        totalSent[msg.sender] += amount;
        totalReceived[recipient] += amount;
        tipCount[msg.sender]++;

        tips.push(TipRecord({
            from: msg.sender,
            to: recipient,
            amount: amount,
            message: message,
            timestamp: block.timestamp
        }));

        emit TipSent(msg.sender, recipient, amount, message, block.timestamp);
    }

    /// @notice Returns the total number of tips ever sent
    function getTipsCount() external view returns (uint256) {
        return tips.length;
    }

    /// @notice Returns paginated tip records (newest first)
    function getRecentTips(uint256 offset, uint256 limit)
        external
        view
        returns (TipRecord[] memory)
    {
        uint256 total = tips.length;
        if (offset >= total) return new TipRecord[](0);

        uint256 end = total - offset;
        uint256 start = end > limit ? end - limit : 0;
        uint256 size = end - start;

        TipRecord[] memory result = new TipRecord[](size);
        for (uint256 i = 0; i < size; i++) {
            result[i] = tips[start + i];
        }
        return result;
    }
}
