/** @format */

import { useState, useCallback } from 'react'
import { ethers } from 'ethers'
import { useWalletStore } from '../stores/walletStore'
import Aave from '../config/Aave'
import LINK from '../config/LINK'

export interface AaveStakingData {
  linkBalance: string
  aLinkBalance: string
  redeemRatio: string
  totalSupplied: string
  isLoading: boolean
}

export const useAaveStaking = () => {
  const [data, setData] = useState<AaveStakingData>({
    linkBalance: '0',
    aLinkBalance: '0',
    redeemRatio: '1.0000',
    totalSupplied: '0',
    isLoading: false
  })

  const [isApproving, setIsApproving] = useState(false)
  const [isSupplying, setIsSupplying] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)

  const { provider, address } = useWalletStore()

  // 获取 LINK 和 aLINK 余额信息
  const fetchBalances = useCallback(async () => {
    if (!provider || !address) return

    setData((prev) => ({ ...prev, isLoading: true }))

    try {
      // LINK 合约
      const linkContract = new ethers.Contract(LINK.address, LINK.abi, provider)

      // aLINK 合约
      const aLinkContract = new ethers.Contract(
        Aave.aLINKAddress,
        Aave.aLINKABI,
        provider
      )

      // Aave Pool 合约
      const poolContract = new ethers.Contract(
        Aave.poolAddress,
        Aave.poolABI,
        provider
      )

      // 并行获取数据
      const [linkBalance, aLinkBalance] = await Promise.all([
        linkContract.balanceOf(address),
        aLinkContract.balanceOf(address)
      ])

      // 计算真实赎回比例 (1 aLINK 可以赎回多少 LINK)
      let redeemRatio = '1.0000'

      if (aLinkBalance > 0) {
        try {
          // 模拟赎回所有 aLINK，看能得到多少 LINK（不实际执行交易）
          const simulatedRedeemAmount = await poolContract.withdraw.staticCall(
            LINK.address, // asset
            aLinkBalance, // 用全部 aLINK 模拟
            address // to
          )

          // 计算比例：能赎回的 LINK / aLINK 数量
          const ratio =
            Number(ethers.formatEther(simulatedRedeemAmount)) /
            Number(ethers.formatEther(aLinkBalance))
          redeemRatio = ratio.toFixed(4)
        } catch (error) {
          console.log('无法获取赎回比例，使用默认值 1:1', error)
          redeemRatio = '1.0000'
        }
      }

      setData({
        linkBalance: ethers.formatEther(linkBalance),
        aLinkBalance: ethers.formatEther(aLinkBalance),
        redeemRatio: redeemRatio,
        totalSupplied: ethers.formatEther(aLinkBalance),
        isLoading: false
      })
    } catch (error) {
      console.error('获取余额失败:', error)
      setData((prev) => ({ ...prev, isLoading: false }))
    }
  }, [provider, address])

  // 授权 LINK 给 Aave Pool
  const approveLINK = useCallback(
    async (amount: string) => {
      if (!provider || !address) return false

      setIsApproving(true)

      try {
        const signer = await provider.getSigner()
        const linkContract = new ethers.Contract(LINK.address, LINK.abi, signer)

        const amountInWei = ethers.parseEther(amount)
        const tx = await linkContract.approve(Aave.poolAddress, amountInWei)

        await tx.wait()
        return true
      } catch (error) {
        console.error('授权失败:', error)
        return false
      } finally {
        setIsApproving(false)
      }
    },
    [provider, address]
  )

  // 质押 LINK 到 Aave
  const supplyLINK = useCallback(
    async (amount: string) => {
      if (!provider || !address) return false

      setIsSupplying(true)

      try {
        const signer = await provider.getSigner()
        const poolContract = new ethers.Contract(
          Aave.poolAddress,
          Aave.poolABI,
          signer
        )

        const amountInWei = ethers.parseEther(amount)

        // supply(asset, amount, onBehalfOf, referralCode)
        const tx = await poolContract.supply(
          LINK.address, // 代币地址，类型
          amountInWei, // amount
          address, // onBehalfOf
          0 // referralCode
        )

        await tx.wait()

        // 刷新余额
        await fetchBalances()
        return true
      } catch (error) {
        console.error('质押失败:', error)
        return false
      } finally {
        setIsSupplying(false)
      }
    },
    [provider, address, fetchBalances]
  )

  // 从 Aave 提取 LINK
  const withdrawLINK = useCallback(
    async (amount: string) => {
      if (!provider || !address) return false

      setIsWithdrawing(true)

      try {
        const signer = await provider.getSigner()
        const poolContract = new ethers.Contract(
          Aave.poolAddress,
          Aave.poolABI,
          signer
        )

        const amountInWei =
          amount === 'max' ? ethers.MaxUint256 : ethers.parseEther(amount)

        // withdraw(asset, amount, to)
        const tx = await poolContract.withdraw(
          LINK.address, // asset
          amountInWei, // amount
          address // to
        )

        await tx.wait()

        // 刷新余额
        await fetchBalances()
        return true
      } catch (error) {
        console.error('提取失败:', error)
        return false
      } finally {
        setIsWithdrawing(false)
      }
    },
    [provider, address, fetchBalances]
  )

  // 检查授权额度
  const checkAllowance = useCallback(
    async (amount: string) => {
      if (!provider || !address) return false

      try {
        const linkContract = new ethers.Contract(
          LINK.address,
          LINK.abi,
          provider
        )
        const allowance = await linkContract.allowance(
          address,
          Aave.poolAddress
        )
        const amountInWei = ethers.parseEther(amount)

        return allowance >= amountInWei
      } catch (error) {
        console.error('检查授权失败:', error)
        return false
      }
    },
    [provider, address]
  )

  return {
    data,
    isApproving,
    isSupplying,
    isWithdrawing,
    fetchBalances,
    approveLINK,
    supplyLINK,
    withdrawLINK,
    checkAllowance
  }
}
