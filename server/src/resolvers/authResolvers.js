/** @format */

const redisClient = require('../config/redis')
const { ethers } = require('ethers')

const authResolvers = {
  Query: {
    // 生成随机数
    generateNonce: async (_, { address }) => {
      try {
        // 验证地址格式
        if (!ethers.isAddress(address)) {
          return {
            success: false,
            message: '无效的钱包地址格式'
          }
        }

        // 检查Redis连接
        if (!redisClient.isConnected) {
          return {
            success: false,
            message: 'Redis服务暂不可用，请稍后重试'
          }
        }

        // 生成随机数
        const nonce = await redisClient.generateNonce(address)
        
        return {
          success: true,
          nonce,
          message: '随机数生成成功'
        }
      } catch (error) {
        console.error('生成随机数失败:', error)
        return {
          success: false,
          message: `生成随机数失败: ${error.message}`
        }
      }
    }
  },

  Mutation: {
    // 验证签名
    verifySignature: async (_, { input }) => {
      const { address, message, signature, nonce } = input
      
      try {
        // 1. 验证地址格式
        if (!ethers.isAddress(address)) {
          return {
            success: false,
            message: '无效的钱包地址格式'
          }
        }

        // 2. 验证nonce是否有效
        if (!redisClient.isConnected) {
          return {
            success: false,
            message: 'Redis服务暂不可用'
          }
        }

        const isNonceValid = await redisClient.validateAndDeleteNonce(address, nonce)
        if (!isNonceValid) {
          return {
            success: false,
            message: '无效或过期的随机数'
          }
        }

        // 3. 验证签名
        const recoveredAddress = ethers.verifyMessage(message, signature)
        if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
          return {
            success: false,
            message: '签名验证失败，请确认钱包地址正确'
          }
        }

        // 4. 验证成功
        return {
          success: true,
          message: '身份验证成功'
        }
      } catch (error) {
        console.error('签名验证失败:', error)
        return {
          success: false,
          message: `签名验证失败: ${error.message}`
        }
      }
    }
  },

  // 验证随机数的辅助函数（可以在其他地方调用）
  validateNonce: async (address, nonce) => {
    try {
      if (!redisClient.isConnected) {
        throw new Error('Redis服务不可用')
      }

      const isValid = await redisClient.validateAndDeleteNonce(address, nonce)
      return isValid
    } catch (error) {
      console.error('验证随机数失败:', error)
      return false
    }
  }
}

module.exports = authResolvers