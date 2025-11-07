// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Counter {
    uint256 private count;
    address public owner;

    event Incremented(uint256 indexed newValue, address indexed caller, uint256 timestamp);
    event Decremented(uint256 indexed newValue, address indexed caller, uint256 timestamp);
    event Reset(address indexed caller, uint256 timestamp);

    constructor() {
        owner = msg.sender;
        count = 0;
    }

    function increment() external {
        count += 1;
        emit Incremented(count, msg.sender, block.timestamp);
    }

    function decrement() external {
        require(count > 0, "Counter: cannot decrement below zero");
        count -= 1;
        emit Decremented(count, msg.sender, block.timestamp);
    }

    function reset() external {
        require(msg.sender == owner, "Counter: only owner can reset");
        count = 0;
        emit Reset(msg.sender, block.timestamp);
    }

    function getCount() external view returns (uint256) {
        return count;
    }
}
