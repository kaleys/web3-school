/** @format */

import { create } from 'zustand'
import { ethers } from 'ethers'
import MyToken from '../config/MyToken'
import BigNumber from 'bignumber.js'

export interface Chain {
  id: string
  name: string
  symbol: string
  icon: string
  rpcUrl: string
}

export type resultType = {
  success: 0 | 1
  message?: string
}

export const supportedChains: Record<string, Chain> = {
  1: {
    id: '1',
    name: 'Ethereum',
    symbol: 'ETH',
    icon: '⟠',
    rpcUrl:
      import.meta.env.VITE_ETHEREUM_RPC_URL || 'https://mainnet.infura.io/v3/'
  },
  11155111: {
    id: '11155111',
    name: 'Sepolia',
    symbol: 'ETH',
    icon: '⬟',
    rpcUrl: 'https://sepolia.infura.io/v3/'
  },
  31337: {
    id: '31337',
    name: 'hardhat',
    symbol: 'ETH',
    icon: '⬟',
    rpcUrl: 'http://127.0.0.1:8545'
  }
}

export function formatBalance(value: bigint): string {
  const v = ethers.formatEther(value.toString())
  const n = new BigNumber(v)
  return n.toFixed(6)
}

async function resetWallet(
  provider: ethers.BrowserProvider,
  params?: string | string[]
) {
  try {
    let account = null
    if (params && typeof params === 'object') {
      account = params[0]
    } else {
      const accounts = await provider.send(`eth_requestAccounts`, [])
      account = accounts[0]
    }

    let chainId = null
    // 如果监听到了chainId的变动，那么如果再通过provider.getNetwork来获取网络信息会报错
    if (params && typeof params === 'string') {
      chainId = BigInt(params)
    } else {
      chainId = (await provider.getNetwork()).chainId
    }

    const rawBalance = await provider.getBalance(account)
    const balance = formatBalance(rawBalance)
    const ensName = chainId === 1n ? await provider.lookupAddress(account) : ''
    const currentChain =
      supportedChains[chainId.toString()] || supportedChains['1']

    return {
      isConnected: true,
      address: account,
      currentChain,
      ensName,
      rawBalance,
      balance
    }
  } catch (error) {
    console.log(error)
    throw new Error('钱包连接失败')
  }
}

async function getTokenBalance(
  address: string,
  provider: ethers.BrowserProvider
): Promise<bigint> {
  try {
    const contract = new ethers.Contract(MyToken.address, MyToken.abi, provider)
    const balance = await contract.balanceOf(address)
    console.log(balance)
    return balance
  } catch (error) {
    console.log(error)
    return 0n
  }
}

function formatAddress(address: string, ensName: string | null): string {
  if (ensName) {
    return ensName
  } else {
    const addr = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : ''
    return addr
  }
}

interface WalletState {
  // Connection state
  isConnected: boolean
  address: string
  shortAddress: string
  ensName: string | null
  currentChain: Chain
  isLoading: boolean
  provider: ethers.BrowserProvider | null

  // Balance
  balance: string // 格式化后的余额（如 "1,250"）
  rawBalance: bigint // 原始金额（如 "1250000000000000000000" 对应1250个代币）
  tokenBalance: bigint

  // Verification state
  isVerified: boolean

  // UI states
  isDropdownOpen: boolean
  showChainSelector: boolean

  // Actions
  connectWallet: () => Promise<resultType>
  disconnectWallet: () => void
  updateWallet: (
    changeLoading?: boolean,
    params?: string | string[]
  ) => Promise<resultType>
  resetProvider: () => void
  switchChain: (chain: Chain) => Promise<resultType>
  setDropdownOpen: (open: boolean) => void
  setChainSelectorOpen: (open: boolean) => void
  setLoading: (loading: boolean) => void
  setVerified: (verified: boolean) => void
}

