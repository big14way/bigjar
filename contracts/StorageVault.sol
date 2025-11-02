// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title StorageVault
 * @dev A personal storage vault for users to deposit and withdraw their own ETH
 */
contract StorageVault {
    mapping(address => uint256) public balances;
    uint256 public totalDeposits;

    event Deposit(address indexed user, uint256 amount, uint256 timestamp);
    event Withdrawal(address indexed user, uint256 amount, uint256 timestamp);

    // Deposit ETH to your vault
    receive() external payable {
        require(msg.value > 0, "Deposit must be greater than 0");
        balances[msg.sender] += msg.value;
        totalDeposits += msg.value;
        emit Deposit(msg.sender, msg.value, block.timestamp);
    }

    // Deposit ETH to your vault (explicit function)
    function deposit() external payable {
        require(msg.value > 0, "Deposit must be greater than 0");
        balances[msg.sender] += msg.value;
        totalDeposits += msg.value;
        emit Deposit(msg.sender, msg.value, block.timestamp);
    }

    // Get your balance
    function getMyBalance() external view returns (uint256) {
        return balances[msg.sender];
    }

    // Get any user's balance
    function getBalance(address user) external view returns (uint256) {
        return balances[user];
    }

    // Withdraw specified amount
    function withdraw(uint256 amount) external {
        require(amount > 0, "Amount must be greater than 0");
        require(balances[msg.sender] >= amount, "Insufficient balance");

        balances[msg.sender] -= amount;
        totalDeposits -= amount;

        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Withdrawal failed");

        emit Withdrawal(msg.sender, amount, block.timestamp);
    }

    // Withdraw all your funds
    function withdrawAll() external {
        uint256 balance = balances[msg.sender];
        require(balance > 0, "No balance to withdraw");

        balances[msg.sender] = 0;
        totalDeposits -= balance;

        (bool success, ) = payable(msg.sender).call{value: balance}("");
        require(success, "Withdrawal failed");

        emit Withdrawal(msg.sender, balance, block.timestamp);
    }

    // Get total contract balance
    function getTotalDeposits() external view returns (uint256) {
        return totalDeposits;
    }
}
