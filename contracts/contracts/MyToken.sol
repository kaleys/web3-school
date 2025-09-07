// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MyToken is ERC20, Ownable {
  string public constant NAME = 'YthToken';
  string public constant SYMBOL = "YTH";
  uint256 public constant INITIAL_SUPPLY = 1000000;

  constructor() ERC20(NAME, SYMBOL) Ownable(msg.sender) {
    _mint(msg.sender, INITIAL_SUPPLY);
  }

  // 没有小数
  function decimals() public view virtual override returns (uint8) {
    return 0;
  }

  // 添加一个铸币的接口，只能是合约的部署者才能调用
  function mint(address to, uint256 amount) external onlyOwner {
    _mint(to, amount);
  }
}
