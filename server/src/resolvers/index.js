/** @format */

// const userResolvers = require('./userResolvers');
const courseResolvers = require('./courseResolvers')
const authResolvers = require('./authResolvers')

// 合并所有 resolvers
const resolvers = {
  Query: {
    // ...userResolvers.Query,
    ...courseResolvers.Query,
    ...authResolvers.Query
  },
  Mutation: {
    // ...userResolvers.Mutation,
    ...courseResolvers.Mutation,
    ...authResolvers.Mutation
  }
}

module.exports = resolvers
