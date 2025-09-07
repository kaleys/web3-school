/** @format */

import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client'

const httpLink = createHttpLink({
  uri: import.meta.env.VITE_GRAPHQL_ENDPOINT || 'http://localhost:4000/graphql',
  credentials: 'include' // Include cookies for authentication
})

export const apolloClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache({
    // typePolicies: {
    //   Query: {
    //     fields: {
    //       users: {
    //         merge(existing = [], incoming) {
    //           return incoming
    //         }
    //       },
    //       courses: {
    //         merge(existing = [], incoming) {
    //           return incoming
    //         }
    //       },
    //       coursesByCreator: {
    //         merge(existing = [], incoming) {
    //           return incoming
    //         },
    //         keyArgs: ['creator'] // 按创作者分别缓存
    //       }
    //     }
    //   }
    // }
  }),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
      fetchPolicy: 'cache-and-network'
    },
    query: {
      errorPolicy: 'all'
    },
    mutate: {
      errorPolicy: 'all'
    }
  }
})
