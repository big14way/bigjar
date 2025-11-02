// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title BaseTipJar
 * @dev A simple tip jar contract that accepts ETH tips and tracks the total balance
 */
contract BaseTipJar {
    address public owner;
    uint256 public totalTipsReceived;

    event TipReceived(address indexed from, uint256 amount, uint256 timestamp);
    event Withdrawal(address indexed to, uint256 amount, uint256 timestamp);

    constructor() {
        owner = msg.sender;
    }

    // Accept ETH tips directly
    receive() external payable {
        require(msg.value > 0, "Tip must be greater than 0");
        totalTipsReceived += msg.value;
        emit TipReceived(msg.sender, msg.value, block.timestamp);
    }

    // Alternative function to send tips with a message
    function sendTip() external payable {
        require(msg.value > 0, "Tip must be greater than 0");
        totalTipsReceived += msg.value;
        emit TipReceived(msg.sender, msg.value, block.timestamp);
    }

    // Get the current balance of the tip jar
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    // Get total tips received (lifetime)
    function getTotalTips() external view returns (uint256) {
        return totalTipsReceived;
    }

    // Owner can withdraw funds
    function withdraw(uint256 amount) external {
        require(msg.sender == owner, "Only owner can withdraw");
        require(amount <= address(this).balance, "Insufficient balance");

        (bool success, ) = payable(owner).call{value: amount}("");
        require(success, "Withdrawal failed");

        emit Withdrawal(owner, amount, block.timestamp);
    }

    // Withdraw all funds
    function withdrawAll() external {
        require(msg.sender == owner, "Only owner can withdraw");
        uint256 balance = address(this).balance;
        require(balance > 0, "No balance to withdraw");

        (bool success, ) = payable(owner).call{value: balance}("");
        require(success, "Withdrawal failed");

        emit Withdrawal(owner, balance, block.timestamp);
    }
}
