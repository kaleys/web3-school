/** @format */

require('dotenv').config()

const express = require('express')
const cors = require('cors')
const { ApolloServer } = require('@apollo/server')
const { expressMiddleware } = require('@apollo/server/express4')
const sequelize = require('./config/database')
const redisClient = require('./config/redis')
const typeDefs = require('./schemas/typeDefs')
const resolvers = require('./resolvers/index')

// 导入模型以确保表被创建
// require('./models/User')
require('./models/Course')
require('./models/CourseBuyer')

async function startServer() {
  const app = express()
  const port = process.env.PORT || 4000

  // 允许跨域
  app.use(
    cors({
      origin: [
        'http://localhost:3000',
        'http://localhost:5173',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:5173'
      ],
      // origin: '*',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'apollo-require-preflight'
      ]
    })
  )

  const server = new ApolloServer({
    typeDefs,
    resolvers: resolvers
  })

  await server.start()

  // 添加请求日志和错误处理
  app.use('/graphql', (req, res, next) => {
    console.log('Received GraphQL request:', {
      method: req.method,
      contentType: req.get('Content-Type'),
      body: req.body
    })
    next()
  })

  app.use(
    '/graphql',
    express.json({ limit: '10mb' }),
    expressMiddleware(server, {
      context: async ({ req }) => ({ req })
    })
  )

  try {
    await sequelize.authenticate()
    console.log('数据库连接成功')

    await sequelize.sync({ force: false })
    console.log('Database synchronized successfully.')

    // 初始化Redis连接
    try {
      await redisClient.connect()
      console.log('Redis连接初始化完成')
    } catch (redisError) {
      console.warn('⚠️ Redis连接失败，随机数功能将不可用:', redisError.message)
    }
  } catch (error) {
    console.error('连接数据库失败', error)
  }

  app.listen(port, () => {
    console.log(`🚀 Server ready at http://localhost:${port}/graphql`)
  })
}

startServer().catch((error) => {
  console.error('Error starting server:', error)
})
