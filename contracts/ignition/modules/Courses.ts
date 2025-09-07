/** @format */

import { buildModule } from '@nomicfoundation/hardhat-ignition/modules'
import TokenModule from './MyToken.js'
export default buildModule('CoursesModule', (m) => {
  const { myToken } = m.useModule(TokenModule)
  const courses = m.contract('Courses', [myToken])
  return { courses }
})
