/** @format */

const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Course = sequelize.define(
  'CourseBuyer',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    courseId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      comment: '课程ID'
    },
    buyer: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '卖方地址'
    },
    price: {
      type: DataTypes.BIGINT,
      allowNull: false,
      comment: '给买课的人的钱'
    },
    fee: {
      type: DataTypes.BIGINT,
      allowNull: false,
      comment: '给平台的手续费'
    },
    txHash: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '购买的交易ID'
    }
  },
  {
    tableName: 't_course_buyer',
    timestamps: true
  }
)

module.exports = Course
