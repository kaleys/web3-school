/** @format */

// Aave V3 配置 (Sepolia testnet)
export default {
  // Aave V3 Pool 合约地址 (Sepolia)
  poolAddress: import.meta.env.VITE_AAVE_POOL_CONTRACT || '0x6Ae43d3271ff6888e7Fc43Fd7321a503ff738951',
  
  // LINK token 地址 (Sepolia) - 这是你从水龙头获得的原始 LINK
  LINKAddress: import.meta.env.VITE_LINK_CONTRACT || '0xf8Fb3713D459D7C1018BD0A49D19b4C44290EBE5',
  
  // aLINK token 地址 (Sepolia)
  aLINKAddress: import.meta.env.VITE_ALINK_CONTRACT || '0x3FfAf50D4F4E96eB78f2407c090b72e86eCaed24',
  
  // Aave V3 Pool ABI (简化版，只包含需要的方法)
  poolABI: [
    {
      inputs: [
        { internalType: 'address', name: 'asset', type: 'address' },
        { internalType: 'uint256', name: 'amount', type: 'uint256' },
        { internalType: 'address', name: 'onBehalfOf', type: 'address' },
        { internalType: 'uint16', name: 'referralCode', type: 'uint16' }
      ],
      name: 'supply',
      outputs: [],
      stateMutability: 'nonpayable',
      type: 'function'
    },
    {
      inputs: [
        { internalType: 'address', name: 'asset', type: 'address' },
        { internalType: 'uint256', name: 'amount', type: 'uint256' },
        { internalType: 'address', name: 'to', type: 'address' }
      ],
      name: 'withdraw',
      outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
      stateMutability: 'nonpayable',
      type: 'function'
    },
    {
      inputs: [{ internalType: 'address', name: 'user', type: 'address' }],
      name: 'getUserAccountData',
      outputs: [
        { internalType: 'uint256', name: 'totalCollateralBase', type: 'uint256' },
        { internalType: 'uint256', name: 'totalDebtBase', type: 'uint256' },
        { internalType: 'uint256', name: 'availableBorrowsBase', type: 'uint256' },
        { internalType: 'uint256', name: 'currentLiquidationThreshold', type: 'uint256' },
        { internalType: 'uint256', name: 'ltv', type: 'uint256' },
        { internalType: 'uint256', name: 'healthFactor', type: 'uint256' }
      ],
      stateMutability: 'view',
      type: 'function'
    },
    {
      inputs: [{ internalType: 'address', name: 'asset', type: 'address' }],
      name: 'getReserveData',
      outputs: [
        {
          components: [
            { internalType: 'uint256', name: 'configuration', type: 'uint256' },
            { internalType: 'uint128', name: 'liquidityIndex', type: 'uint128' },
            { internalType: 'uint128', name: 'currentLiquidityRate', type: 'uint128' },
            { internalType: 'uint128', name: 'variableBorrowIndex', type: 'uint128' },
            { internalType: 'uint128', name: 'currentVariableBorrowRate', type: 'uint128' },
            { internalType: 'uint128', name: 'currentStableBorrowRate', type: 'uint128' },
            { internalType: 'uint40', name: 'lastUpdateTimestamp', type: 'uint40' },
            { internalType: 'uint16', name: 'id', type: 'uint16' },
            { internalType: 'address', name: 'aTokenAddress', type: 'address' },
            { internalType: 'address', name: 'stableDebtTokenAddress', type: 'address' },
            { internalType: 'address', name: 'variableDebtTokenAddress', type: 'address' },
            { internalType: 'address', name: 'interestRateStrategyAddress', type: 'address' },
            { internalType: 'uint128', name: 'accruedToTreasury', type: 'uint128' },
            { internalType: 'uint128', name: 'unbacked', type: 'uint128' },
            { internalType: 'uint128', name: 'isolationModeTotalDebt', type: 'uint128' }
          ],
          internalType: 'struct DataTypes.ReserveData',
          name: '',
          type: 'tuple'
        }
      ],
      stateMutability: 'view',
      type: 'function'
    }
  ],

  // aLINK Token ABI (ERC20 + aToken 特有方法)
  aLINKABI: [
    // ERC20 标准方法
    {
      inputs: [{ internalType: 'address', name: 'account', type: 'address' }],
      name: 'balanceOf',
      outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
      stateMutability: 'view',
      type: 'function'
    },
    {
      inputs: [],
      name: 'totalSupply',
      outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
      stateMutability: 'view',
      type: 'function'
    },
    // aToken 特有方法
    {
      inputs: [],
      name: 'UNDERLYING_ASSET_ADDRESS',
      outputs: [{ internalType: 'address', name: '', type: 'address' }],
      stateMutability: 'view',
      type: 'function'
    }
  ]
}