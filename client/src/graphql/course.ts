/** @format */

import { gql } from '@apollo/client'

// 课程类型定义
export interface Course {
  id: string
  title: string
  description?: string
  price: string
  creator: string
  transactionHash?: string
  status: string
  createdAt: string
  updatedAt: string
}

export interface CreateCourseInput {
  id: string
  title: string
  description?: string
  transactionHash: string
  price: string
  status: string
  creator: string
}


export interface CreateCourseResponse {
  success: boolean
  course?: Course
  message?: string
  transactionHash?: string
}

export interface CourseBuyer {
  id: string
  courseId: string
  buyer: string
  price: string
  fee: string
  createdAt: string
  updatedAt: string
}

export interface PurchaseCourseInput {
  courseId: string
  buyer: string
  txHash: string
  price: string
  fee: string
}

export interface PurchaseCourseResponse {
  success: boolean
  courseBuyer?: CourseBuyer
  message?: string
}

export interface NonceResponse {
  success: boolean
  nonce?: string
  message?: string
}

export interface VerifySignatureInput {
  address: string
  message: string
  signature: string
  nonce: string
}

export interface VerifySignatureResponse {
  success: boolean
  message?: string
}

// GraphQL 查询
export const GET_COURSES = gql`
  query GetCourses {
    courses {
      id
      title
      description
      price
      creator
      transactionHash
      createdAt
      updatedAt
    }
  }
`

export const GET_COURSE = gql`
  query GetCourse($id: ID!) {
    course(id: $id) {
      id
      title
      description
      price
      creator
      transactionHash
      createdAt
      updatedAt
    }
  }
`

export const GET_COURSES_BY_CREATOR = gql`
  query GetCoursesByCreator($creator: String!) {
    coursesByCreator(creator: $creator) {
      id
      title
      description
      price
      creator
      transactionHash
      createdAt
      updatedAt
    }
  }
`

// GraphQL 变更
export const CREATE_COURSE = gql`
  mutation CreateCourse($input: CreateCourseInput!) {
    createCourse(input: $input) {
      success
      course {
        id
        title
        description
        price
        creator
        transactionHash
        status
        createdAt
        updatedAt
      }
      message
    }
  }
`

export const PURCHASE_COURSE = gql`
  mutation PurchaseCourse($input: PurchaseCourseInput!) {
    purchaseCourse(input: $input) {
      success
      courseBuyer {
        id
        courseId
        buyer
        price
        txHash
        fee
        createdAt
        updatedAt
      }
      message
    }
  }
`

export const GET_COURSES_BY_BUYER = gql`
  query GetCoursesByBuyer($buyer: String!) {
    coursesByBuyer(buyer: $buyer) {
      id
      title
      description
      price
      creator
      transactionHash
      status
      createdAt
      updatedAt
    }
  }
`

export const GENERATE_NONCE = gql`
  query GenerateNonce($address: String!) {
    generateNonce(address: $address) {
      success
      nonce
      message
    }
  }
`

export const VERIFY_SIGNATURE = gql`
  mutation VerifySignature($input: VerifySignatureInput!) {
    verifySignature(input: $input) {
      success
      message
    }
  }
`
