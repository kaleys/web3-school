/** @format */

const { gql } = require('graphql-tag')

const typeDefs = gql`
  type User {
    id: ID!
    name: String!
    email: String!
    createdAt: String!
  }

  type Course {
    id: ID!
    title: String!
    description: String
    price: String!
    creator: String!
    transactionHash: String
    status: CourseStatus!
    createdAt: String!
    updatedAt: String!
  }

  enum CourseStatus {
    PENDING
    CONFIRMED
    FAILED
  }

  input CreateCourseInput {
    id: String!
    title: String!
    description: String
    price: String!
    creator: String!
    transactionHash: String
    status: CourseStatus!
  }

  type CreateCourseResponse {
    success: Boolean!
    course: Course
    message: String
    transactionHash: String
  }

  type CourseBuyer {
    id: ID!
    courseId: String!
    buyer: String!
    price: String!
    fee: String!
    txHash: String!
    createdAt: String!
    updatedAt: String!
    course: Course
  }

  input PurchaseCourseInput {
    courseId: String!
    buyer: String!
    txHash: String!
    price: String!
    fee: String!
  }

  type PurchaseCourseResponse {
    success: Boolean!
    courseBuyer: CourseBuyer
    message: String
  }

  type NonceResponse {
    success: Boolean!
    nonce: String
    message: String
  }

  input VerifySignatureInput {
    address: String!
    message: String!
    signature: String!
    nonce: String!
  }

  type VerifySignatureResponse {
    success: Boolean!
    message: String
  }

  type Query {
    courses: [Course!]!
    course(id: ID!): Course
    coursesByCreator(creator: String!): [Course!]!
    coursesByBuyer(buyer: String!): [Course!]!
    generateNonce(address: String!): NonceResponse!
  }

  type Mutation {
    createCourse(input: CreateCourseInput!): CreateCourseResponse!
    updateCourseStatus(
      id: ID!
      status: CourseStatus!
      transactionHash: String
    ): Course
    purchaseCourse(input: PurchaseCourseInput!): PurchaseCourseResponse!
    verifySignature(input: VerifySignatureInput!): VerifySignatureResponse!
  }
`

module.exports = typeDefs
