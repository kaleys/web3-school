/** @format */

import React, { useState, useEffect } from 'react'
import { useAaveStaking } from '../hooks/useAaveStaking'

export const AaveStaking: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'supply' | 'withdraw'>('supply')
  const [amount, setAmount] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const {
    data,
    isApproving,
    isSupplying,
    isWithdrawing,
    fetchBalances,
    approveLINK,
    supplyLINK,
    withdrawLINK,
    checkAllowance
  } = useAaveStaking()

  useEffect(() => {
    fetchBalances()
  }, [fetchBalances])

  const handleSupply = async () => {
    if (!amount || parseFloat(amount) <= 0) return

    try {
      // 检查是否需要授权
      const hasAllowance = await checkAllowance(amount)
      
      if (!hasAllowance) {
        // 需要先授权
        const approved = await approveLINK(amount)
        if (!approved) {
          alert('授权失败，请重试')
          return
        }
      }

      // 执行质押
      const success = await supplyLINK(amount)
      if (success) {
        setSuccessMessage(`成功质押 ${amount} LINK 到 Aave!`)
        setShowSuccess(true)
        setAmount('')
        setTimeout(() => setShowSuccess(false), 3000)
      } else {
        alert('质押失败，请重试')
      }
    } catch (error) {
      console.error('质押过程出错:', error)
      alert('质押过程出错，请重试')
    }
  }

  const handleWithdraw = async () => {
    if (!amount || parseFloat(amount) <= 0) return

    try {
      const success = await withdrawLINK(amount)
      if (success) {
        setSuccessMessage(`成功提取 ${amount} LINK!`)
        setShowSuccess(true)
        setAmount('')
        setTimeout(() => setShowSuccess(false), 3000)
      } else {
        alert('提取失败，请重试')
      }
    } catch (error) {
      console.error('提取过程出错:', error)
      alert('提取过程出错，请重试')
    }
  }

  const handleMaxAmount = () => {
    if (activeTab === 'supply') {
      setAmount(data.linkBalance)
    } else {
      setAmount(data.aLinkBalance)
    }
  }

  const isLoading = isApproving || isSupplying || isWithdrawing

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">Aave LINK 质押</h3>
        <p className="text-gray-600 text-sm">
          将 LINK 代币质押到 Aave 协议中赚取收益
        </p>
      </div>

      {/* 成功提示 */}
      {showSuccess && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="text-green-500">✅</div>
            <p className="text-sm text-green-600">{successMessage}</p>
          </div>
        </div>
      )}

      {/* 余额信息 */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">LINK 余额</div>
          <div className="text-lg font-semibold text-gray-900">
            {data.isLoading ? '...' : parseFloat(data.linkBalance).toFixed(4)} LINK
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-1">已质押 (aLINK)</div>
          <div className="text-lg font-semibold text-gray-900">
            {data.isLoading ? '...' : parseFloat(data.aLinkBalance).toFixed(4)} aLINK
          </div>
        </div>
      </div>

      {/* 赎回比例信息 */}
      <div className="bg-purple-50 rounded-lg p-4 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-sm text-gray-600">当前赎回比例</div>
            <div className="text-lg font-bold text-purple-600">
              1 aLINK = {data.isLoading ? '...' : data.redeemRatio} LINK
            </div>
            <div className="text-xs text-gray-500 mt-1">
              比例越高，收益越多
            </div>
          </div>
          <div className="text-purple-500 text-3xl">🔄</div>
        </div>
      </div>

      {/* 标签切换 */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
        <button
          onClick={() => setActiveTab('supply')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'supply'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          质押 LINK
        </button>
        <button
          onClick={() => setActiveTab('withdraw')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'withdraw'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          提取 LINK
        </button>
      </div>

      {/* 操作区域 */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {activeTab === 'supply' ? '质押数量' : '提取数量'}
          </label>
          <div className="relative">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
            <button
              onClick={handleMaxAmount}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-600 hover:text-blue-700 text-sm font-medium"
              disabled={isLoading}
            >
              MAX
            </button>
          </div>
        </div>

        {activeTab === 'supply' && (
          <div className="text-sm text-gray-600">
            可用余额: {parseFloat(data.linkBalance).toFixed(4)} LINK
          </div>
        )}

        {activeTab === 'withdraw' && (
          <div className="text-sm text-gray-600">
            已质押: {parseFloat(data.aLinkBalance).toFixed(4)} aLINK
          </div>
        )}

        <button
          onClick={activeTab === 'supply' ? handleSupply : handleWithdraw}
          disabled={
            isLoading || 
            !amount || 
            parseFloat(amount) <= 0 ||
            (activeTab === 'supply' && parseFloat(amount) > parseFloat(data.linkBalance)) ||
            (activeTab === 'withdraw' && parseFloat(amount) > parseFloat(data.aLinkBalance))
          }
          className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-colors ${
            activeTab === 'supply'
              ? 'bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400'
              : 'bg-green-600 hover:bg-green-700 disabled:bg-gray-400'
          } disabled:cursor-not-allowed`}
        >
          {isLoading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>
                {isApproving && '授权中...'}
                {isSupplying && '质押中...'}
                {isWithdrawing && '提取中...'}
              </span>
            </div>
          ) : (
            activeTab === 'supply' ? '质押 LINK' : '提取 LINK'
          )}
        </button>

        {/* 说明文字 */}
        {activeTab === 'supply' && (
          <div className="text-xs text-gray-500 mt-2">
            ⚡ 首次质押需要先授权 LINK 代币给 Aave 协议
          </div>
        )}
      </div>

      {/* 交易提示 */}
      <div className="mt-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start space-x-2">
          <div className="text-yellow-500 text-sm mt-0.5">⚠️</div>
          <div className="text-xs text-yellow-700">
            <p className="mb-1">• 质押后会收到等量的 aLINK 代币作为收益凭证</p>
            <p className="mb-1">• aLINK 余额会随时间增长，反映您的收益</p>
            <p>• 提取时需要消耗 gas 费用，请确保钱包有足够 ETH</p>
          </div>
        </div>
      </div>
    </div>
  )
}