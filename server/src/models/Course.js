/** @format */

const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Course = sequelize.define(
  'Course',
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      allowNull: false,
      comment: '课程ID'
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    price: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    creator: {
      type: DataTypes.STRING, // 钱包地址
      allowNull: false
    },
    transactionHash: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'FAILED'),
      defaultValue: 'PENDING',
      comment: '课程状态'
    }
  },
  {
    tableName: 't_course',
    timestamps: true
  }
)

module.exports = Course
