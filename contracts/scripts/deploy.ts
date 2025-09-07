/** @format */

import { network } from 'hardhat'

const { ethers } = await network.connect()

async function main() {
  console.log('开始部署合约')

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
  console.log('正在部署token合约...')
  const contract = await ethers.getContractFactory('MyToken')
  const myToken = await contract.deploy()

  await myToken.waitForDeployment()

  const contractAddress = await myToken.getAddress()
  console.log('token合约已成功部署到:', contractAddress)

  // 验证合约部署
  console.log('验证合约部署...')
  // 查询 deployer 的余额
  const balancetoken = await myToken.balanceOf(deployer.address)
  console.log('部署者地址:', deployer.address)
  console.log('部署者代币余额:', balancetoken.toString())

  console.log('✅ 部署成功!')
  console.log(`合约地址: ${contractAddress}`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('部署失败:', error)
    process.exit(1)
  })
