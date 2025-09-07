/** @format */

import React, { useState, useEffect } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import { useNavigate } from 'react-router-dom'
import { ethers } from 'ethers'
import { GET_COURSES, PURCHASE_COURSE } from '../graphql/course'
import type {
  Course,
  PurchaseCourseInput
} from '../graphql/course'
import courseContract from '../config/Courses'
import tokenContract from '../config/MyToken'
import { useWalletStore } from '../stores/walletStore'
import { useToastStore } from '../stores/toastStore'
import { useLoadingStore } from '../stores/loadingStore'

export const Marketplace: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [purchasedCourses, setPurchasedCourses] = useState<Set<string>>(
    new Set()
  )
  const [allowance, setAllowance] = useState<bigint>(0n)

  const { isConnected, provider, address, tokenBalance, updateWallet } =
    useWalletStore()
  const { success, error, info } = useToastStore()
  const { setLoading, isLoading } = useLoadingStore()
  const navigate = useNavigate()

  // 获取课程数据
  const { data, loading } = useQuery(GET_COURSES, {
    fetchPolicy: 'cache-and-network'
  })

  // 购买课程变更
  const [purchaseCourseMutation] = useMutation(PURCHASE_COURSE)

  const courses: Course[] = data?.courses || []

  // 过滤课程
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (course.description &&
        course.description.toLowerCase().includes(searchTerm.toLowerCase()))
    return matchesSearch
  })

  // 检查已购买的课程
  const checkPurchasedCourses = async () => {
    if (!isConnected || !provider || !address || courses.length === 0) return

    try {
      const courseContractInstance = new ethers.Contract(
        courseContract.address,
        courseContract.abi,
        provider
      )

      const purchased = new Set<string>()
      for (const course of courses) {
        const hasBought = await courseContractInstance.hasBought(
          course.id,
          address
        )
        if (hasBought) {
          purchased.add(course.id)
        }
      }
      setPurchasedCourses(purchased)
    } catch (error) {
      console.error('检查购买状态失败:', error)
    }
  }

  // 检查授权额度
  const checkApprovedAllowance = async () => {
    if (!isConnected || !provider || !address || courses.length === 0) return

    try {
      const tokenContractInstance = new ethers.Contract(
        tokenContract.address,
        tokenContract.abi,
        provider
      )
      const allowance = await tokenContractInstance.allowance(
        address,
        courseContract.address
      )
      setAllowance(allowance)
    } catch (error) {
      console.error('检查授权状态失败:', error)
    }
  }

  // 授权代币
  const handleApprove = async (course: Course) => {
    if (!isConnected || !provider || !address) {
      error('请先连接钱包')
      return
    }

    const coursePrice = BigInt(course.price)
    const currentBalance = BigInt(tokenBalance)

    if (currentBalance < coursePrice) {
      error('代币余额不足，请先兑换代币')
      return
    }

    setLoading(true, '正在授权代币使用...')

    try {
      const signer = await provider.getSigner()
      const tokenContractInstance = new ethers.Contract(
        tokenContract.address,
        tokenContract.abi,
        signer
      )

      const approveTx = await tokenContractInstance.approve(
        courseContract.address,
        coursePrice
      )

      setLoading(true, '等待区块链确认...')
      await approveTx.wait()

      // 更新授权状态
      checkApprovedAllowance()
      success('代币授权成功！')
      console.log('授权成功:', course.id)
    } catch (e) {
      const err = e as { reason?: string }
      console.error('授权失败:', err)
      if (err.reason) {
        error(`授权失败: ${err.reason}`)
      } else {
        error('授权失败，请重试')
      }
    } finally {
      setLoading(false)
    }
  }

  // 购买课程
  const handlePurchase = async (course: Course) => {
    if (!isConnected || !provider || !address) {
      error('请先连接钱包')
      return
    }

    if (purchasedCourses.has(course.id)) {
      info('您已购买过这门课程')
      return
    }

    const a = allowance
    const coursePrice = BigInt(course.price)
    console.log(a, coursePrice)
    if (allowance < coursePrice) {
      error('请先授权代币')
      return
    }

    setLoading(true, '正在购买课程...')

    try {
      const signer = await provider.getSigner()
      const courseContractInstance = new ethers.Contract(
        courseContract.address,
        courseContract.abi,
        signer
      )

      const buyTx = await courseContractInstance.buyCourse(course.id)

      setLoading(true, '等待区块链确认...')
      const receipt = await buyTx.wait()

      // 记录购买到数据库
      try {
        setLoading(true, '保存购买记录...')

        // 计算费用 - 手续费是平台的5%
        const fee = (coursePrice * 5n) / 100n
        const price = coursePrice - fee

        const input: PurchaseCourseInput = {
          courseId: course.id,
          buyer: address,
          txHash: receipt.hash,
          price: price.toString(),
          fee: fee.toString()
        }

        await purchaseCourseMutation({
          variables: {
            input
          }
        })

        console.log('购买记录已保存到数据库')
      } catch (dbError) {
        console.error('保存购买记录失败:', dbError)
        // 不阻止购买成功的流程，只是记录错误
      }

      // 更新本地状态
      setPurchasedCourses((prev) => new Set([...prev, course.id]))

      // 更新钱包信息
      await updateWallet()

      success('课程购买成功！')
      console.log('购买成功:', receipt)
    } catch (e) {
      const err = e as { reason?: string }
      console.error('购买失败:', err)
      if (err.reason) {
        error(`购买失败: ${err.reason}`)
      } else {
        error('购买失败，请重试')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (courses.length > 0) {
      checkPurchasedCourses()
      checkApprovedAllowance()
    }
  }, [isConnected, address])

  // 格式化地址显示
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  // 格式化日期
  const formatDate = (dateString: string) => {
    const time = Number(dateString)
    return new Date(time).toLocaleDateString('zh-CN')
  }

  if (loading && courses.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">正在加载课程...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题和钱包信息 */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0">
              课程市场
            </h1>
          </div>

          {/* 搜索框 */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索课程名称或描述..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* 钱包未连接提示 */}
        {!isConnected && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-yellow-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  请连接钱包以查看课程详情和购买功能
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 课程网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const isPurchased = purchasedCourses.has(course.id)
            const canAfford = BigInt(tokenBalance) >= BigInt(course.price)
            const isOwner =
              address && course.creator.toLowerCase() === address.toLowerCase()

            return (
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
                    <div className="flex items-center space-x-2">
                      {isOwner && (
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 text-xs font-medium rounded-full">
                          我的课程
                        </span>
                      )}
                      {isPurchased && !isOwner && (
                        <span className="bg-green-100 text-green-800 px-2 py-1 text-xs font-medium rounded-full">
                          已购买
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatDate(course.createdAt)}
                    </span>
                  </div>

                  {/* 课程标题和描述 */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {course.title}
                  </h3>
                  {course.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {course.description}
                    </p>
                  )}

                  {/* 价格和创作者 */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-2xl font-bold text-gray-900">
                        {course.price}
                      </span>
                      <span className="text-sm text-gray-500 ml-1">YTH</span>
                    </div>
                  </div>

                  <div className="mb-4 pt-3 border-t border-gray-200">
                    <span className="text-xs text-gray-500">
                      创作者: {formatAddress(course.creator)}
                    </span>
                  </div>

                  {/* 操作按钮 */}
                  {isConnected ? (
                    isOwner ? (
                      <button
                        onClick={() => {
                          // TODO: 实现查看课程详情功能
                          info('课程详情功能即将上线')
                        }}
                        className="w-full py-2 px-4 rounded-lg font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                      >
                        查看详情
                      </button>
                    ) : isPurchased ? (
                      <button
                        disabled
                        className="w-full py-2 px-4 rounded-lg font-medium bg-green-100 text-green-800 cursor-not-allowed"
                      >
                        已购买
                      </button>
                    ) : !canAfford ? (
                      <button
                        onClick={() => navigate('/token-exchange')}
                        className="w-full py-2 px-4 rounded-lg font-medium bg-orange-100 hover:bg-orange-200 text-orange-800 transition-colors"
                      >
                        余额不足，去兑换
                      </button>
                    ) : (
                      <div className="space-y-2">
                        {/* 授权按钮 */}
                        <button
                          onClick={() => handleApprove(course)}
                          disabled={isLoading}
                          className={`w-full py-2 px-4 rounded-lg font-medium transition-colors bg-yellow-500 hover:bg-yellow-600 text-white`}
                        >
                          approve
                        </button>

                        {/* 购买按钮 */}
                        <button
                          onClick={() => handlePurchase(course)}
                          disabled={isLoading}
                          className="w-full py-2 px-4 rounded-lg font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50"
                        >
                          购买课程
                        </button>
                      </div>
                    )
                  ) : (
                    <button
                      disabled
                      className="w-full py-2 px-4 rounded-lg font-medium bg-gray-100 text-gray-400 cursor-not-allowed"
                    >
                      请先连接钱包
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* 无课程提示 */}
        {filteredCourses.length === 0 && !loading && (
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
            <p className="text-gray-500 text-lg mb-2">暂无匹配的课程</p>
            <p className="text-gray-400 text-sm">尝试调整搜索条件或稍后再试</p>
          </div>
        )}
      </div>
    </div>
  )
}
