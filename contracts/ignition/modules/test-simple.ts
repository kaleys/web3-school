import { buildModule } from '@nomicfoundation/hardhat-ignition/modules'

export default buildModule('TestModule', (m) => {
  const token = m.contract('MyToken')
  return { token }
})