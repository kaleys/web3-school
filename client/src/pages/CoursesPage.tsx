/** @format */

import React, { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import { ethers } from 'ethers'
import courseContract from '../config/Courses'
import { getUuId } from '../utils/index'
import { useWalletStore } from '../stores/walletStore'
import { useToastStore } from '../stores/toastStore'
import { GET_COURSES, CREATE_COURSE } from '../graphql/course'
import type {
  Course,
  CreateCourseInput,
  CreateCourseResponse
} from '../graphql/course'

export const CoursesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'list' | 'create'>('list')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: ''
  })
  const [isLoading, setIsLoading] = useState(false)

  const { isConnected, provider, address } = useWalletStore()
  const { success, error, info } = useToastStore()

  // GraphQL hooks
  const {
    data,
    loading,
    error: queryError,
    refetch
  } = useQuery<{ courses: Course[] }>(GET_COURSES)
  const [createCourseMutation] = useMutation<
    { createCourse: CreateCourseResponse },
    { input: CreateCourseInput }
  >(CREATE_COURSE, {
    refetchQueries: [{ query: GET_COURSES }]
  })

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const validateForm = (): string | null => {
    if (!formData.title.trim()) return '请输入课程标题'
    if (!formData.price.trim()) return '请输入课程价格'

    try {
      const price = parseFloat(formData.price)
      if (price <= 0) return '价格必须大于0'
    } catch {
      return '请输入有效的价格'
    }

    return null
  }

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isConnected || !provider) {
      error('请先连接钱包')
      return
    }

    const validationError = validateForm()
    if (validationError) {
      error(validationError)
      return
    }

    setIsLoading(true)
  }

  const handleContractCall = async (courseId: string, price: string) => {
    try {
      if (!provider || !signer) throw new Error('钱包未连接')

      const coursesABI = [
        'function createCourse(uint256 courseId, uint256 coursePrice) external'
      ]

      const coursesContract = new ethers.Contract(
        COURSES_CONTRACT_ADDRESS,
        coursesABI,
        signer
      )

      info('正在调用智能合约...')
      const tx = await coursesContract.createCourse(parseInt(courseId), price)

      info('交易已提交，等待确认...')
      const receipt = await tx.wait()

      if (receipt.status === 1) {
        success('课程已成功创建到区块链！')
      } else {
        throw new Error('交易失败')
      }
    } catch (err) {
      console.error('合约调用失败:', err)
      error(`合约调用失败: ${(err as Error).message}`)
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const renderCourseList = () => {
    if (loading) {
      return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="animate-pulse bg-white rounded-xl shadow-lg p-6"
            >
              <div className="h-4 bg-gray-200 rounded mb-4"></div>
              <div className="h-3 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded mb-4 w-3/4"></div>
              <div className="flex justify-between items-center">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-6 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          ))}
        </div>
      )
    }

    if (queryError) {
      return (
        <div className="text-center py-8">
          <div className="text-red-500 mb-4">
            <p className="text-lg font-medium">加载课程失败</p>
            <p className="text-sm text-gray-600 mt-1">{queryError.message}</p>
          </div>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            重新加载
          </button>
        </div>
      )
    }

    const courses = data?.courses || []

    if (courses.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <h3 className="text-xl font-medium text-gray-600 mb-2">暂无课程</h3>
            <p className="text-gray-500">
              还没有人创建课程，快来成为第一个创作者吧！
            </p>
          </div>
        </div>
      )
    }

    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <div
            key={course.id}
            className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
          >
            <div className="p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors">
                {course.title}
              </h3>

              {course.description && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {course.description}
                </p>
              )}

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">Y</span>
                  </div>
                  <span className="text-2xl font-bold text-gray-900">
                    {course.price}
                  </span>
                  <span className="text-sm text-gray-500">YTH</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>创作者: {formatAddress(course.creator)}</span>
              </div>

              <div className="text-xs text-gray-400 mb-4">
                创建于 {formatDate(course.createdAt)}
              </div>

              <button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 transform group-hover:scale-[1.02]">
                购买课程
              </button>
            </div>

            {course.transactionHash && (
              <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">交易哈希:</span>
                  <span className="text-blue-500 font-mono">
                    {formatAddress(course.transactionHash)}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }

  const renderCreateForm = () => {
    if (!isConnected) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">请先连接钱包以创建课程</p>
        </div>
      )
    }

    return (
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">创建新课程</h2>

        <form onSubmit={handleCreateCourse} className="space-y-6">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              课程标题 *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="输入课程标题"
              required
              disabled={isLoading}
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              课程描述
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
              placeholder="输入课程描述（可选）"
              disabled={isLoading}
            />
          </div>

          <div>
            <label
              htmlFor="price"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              课程价格 (YTH) *
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              min="1"
              step="1"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="输入课程价格"
              required
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500 mt-1">
              价格将以 YTH 代币计价，最小单位为 1
            </p>
          </div>

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>创建中...</span>
                </div>
              ) : (
                '创建课程'
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('list')}
              disabled={isLoading}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              取消
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Web3 学院课程
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            创建和发现基于区块链的优质课程，使用 YTH 代币进行交易
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-xl p-2 shadow-lg">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === 'list'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-blue-500'
              }`}
            >
              📚 浏览课程
            </button>
            {isConnected && (
              <button
                onClick={() => setActiveTab('create')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ml-2 ${
                  activeTab === 'create'
                    ? 'bg-green-500 text-white shadow-md'
                    : 'text-gray-600 hover:text-green-500'
                }`}
              >
                ✏️ 创建课程
              </button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="transition-all duration-300">
          {activeTab === 'list' && renderCourseList()}
          {activeTab === 'create' && renderCreateForm()}
        </div>

        {/* Connect Wallet Prompt */}
        {!isConnected && (
          <div className="mt-12 bg-gradient-to-r from-blue-100 to-purple-100 rounded-2xl p-8 text-center">
            <div className="max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                连接钱包开始您的 Web3 学习之旅
              </h3>
              <p className="text-gray-700 mb-6">
                连接您的钱包，立即开始创建课程或购买感兴趣的内容。
                所有交易都通过智能合约安全执行。
              </p>
              <div className="flex justify-center items-center space-x-6">
                <div className="flex items-center space-x-2 text-green-600">
                  <span>✅</span>
                  <span>去中心化</span>
                </div>
                <div className="flex items-center space-x-2 text-blue-600">
                  <span>🔒</span>
                  <span>安全透明</span>
                </div>
                <div className="flex items-center space-x-2 text-purple-600">
                  <span>⚡</span>
                  <span>即时收益</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
