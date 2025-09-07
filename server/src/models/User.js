/** @format */

const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: '用户昵称，备用字段'
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    address: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      comment: '用户钱包地址'
    },
    signer: {
      type: DataTypes.TEXT,
      comment: '用户授权签名'
    },
    status: {
      type: DataTypes.TINYINT,
      comment: '用户状态',
      defaultValue: 1
    }
  },
  {
    tableName: 't_users',
    timestamps: true
  }
)

module.exports = User
