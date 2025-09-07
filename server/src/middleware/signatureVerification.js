/** @format */

const { ethers } = require('ethers')

// 存储已使用的nonce，防重放攻击（实际项目中应该用Redis）
const usedNonces = new Set()

// 清理过期的nonce（5分钟前的）
const cleanupOldNonces = () => {
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
  for (const nonceData of usedNonces) {
    if (typeof nonceData === 'string') {
      // 如果是旧格式的timestamp，直接删除
      usedNonces.delete(nonceData)
    } else if (nonceData.timestamp < fiveMinutesAgo) {
      usedNonces.delete(nonceData)
    }
  }
}

// 每分钟清理一次过期nonce
setInterval(cleanupOldNonces, 60 * 1000)

const verifySignature = (businessData, securityParams) => {
  const { timestamp, nonce, signature, address } = securityParams
  const creator = address || businessData.creator || businessData.buyer

  try {
    // 1. 检查时间戳是否在有效范围内（5分钟内）
    const now = Date.now()
    const requestTime = timestamp
    const timeDifference = Math.abs(now - requestTime)
    const fiveMinutes = 5 * 60 * 1000

    if (timeDifference > fiveMinutes) {
      return {
        valid: false,
        error: '请求已过期，请重新提交'
      }
    }

    // 2. 检查nonce是否已被使用（防重放攻击）
    const nonceKey = `${nonce}_${creator.toLowerCase()}`
    if (usedNonces.has(nonceKey)) {
      return {
        valid: false,
        error: '重复的请求，请勿重复提交'
      }
    }

    // 3. 构建要签名的消息（业务数据 + 安全参数）
    const message = JSON.stringify({
      ...businessData,
      timestamp,
      nonce
    })

    // 4. 验证签名
    const messageHash = ethers.hashMessage(message)
    const recoveredAddress = ethers.recoverAddress(messageHash, signature)

    if (recoveredAddress.toLowerCase() !== creator.toLowerCase()) {
      return {
        valid: false,
        error: '签名验证失败，请确认钱包地址正确'
      }
    }

    // 5. 记录已使用的nonce（绑定用户地址）
    usedNonces.add(nonceKey)

    return {
      valid: true,
      recoveredAddress
    }
  } catch (error) {
    console.error('签名验证错误:', error)
    return {
      valid: false,
      error: '签名格式无效'
    }
  }
}

module.exports = {
  verifySignature
}
