/** @format */

const Course = require('../models/Course')
const CourseBuyer = require('../models/CourseBuyer')
const { ethers } = require('ethers')

const courseResolvers = {
  Query: {
    courses: async () => {
      try {
        const courses = await Course.findAll({
          order: [['createdAt', 'DESC']]
        })
        return courses
      } catch (error) {
        throw new Error(`获取课程列表失败: ${error.message}`)
      }
    },

    course: async (_, { id }) => {
      try {
        const course = await Course.findByPk(id)
        if (!course) {
          throw new Error('课程不存在')
        }
        return course
      } catch (error) {
        throw new Error(`获取课程详情失败: ${error.message}`)
      }
    },

    coursesByCreator: async (_, { creator }) => {
      try {
        const courses = await Course.findAll({
          where: { creator: creator.toLowerCase() },
          order: [['createdAt', 'DESC']]
        })
        return courses
      } catch (error) {
        throw new Error(`获取创作者课程列表失败: ${error.message}`)
      }
    },

    coursesByBuyer: async (_, { buyer }) => {
      try {
        // 先查询用户购买的课程ID
        const courseBuyers = await CourseBuyer.findAll({
          where: { buyer: buyer.toLowerCase() },
          order: [['createdAt', 'DESC']]
        })

        // 获取课程ID列表
        const courseIds = courseBuyers.map((cb) => cb.courseId)

        // 查询对应的课程信息，直接返回课程列表
        const courses = await Course.findAll({
          where: { id: courseIds }
        })

        return courses
      } catch (error) {
        throw new Error(`获取购买课程列表失败: ${error.message}`)
      }
    }
  },

  Mutation: {
    createCourse: async (_, { input }, context) => {
      try {
        console.log('📝 创建课程请求，执行业务逻辑...')

        // 1. 验证输入
        if (!ethers.isAddress(input.creator)) {
          return {
            success: false,
            message: '无效的创作者地址'
          }
        }

        // 2. 验证价格格式
        try {
          const price = ethers.parseUnits(input.price, 0) // YTH token 没有小数位
          if (price <= 0) {
            return {
              success: false,
              message: '价格必须大于0'
            }
          }
        } catch (error) {
          return {
            success: false,
            message: '无效的价格格式'
          }
        }

        // 3. 创建数据库记录
        const course = await Course.create({
          id: input.id,
          title: input.title,
          description: input.description,
          price: input.price,
          creator: input.creator.toLowerCase(),
          transactionHash: input.transactionHash,
          status: input.status
        })

        console.log('✅ 课程创建成功:', course.id)
        return {
          success: true,
          course: course
        }
      } catch (error) {
        console.error('❌ 创建课程失败:', error)
        return {
          success: false,
          message: `创建课程失败: ${error.message}`
        }
      }
    },

    updateCourseStatus: async (_, { id, status, transactionHash }) => {
      try {
        const course = await Course.findByPk(id)
        if (!course) {
          throw new Error('课程不存在')
        }

        const updateData = { status }
        if (transactionHash) {
          updateData.transactionHash = transactionHash
        }

        await course.update(updateData)
        return course
      } catch (error) {
        throw new Error(`更新课程状态失败: ${error.message}`)
      }
    },

    purchaseCourse: async (_, { input }, context) => {
      try {
        console.log('🛒 购买课程请求，执行业务逻辑...')

        // 1. 验证输入
        if (!ethers.isAddress(input.buyer)) {
          return {
            success: false,
            message: '无效的购买者地址'
          }
        }

        // 2. 检查课程是否存在
        const course = await Course.findByPk(input.courseId)
        if (!course) {
          return {
            success: false,
            message: '课程不存在'
          }
        }

        // 3. 检查是否已经购买过
        const existingPurchase = await CourseBuyer.findOne({
          where: {
            courseId: input.courseId,
            buyer: input.buyer.toLowerCase()
          }
        })

        if (existingPurchase) {
          return {
            success: false,
            message: '您已经购买过这门课程'
          }
        }

        // 4. 验证价格和费用格式
        try {
          const price = ethers.parseUnits(input.price, 0)
          const fee = ethers.parseUnits(input.fee, 0)

          if (price <= 0) {
            return {
              success: false,
              message: '价格必须大于0'
            }
          }
        } catch (error) {
          return {
            success: false,
            message: '无效的价格或费用格式'
          }
        }

        // 5. 创建购买记录
        const courseBuyer = await CourseBuyer.create({
          courseId: input.courseId,
          buyer: input.buyer.toLowerCase(),
          price: input.price,
          txHash: input.txHash,
          fee: input.fee
        })

        console.log('✅ 课程购买记录创建成功:', courseBuyer.id)
        return {
          success: true,
          courseBuyer: courseBuyer,
          message: '课程购买成功'
        }
      } catch (error) {
        console.error('❌ 创建购买记录失败:', error)
        return {
          success: false,
          message: `购买失败: ${error.message}`
        }
      }
    }
  }
}

module.exports = courseResolvers