export const useWalletStore = create<WalletState>()((set, get) => ({
  // Initial state
  isConnected: false,
  address: '',
  currentChain: supportedChains['1'],
  isLoading: false,
  ensName: '',
  balance: '0',
  tokenBalance: 0n,
  provider: null,
  rawBalance: 0n,
  shortAddress: '',
  isVerified: false,
  isDropdownOpen: false,
  showChainSelector: false,

  // Actions
  connectWallet: async (): Promise<resultType> => {
    if (get().isLoading) {
      return {
        success: 0,
        message: '正在连接钱包'
      }
    }
    if (!window.ethereum || !window.ethereum.isMetaMask) {
      return {
        success: 0,
        message: '请安装MetaMask钱包'
      }
    }
    set({ isLoading: true })
    try {
      // 初始化钱包信息，并绑定事件
      let provider = get().provider
      if (!provider) {
        provider = new ethers.BrowserProvider(window.ethereum)
        set({ provider })
      }
      return await get().updateWallet()
    } catch (error) {
      set({ isLoading: false })
      console.log(error)
      return {
        success: 0,
        message: error instanceof Error ? error.message : '连接MetaMask钱包失败'
      }
    }
  },

  disconnectWallet: () => {
    set({
      isConnected: false,
      provider: null,
      address: '',
      ensName: '',
      currentChain: supportedChains['1'],
      balance: '0',
      rawBalance: 0n,
      isVerified: false,
      isDropdownOpen: false,
      showChainSelector: false
    })
  },

  updateWallet: async (
    changeLoading: boolean = true,
    params?: string | string[]
  ): Promise<resultType> => {
    try {
      let provider = null
      if (params) {
        provider = new ethers.BrowserProvider(window.ethereum)
        set({ provider })
      } else {
        provider = get().provider
      }
      if (!provider) {
        return { success: 0, message: '非法调用' }
      }

      const info = await resetWallet(provider, params)
      const shortAddress = formatAddress(info.address, info.ensName)
      let tokenBalance = 0n
      if (info.currentChain.id === '11155111') {
        tokenBalance = await getTokenBalance(info.address, provider)
      }

      // 检查是否切换了账户，如果是则重置验证状态
      const currentAddress = get().address
      const isVerified =
        currentAddress === info.address ? get().isVerified : false

      if (changeLoading) {
        set({
          isLoading: false,
          shortAddress,
          tokenBalance,
          isVerified,
          ...info
        })
      } else {
        set({
          shortAddress,
          tokenBalance,
          isVerified,
          ...info
        })
      }

      return {
        success: 1
      }
    } catch (error) {
      set({ isLoading: false })
      return {
        success: 0,
        message: (error as Error).message
      }
    }
  },

  resetProvider: () => {
    if (window.ethereum) {
      const newProvider = new ethers.BrowserProvider(window.ethereum)
      set({ provider: newProvider })
    }
  },

  switchChain: async (chain: Chain): Promise<resultType> => {
    const chainId = `0x${parseInt(chain.id).toString(16)}`
    const provider = get().provider
    if (!provider) return { success: 0, message: '非法调用' }
    set({ isLoading: true })
    let ret: resultType = { success: 0 }
    try {
      await provider.send('wallet_switchEthereumChain', [{ chainId }])
      ret = { success: 1 }
    } catch (err) {
      const e = err as { code?: number; message?: string }
      if (e.code === 4902) {
        try {
          await provider.send('wallet_addEthereumChain', [
            {
              chainId,
              chainName: chain.name,
              rpcUrls: [chain.rpcUrl],
              nativeCurrency: {
                name: chain.symbol,
                symbol: chain.symbol,
                decimals: 18
              }
            }
          ])
          // 添加网络成功后更新钱包信息
          ret = { success: 1 }
        } catch (error) {
          console.error('添加网络失败:', error)
          ret = { success: 0, message: '添加网络失败' }
        }
      } else {
        console.error('切换网络失败:', err)
        ret = { success: 0, message: '切换网络失败' }
      }
    }

    set({ isLoading: false })
    return ret
  },

  setDropdownOpen: (open: boolean) => {
    set({ isDropdownOpen: open })
    if (!open) {
      set({ showChainSelector: false })
    }
  },

  setChainSelectorOpen: (open: boolean) => {
    set({ showChainSelector: open })
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading })
  },

  setVerified: (verified: boolean) => {
    set({ isVerified: verified })
  }
}))
