/** @format */

import { buildModule } from '@nomicfoundation/hardhat-ignition/modules'
import tokenModule from './MyToken.js'

export default buildModule('TokenSwapModule', (m) => {
  // 依赖合约
  const { myToken } = m.useModule(tokenModule)
  const swap = m.contract('TokenSwap', [myToken, 4000n])
  return { swap }
})
