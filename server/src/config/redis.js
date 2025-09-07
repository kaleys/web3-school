/** @format */

const { createClient } = require('redis')

class RedisClient {
  constructor() {
    this.client = null
    this.isConnected = false
  }

  async connect() {
    try {
      this.client = createClient({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD || '',
        database: process.env.REDIS_DB || 0
      })

      this.client.on('error', (err) => {
        console.error('❌ Redis连接错误:', err)
        this.isConnected = false
      })

      this.client.on('connect', () => {
        console.log('🔗 正在连接Redis...')
      })

      this.client.on('ready', () => {
        console.log('✅ Redis连接成功')
        this.isConnected = true
      })

      this.client.on('end', () => {
        console.log('🔌 Redis连接断开')
        this.isConnected = false
      })

      await this.client.connect()
      return this.client
    } catch (error) {
      console.error('❌ Redis连接失败:', error)
      throw error
    }
  }

  async disconnect() {
    if (this.client) {
      await this.client.quit()
      this.client = null
      this.isConnected = false
    }
  }

  getClient() {
    if (!this.isConnected || !this.client) {
      throw new Error('Redis未连接')
    }
    return this.client
  }

  // 生成随机数并存储到Redis
  async generateNonce(address, expireInSeconds = 300) {
    try {
      const nonce =
        Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15) +
        Date.now().toString(36)

      const key = `nonce:${address.toLowerCase()}`
      const client = this.getClient()

      // 设置随机数，过期时间为5分钟
      await client.setEx(key, expireInSeconds, nonce)

      console.log(`📝 为地址 ${address} 生成随机数: ${nonce}`)
      return nonce
    } catch (error) {
      console.error('生成随机数失败:', error)
      throw error
    }
  }

  // 验证并删除随机数
  async validateAndDeleteNonce(address, nonce) {
    try {
      const key = `nonce:${address.toLowerCase()}`
      const client = this.getClient()

      const storedNonce = await client.get(key)

      if (!storedNonce) {
        console.log(`❌ 地址 ${address} 的随机数不存在或已过期`)
        return false
      }

      if (storedNonce !== nonce) {
        console.log(`❌ 地址 ${address} 的随机数不匹配`)
        return false
      }

      // 验证成功，删除随机数防止重复使用
      await client.del(key)
      console.log(`✅ 地址 ${address} 的随机数验证成功并已删除`)

      return true
    } catch (error) {
      console.error('验证随机数失败:', error)
      throw error
    }
  }

  // 检查随机数是否存在
  async nonceExists(address) {
    try {
      const key = `nonce:${address.toLowerCase()}`
      const client = this.getClient()

      const exists = await client.exists(key)
      return exists === 1
    } catch (error) {
      console.error('检查随机数失败:', error)
      return false
    }
  }
}

// 创建单例实例
const redisClient = new RedisClient()

module.exports = redisClient
