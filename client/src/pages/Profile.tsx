/** @format */

import React, { useState } from 'react'
import { useQuery } from '@apollo/client'
import { useNavigate } from 'react-router-dom'
import { GET_COURSES_BY_CREATOR, GET_COURSES_BY_BUYER } from '../graphql/course'
import type { Course } from '../graphql/course'
import { useWalletStore } from '../stores/walletStore'
import { WalletVerification } from '../components/WalletVerification'
import { AaveStaking } from '../components/AaveStaking'

export const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'created' | 'purchased' | 'staking'
  >('created')
  const navigate = useNavigate()
  const { isConnected, address, isVerified, setVerified } = useWalletStore()

  // 身份验证成功回调
  const handleVerificationSuccess = () => {
    setVerified(true)
  }

  // 取消验证回调
  const handleVerificationCancel = () => {
    navigate('/marketplace') // 取消验证则跳转到市场页面
  }

  // 获取我创建的课程
  const { data: createdData, loading: createdLoading } = useQuery(
    GET_COURSES_BY_CREATOR,
    {
      variables: { creator: address },
      skip: !isConnected || !address || !isVerified,
      fetchPolicy: 'cache-and-network'
    }
  )

  // 获取我购买的课程
  const { data: purchasedData, loading: purchasedLoading } = useQuery(
    GET_COURSES_BY_BUYER,
    {
      variables: { buyer: address },
      skip: !isConnected || !address || !isVerified,
      fetchPolicy: 'cache-and-network'
    }
  )

  const createdCourses: Course[] = createdData?.coursesByCreator || []
  const purchasedCourses: Course[] = purchasedData?.coursesByBuyer || []

  // 格式化地址显示
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  // 格式化日期
  const formatDate = (dateString: string) => {
    const time = Number(dateString)
    return new Date(time).toLocaleDateString('zh-CN')
  }

  // 如果未连接钱包
  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 mb-4">
            <svg
              className="mx-auto h-24 w-24"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v2a2 2 0 002 2z"
              />
            </svg>
          </div>
          <p className="text-gray-500 text-lg mb-2">请先连接钱包</p>
          <p className="text-gray-400 text-sm">连接钱包后可查看您的课程</p>
        </div>
      </div>
    )
  }

  // 如果已连接钱包但未通过身份验证，直接显示验证弹窗
  if (!isVerified) {
    return (
      <div className="min-h-screen bg-gray-50">
        <WalletVerification
          onVerified={handleVerificationSuccess}
          onCancel={handleVerificationCancel}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题和用户信息 */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <div className="text-white text-2xl font-bold">
                  {address ? address.slice(2, 4).toUpperCase() : '??'}
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">个人中心</h1>
                <p className="text-gray-600">{formatAddress(address || '')}</p>
              </div>
            </div>
          </div>

          {/* 标签切换 */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('created')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'created'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              我创建的课程 ({createdCourses.length})
            </button>
            <button
              onClick={() => setActiveTab('purchased')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'purchased'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              我购买的课程 ({purchasedCourses.length})
            </button>
            <button
              onClick={() => setActiveTab('staking')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'staking'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Aave 质押
            </button>
          </div>
        </div>

        {/* 课程内容 */}
        {activeTab === 'created' && (
          <div>
            {createdLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
              </div>
            ) : createdCourses.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg
                    className="mx-auto h-24 w-24"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                </div>
                <p className="text-gray-500 text-lg mb-2">
                  您还没有创建任何课程
                </p>
                <button
                  onClick={() => navigate('/create-course')}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  创建第一门课程
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {createdCourses.map((course) => (
                  <div
                    key={course.id}
                    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    {/* 课程图片 */}
                    <div className="h-48 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <div className="text-white text-center">
                        <div className="text-4xl mb-2">📚</div>
                        <div className="text-sm font-medium">Web3 Course</div>
                      </div>
                    </div>

                    <div className="p-6">
                      {/* 状态标签 */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 text-xs font-medium rounded-full">
                          我的课程
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(course.createdAt)}
                        </span>
                      </div>

                      {/* 课程信息 */}
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                        {course.title}
                      </h3>
                      {course.description && (
                        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                          {course.description}
                        </p>
                      )}

                      {/* 价格 */}
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <span className="text-2xl font-bold text-gray-900">
                            {course.price}
                          </span>
                          <span className="text-sm text-gray-500 ml-1">
                            YTH
                          </span>
                        </div>
                      </div>

                      {/* 操作按钮 */}
                      <button
                        onClick={() => {
                          console.log('查看课程详情:', course.id)
                        }}
                        className="w-full py-2 px-4 rounded-lg font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                      >
                        查看详情
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'purchased' && (
          <div>
            {purchasedLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
              </div>
            ) : purchasedCourses.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg
                    className="mx-auto h-24 w-24"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                    />
                  </svg>
                </div>
                <p className="text-gray-500 text-lg mb-2">
                  您还没有购买任何课程
                </p>
                <button
                  onClick={() => navigate('/marketplace')}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  去课程市场看看
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {purchasedCourses.map((course) => (
                  <div
                    key={course.id}
                    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    {/* 课程图片 */}
                    <div className="h-48 bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center">
                      <div className="text-white text-center">
                        <div className="text-4xl mb-2">🎓</div>
                        <div className="text-sm font-medium">已购买课程</div>
                      </div>
                    </div>

                    <div className="p-6">
                      {/* 状态标签 */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="bg-green-100 text-green-800 px-2 py-1 text-xs font-medium rounded-full">
                          已购买
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(course.createdAt)}
                        </span>
                      </div>

                      {/* 课程信息 */}
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                        {course.title}
                      </h3>
                      {course.description && (
                        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                          {course.description}
                        </p>
                      )}

                      {/* 课程价格 */}
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <span className="text-2xl font-bold text-gray-900">
                            {course.price}
                          </span>
                          <span className="text-sm text-gray-500 ml-1">
                            YTH
                          </span>
                        </div>
                      </div>

                      {/* 操作按钮 */}
                      <button
                        onClick={() => {
                          console.log('学习课程:', course.id)
                        }}
                        className="w-full py-2 px-4 rounded-lg font-medium bg-green-600 hover:bg-green-700 text-white transition-colors"
                      >
                        学习课程
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Aave 质押内容 */}
        {activeTab === 'staking' && (
          <div>
            <AaveStaking />
          </div>
        )}
      </div>
    </div>
  )
}
