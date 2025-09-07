/** @format */

import { useWalletStore, supportedChains } from '../stores/walletStore'
import type { Chain, resultType } from '../stores/walletStore'
import { useToastStore } from '../stores/toastStore'
import { useEffect, useRef } from 'react'

interface WalletConnectionProps {
  className?: string
}

export const WalletConnection: React.FC<WalletConnectionProps> = ({
  className
}) => {
  const {
    isConnected,
    currentChain,
    provider,
    balance,
    shortAddress,
    isLoading,
    isDropdownOpen,
    tokenBalance,
    connectWallet,
    disconnectWallet,
    updateWallet,
    resetProvider,
    switchChain,
    setDropdownOpen
  } = useWalletStore()

  const { error } = useToastStore()

  const dropdownRef = useRef<HTMLDivElement>(null)

  // 封装连接钱包逻辑
  const handleConnect = async () => {
    const result = await connectWallet()
    if (!result.success) {
      const message = result.message || '连接失败，请重试'
      // if (message == '请安装MetaMask钱包') {
      //   custom('')
      // }
      error(message)
    }
  }

  useEffect(() => {
    if (!provider) {
      return
    }
    const handler = async (params: unknown) => {
      const fn = await updateWallet(false, params as string | string[])
      if (!fn.success) {
        error(fn.message || '操作失败，请稍后再试')
      }
    }
    const disconnectHandler = () => {
      window.ethereum.removeListener('accountsChanged', handler)
      window.ethereum.removeListener('chainChanged', handler)
      window.ethereum.removeListener('disconnect', disconnectHandler)
      disconnectWallet()
    }

    window.ethereum.on('accountsChanged', handler)
    window.ethereum.on('chainChanged', handler)
    window.ethereum.on('disconnect', disconnectHandler)
    return () => {
      window.ethereum.removeListener('accountsChanged', handler)
      window.ethereum.removeListener('chainChanged', handler)
      window.ethereum.removeListener('disconnect', disconnectHandler)
    }
  }, [provider, updateWallet, resetProvider, disconnectWallet, error])

  // 封装切换网络逻辑
  const handleSwitchChain = async (chain: Chain) => {
    const result: resultType = await switchChain(chain)
    if (!result.success) {
      error(result.message || '切换网络失败，请稍后在试')
    }
  }

  // 封装断开连接逻辑
  const handleDisconnect = () => {
    disconnectWallet()
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false)
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isDropdownOpen, setDropdownOpen])

  // Close dropdown when pressing Escape
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false)
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('keydown', handleEscapeKey)
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey)
    }
  }, [isDropdownOpen, setDropdownOpen])

  if (isConnected) {
    return (
      <div className={`relative ${className}`}>
        <button
          onClick={() => setDropdownOpen(!isDropdownOpen)}
          className="flex items-center space-x-3 px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all duration-300 shadow-lg group"
          disabled={isLoading}
        >
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center shadow-lg">
              {isLoading ? (
                <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
              )}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-sm font-medium text-white drop-shadow-sm">
                {shortAddress}
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-xs text-white/80 flex items-center space-x-1">
                  <span className="inline-block w-1.5 h-1.5 bg-white/60 rounded-full animate-pulse"></span>
                  <span>
                    {balance} {currentChain.symbol}
                  </span>
                </div>
                {tokenBalance > 0 && (
                  <div className="text-xs bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent font-bold flex items-center space-x-1">
                    <span className="inline-block w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-sm shadow-emerald-400/50"></span>
                    <span>{tokenBalance} YTH</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${
              isDropdownOpen ? 'rotate-180' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {isDropdownOpen && (
          <div
            ref={dropdownRef}
            className="absolute right-0 mt-2 w-72 bg-white backdrop-blur-md border border-gray-200 rounded-xl shadow-2xl z-50"
          >
            <div className="p-4 space-y-3">
              {/* Header with close button */}
              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center shadow-lg">
                    <div className="w-3 h-3 bg-white rounded-full"></div>
                  </div>
                  <div className="text-gray-800 text-sm font-medium">
                    {shortAddress}
                  </div>
                </div>
                <button
                  onClick={() => setDropdownOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                >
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Token balances */}
              <div className="space-y-3">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 hover:bg-gray-100 transition-colors duration-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">
                      {currentChain.symbol}
                    </span>
                    <span className="text-gray-900 font-bold text-lg">
                      {balance}
                    </span>
                  </div>
                </div>

                {tokenBalance !== null && tokenBalance !== undefined && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 hover:bg-emerald-100 transition-colors duration-200">
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-700 font-medium">
                        YTH Token
                      </span>
                      <span className="text-emerald-900 font-bold text-lg">
                        {tokenBalance}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Network List */}
              <div className="space-y-3">
                <div className="text-sm font-medium text-gray-700 px-1">
                  网络
                </div>
                <div className="space-y-1">
                  {Object.entries(supportedChains).map(([key, chain]) => (
                    <button
                      key={key}
                      onClick={() => handleSwitchChain(chain)}
                      disabled={isLoading}
                      className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                        currentChain.id === chain.id
                          ? 'bg-blue-100 text-blue-900 border border-blue-200'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      <span className="text-lg">{chain.icon}</span>
                      <div className="text-left flex-1">
                        <div className="text-sm font-medium">{chain.name}</div>
                        <div className="text-xs text-gray-500">
                          {chain.symbol}
                        </div>
                      </div>
                      {currentChain.id === chain.id && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleDisconnect}
                  className="w-full px-3 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 hover:text-red-700 rounded-lg text-sm font-medium transition-all duration-300"
                >
                  断开连接
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <button
      onClick={handleConnect}
      disabled={isLoading}
      className={`group relative px-6 py-2 rounded-xl font-medium transition-all duration-300 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-700 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <div className="absolute inset-0 bg-white/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      <div className="relative flex items-center space-x-2 text-white">
        {isLoading ? (
          <div className="w-5 h-5 border border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v2a2 2 0 002 2z"
            />
          </svg>
        )}
        <span>{isLoading ? '连接中...' : '连接钱包'}</span>
      </div>

      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/50 to-purple-400/50 blur-lg opacity-50 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
    </button>
  )
}
