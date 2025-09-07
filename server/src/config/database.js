/** @format */

const { Sequelize } = require('sequelize')

console.log('DB_PASSWORD', process.env.DB_PASSWORD)

const sequelize = new Sequelize({
  dialect: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'graphql_db',
  logging: console.log
})

module.exports = sequelize
