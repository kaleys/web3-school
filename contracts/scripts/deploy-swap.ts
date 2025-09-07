/** @format */

import { network } from 'hardhat'
import * as dotenv from 'dotenv'

dotenv.config()

const { ethers } = await network.connect()

const tokenAddress = process.env.CONTRACT_TOKEN_ADDRESS || '' // 使用之前部署的 token 合约地址

if (!tokenAddress) {
  throw new Error('没有erc20代币的合约地址')
}
async function main() {
  console.log('开始部署swap合约')

  // 获取部署账户
  const [deployer] = await ethers.getSigners()
  console.log('部署账户:', deployer.address)

  // 检查账户余额
  const balance = await ethers.provider.getBalance(deployer.address)
  console.log('账户余额:', ethers.formatEther(balance), 'ETH')

  if (balance === 0n) {
    throw new Error('部署账户余额为0，请先充值')
  }

  // 部署合约
  console.log('正在部署swap合约...')
  const contract = await ethers.getContractFactory('TokenSwap')
  const myToken = await contract.deploy(tokenAddress, 4000n)

  await myToken.waitForDeployment()

  const contractAddress = await myToken.getAddress()
  console.log('swap合约已成功部署到:', contractAddress)

  // 验证合约部署
  console.log('验证合约部署...')
  const code = await ethers.provider.getCode(contractAddress)
  if (code === '0x') {
    throw new Error('合约部署失败')
  }

  console.log('✅ 部署成功!')
  console.log(`合约地址: ${contractAddress}`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('部署失败:', error)
    process.exit(1)
  })
