/** @format */

import React, { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import tokenSwapContract from '../config/TokenSwap'
import tokenContract from '../config/MyToken'
import { useWalletStore } from '../stores/walletStore'
import { useToastStore } from '../stores/toastStore'
import { useLoadingStore } from '../stores/loadingStore'

export const TokenExchange: React.FC = () => {
  const [ethAmount, setEthAmount] = useState('')
  const [ythAmount, setYthAmount] = useState('')
  const [exchangeRate, setExchangeRate] = useState(4000) // 1 ETH = 4000 YTH tokens
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy')
  const [ethBalance, setEthBalance] = useState('0')
  const [ythBalance, setYthBalance] = useState('0')

  const {
    isConnected,
    provider,
    address,
    rawBalance,
    tokenBalance,
    shortAddress,
    updateWallet
  } = useWalletStore()
  const { success, error } = useToastStore()
  const { setLoading, isLoading } = useLoadingStore()

  // 获取兑换率
  const fetchExchangeRate = async () => {
    if (!provider) return

    try {
      const swapContract = new ethers.Contract(
        tokenSwapContract.address,
        tokenSwapContract.abi,
        provider
      )
      const rate = await swapContract.rate()
      setExchangeRate(parseInt(rate.toString()))
    } catch (error) {
      console.error('获取兑换率失败:', error)
    }
  }

  // YTH输入变化处理，确保YTH为整数，自动计算ETH
  const handleYthChange = (value: string) => {
    const intValue = value.replace(/\D/g, '') // 只允许数字
    setYthAmount(intValue)
    if (intValue && parseInt(intValue) > 0) {
      const calculatedEth = (parseInt(intValue) / exchangeRate).toFixed(8)
      setEthAmount(calculatedEth)
    } else {
      setEthAmount('')
    }
  }

  // 购买YTH代币
  const handleBuyToken = async () => {
    if (!isConnected || !provider || !address) {
      error('请先连接钱包')
      return
    }

    const ethValue = parseFloat(ethAmount)
    const currentEthBalance = parseFloat(ethBalance)

    if (ethValue <= 0) {
      error('请输入有效的ETH数量')
      return
    }

    if (ethValue > currentEthBalance) {
      error('ETH余额不足')
      return
    }

    setLoading(true, '正在购买YTH代币...')

    try {
      const signer = await provider.getSigner()
      const swapContract = new ethers.Contract(
        tokenSwapContract.address,
        tokenSwapContract.abi,
        signer
      )

      const ethValueWei = ethers.parseEther(ethAmount)
      const tx = await swapContract.buyToken({ value: ethValueWei })

      setLoading(true, '等待区块链确认...')
      const receipt = await tx.wait()

      // 刷新余额
      await updateWallet(true)

      success(`成功购买 ${ythAmount} YTH 代币！`)
      setEthAmount('')
      setYthAmount('')

      console.log('购买成功:', receipt)
    } catch (err) {
      const e = err as { reason?: string }
      console.error('购买失败:', e)
      if (e.reason) {
        error(`购买失败: ${e.reason}`)
      } else {
        error('购买失败，请重试')
      }
    } finally {
      setLoading(false)
    }
  }

  // 出售YTH代币
  const handleSellToken = async () => {
    if (!isConnected || !provider || !address) {
      error('请先连接钱包')
      return
    }

    const ythValue = parseInt(ythAmount)
    const currentYthBalance = parseInt(ythBalance)

    if (ythValue <= 0) {
      error('请输入有效的YTH数量')
      return
    }

    if (ythValue > currentYthBalance) {
      error('YTH代币余额不足')
      return
    }

    setLoading(true, '正在出售YTH代币...')

    try {
      const signer = await provider.getSigner()

      // 1. 先approve TokenSwap合约使用代币
      const tokenContractInstance = new ethers.Contract(
        tokenContract.address,
        tokenContract.abi,
        signer
      )

      setLoading(true, '授权代币使用...')
      const approveTx = await tokenContractInstance.approve(
        tokenSwapContract.address,
        BigInt(ythValue)
      )
      await approveTx.wait()

      // 2. 调用sellToken
      setLoading(true, '执行出售交易...')
      const swapContract = new ethers.Contract(
        tokenSwapContract.address,
        tokenSwapContract.abi,
        signer
      )

      const tx = await swapContract.sellToken(BigInt(ythValue))

      setLoading(true, '等待区块链确认...')
      const receipt = await tx.wait()

      // 刷新余额
      // await Promise.all([fetchEthBalance(), fetchYthBalance()])
      await updateWallet(true)

      success(`成功出售 ${ythAmount} YTH 代币！`)
      setEthAmount('')
      setYthAmount('')

      console.log('出售成功:', receipt)
    } catch (err) {
      const e = err as { reason?: string }
      console.error('出售失败:', e)
      if (e.reason) {
        error(`出售失败: ${e.reason}`)
      } else {
        error('出售失败，请重试')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleExchange = async () => {
    if (activeTab === 'buy') {
      await handleBuyToken()
    } else {
      await handleSellToken()
    }
  }

  // 组件挂载和钱包状态变化时的副作用
  useEffect(() => {
    if (isConnected && provider) {
      fetchExchangeRate()
      setEthBalance(ethers.formatEther(rawBalance))
      setYthBalance(ethers.formatUnits(tokenBalance, 0))
    }
  }, [isConnected, provider, rawBalance, tokenBalance])

  const isValidAmount = () => {
    if (!ythAmount || parseInt(ythAmount) <= 0) return false

    if (activeTab === 'buy') {
      // 购买时：检查计算出的ETH是否超过余额
      const requiredEth = parseFloat(ethAmount)
      const availableEth = parseFloat(ethBalance)
      return requiredEth > 0 && requiredEth <= availableEth - 0.01 // 留点gas费
    } else {
      // 出售时：检查YTH是否超过余额
      const requiredYth = parseInt(ythAmount)
      const availableYth = parseInt(ythBalance)
      return requiredYth > 0 && requiredYth <= availableYth
    }
  }

  // 获取错误提示信息
  const getValidationError = () => {
    if (!ythAmount || parseInt(ythAmount) <= 0) return ''

    if (activeTab === 'buy') {
      const requiredEth = parseFloat(ethAmount)
      const availableEth = parseFloat(ethBalance)
      if (requiredEth > availableEth - 0.01) {
        return `ETH余额不足，需要 ${requiredEth.toFixed(6)} ETH`
      }
    } else {
      const requiredYth = parseInt(ythAmount)
      const availableYth = parseInt(ythBalance)
      if (requiredYth > availableYth) {
        return `YTH余额不足，可用 ${availableYth.toLocaleString()} YTH`
      }
    }
    return ''
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-gray-400 mb-4">
              <svg
                className="mx-auto h-24 w-24"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              请先连接钱包
            </h2>
            <p className="text-gray-600">需要连接钱包才能使用代币兑换功能</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* 标题和钱包信息 */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-8 text-white">
            <h1 className="text-2xl font-bold mb-2">代币兑换</h1>
            <p className="text-blue-100 mb-4">ETH 与 YTH 代币自由兑换</p>

            <div className="bg-white/10 backdrop-blur rounded-lg p-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span>钱包地址:</span>
                <span className="font-mono">{shortAddress}</span>
              </div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span>ETH 余额:</span>
                <span className="font-mono">
                  {parseFloat(ethBalance).toFixed(6)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span>YTH 余额:</span>
                <span className="font-mono">
                  {parseInt(ythBalance).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* 汇率信息 */}
          <div className="px-6 py-4 bg-blue-50 border-b">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-blue-900">
                兑换比例
              </span>
              <span className="text-lg font-bold text-blue-900">
                1 ETH = {exchangeRate.toLocaleString()} YTH
              </span>
            </div>
          </div>

          {/* 选项卡 */}
          <div className="px-6 pt-6">
            <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
              <button
                onClick={() => setActiveTab('buy')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'buy'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                购买 YTH 代币
              </button>
              <button
                onClick={() => setActiveTab('sell')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'sell'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                出售 YTH 代币
              </button>
            </div>

            {/* 兑换表单 */}
            <div className="space-y-6">
              {/* YTH输入框 - 主要输入 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {activeTab === 'buy'
                    ? '要购买的 YTH 数量'
                    : '要出售的 YTH 数量'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={ythAmount}
                    onChange={(e) => handleYthChange(e.target.value)}
                    placeholder="0"
                    className="w-full pl-4 pr-16 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                    <span className="text-gray-500 font-medium">YTH</span>
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  可用余额: {parseInt(ythBalance).toLocaleString()} YTH
                </div>
                {getValidationError() && (
                  <div className="mt-1 text-sm text-red-600">
                    {getValidationError()}
                  </div>
                )}
              </div>

              {/* 交换图标 */}
              <div className="flex justify-center">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                    />
                  </svg>
                </div>
              </div>

              {/* ETH显示框 - 自动计算结果 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {activeTab === 'buy' ? '需要支付的 ETH' : '将获得的 ETH'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={ethAmount}
                    readOnly
                    placeholder="0.0"
                    className="w-full pl-4 pr-20 py-3 border border-gray-200 rounded-lg bg-gray-50 text-lg font-mono cursor-not-allowed"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 space-x-2">
                    <span className="text-gray-500 font-medium">ETH</span>
                    <svg
                      className="w-4 h-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                </div>
                <div className="mt-1 text-xs text-gray-500 flex items-center">
                  <svg
                    className="w-3 h-3 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  自动计算 (按 1 ETH = {exchangeRate.toLocaleString()} YTH)
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  可用余额: {parseFloat(ethBalance).toFixed(6)} ETH
                </div>
              </div>

              {/* 兑换按钮 */}
              <button
                onClick={handleExchange}
                disabled={!isValidAmount() || isLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-4 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isLoading
                  ? '处理中...'
                  : activeTab === 'buy'
                  ? '购买 YTH 代币'
                  : '出售 YTH 代币'}
              </button>

              {/* 快捷操作按钮 */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => {
                    if (activeTab === 'buy') {
                      // 购买时：根据ETH余额计算能买多少YTH（留点gas费）
                      const maxEth = Math.max(0, parseFloat(ethBalance) - 0.01)
                      const maxYth = Math.floor(maxEth * exchangeRate)
                      handleYthChange(maxYth.toString())
                    } else {
                      // 出售时：使用全部YTH余额
                      handleYthChange(ythBalance)
                    }
                  }}
                  className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  最大
                </button>
                <button
                  onClick={() => {
                    if (activeTab === 'buy') {
                      // 购买时：根据一半ETH余额计算能买多少YTH
                      const halfEth = Math.max(0, parseFloat(ethBalance) / 2)
                      const halfMaxYth = Math.floor(halfEth * exchangeRate)
                      handleYthChange(halfMaxYth.toString())
                    } else {
                      // 出售时：使用一半YTH余额
                      const halfYth = Math.floor(parseInt(ythBalance) / 2)
                      handleYthChange(halfYth.toString())
                    }
                  }}
                  className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  50%
                </button>
                <button
                  onClick={() => {
                    if (activeTab === 'buy') {
                      // 购买时：根据1/4 ETH余额计算能买多少YTH
                      const quarterEth = Math.max(0, parseFloat(ethBalance) / 4)
                      const quarterMaxYth = Math.floor(
                        quarterEth * exchangeRate
                      )
                      handleYthChange(quarterMaxYth.toString())
                    } else {
                      // 出售时：使用1/4 YTH余额
                      const quarterYth = Math.floor(parseInt(ythBalance) / 4)
                      handleYthChange(quarterYth.toString())
                    }
                  }}
                  className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  25%
                </button>
                <button
                  onClick={() => {
                    setEthAmount('')
                    setYthAmount('')
                  }}
                  className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  清空
                </button>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-gray-50">
            <p className="text-xs text-gray-600 text-center">
              YTH代币不支持小数，兑换时将自动取整。网络费用由区块链网络收取。
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
