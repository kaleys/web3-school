/** @format */

import { buildModule } from '@nomicfoundation/hardhat-ignition/modules'
import TokenModule from './MyToken.js'
import TokenSwapModule from './TokenSwap.js'
import CourseModule from './Courses.js'

export default buildModule('RootModule', (m) => {
  const { myToken } = m.useModule(TokenModule)
  const { swap } = m.useModule(TokenSwapModule)
  const { courses } = m.useModule(CourseModule)
  return { myToken, swap, courses }
})
