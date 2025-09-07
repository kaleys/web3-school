// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";


contract TokenSwap is Ownable {
  IERC20 public token;
  uint256 public rate;
  
  constructor(address _token, uint256 _rate) Ownable(msg.sender) {
    token = IERC20(_token);
    rate = _rate;
  }

  event BoughtToken(address indexed buyer, uint256 ethAmount, uint256 tokenAmount);
  event SoldToken(address indexed seller, uint256 tokenAmount, uint ethAmount);
  event RateChanged(uint256 oldRate, uint newRate);
  event WithdrawETH(address indexed owner, uint256 amount);
  event WithdrawToken(address indexed owner, uint256 amount);

  // eth -> token
  function buyToken() external payable {
    require(msg.value > 0, "Send ETH to buy tokens");

    // 计算代币量
    uint256 tokenAmount = msg.value * rate / 1 ether;
    require(token.balanceOf(address(this)) >= tokenAmount, 'Not enought tokens in contracts');

    // 把代币给msg.sender
    token.transfer(msg.sender, tokenAmount);

    emit BoughtToken(msg.sender, msg.value, tokenAmount);
  }

  // token -> eth
  function sellToken(uint256 tokenAmount) external {
    require(tokenAmount > 0, "Send tokens to sell");

    // 计算token能够兑换的eth
    uint256 ethAmount = (tokenAmount * 1 ether) / rate;
    require(address(this).balance >= ethAmount, 'Not enough ETH');

    // 用户先approve授权合约额度，然后合约转走代币
    require(token.transferFrom(msg.sender, address(this), tokenAmount), 'Token transfer failed');
    // 合约把eth转给用户
    payable(msg.sender).transfer(ethAmount);
    emit SoldToken(msg.sender, tokenAmount, ethAmount);
  }

  // 修改兑换比例
  function setRate(uint256 _rate) external onlyOwner {
    require(_rate > 0, 'Rate must be > 0');
    uint256 oldRate = rate;
    rate = _rate;
    emit RateChanged(oldRate, _rate);
  }

  // owner 提取eth
  function withdrawETH(uint256 amount) external onlyOwner {
    payable(owner()).transfer(amount);
    emit WithdrawETH(owner(), amount);
  }

  // owner 提取Token
  function withdrawToken(uint256 amount) external onlyOwner {
    token.transfer(owner(), amount);
    emit WithdrawToken(owner(), amount);
  }
}
