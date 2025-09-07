/** @format */

import React, { useState } from 'react'
import { useMutation } from '@apollo/client'
import { useNavigate } from 'react-router-dom'
import { ethers } from 'ethers'
import courseContract from '../config/Courses'
import { getUuId } from '../utils/index'
import { useWalletStore } from '../stores/walletStore'
import { useToastStore } from '../stores/toastStore'
import { useLoadingStore } from '../stores/loadingStore'
import { CREATE_COURSE } from '../graphql/course'
import type { CreateCourseInput, CreateCourseResponse } from '../graphql/course'

export const CreateCourse: React.FC = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: ''
  })
  const { isConnected, provider, address } = useWalletStore()
  const { success, error } = useToastStore()
  const { setLoading, isLoading } = useLoadingStore()
  const navigate = useNavigate()

  const [createCourseMutation] = useMutation<
    { createCourse: CreateCourseResponse },
    { input: CreateCourseInput }
  >(CREATE_COURSE)

  // const contractRef = useRef<ethers.Contract | null>(null)

  // #region事件绑定
  // useEffect(() => {
  // async function setupContract() {
  //   if (!provider) {
  //     contractRef.current = null
  //     return
  //   }
  //   const signer = await provider.getSigner()
  //   contractRef.current = new ethers.Contract(
  //     courseContract.address,
  //     courseContract.abi,
  //     signer
  //   )
  //   const CourseCreatedHandler = (
  //     courseId: bigint,
  //     creator: string,
  //     price: number
  //   ) => {
  //     console.log(courseId, creator, price)
  //   }
  //   const CourseBoughtHandler = () => {}
  //   //CourseCreated(uint256 indexed courseId, address indexed creator, uint256 price);
  //   // event CourseBought(uint256 indexed courseId, address indexed buyer, uint256 creatorPrice, uint256 fee);
  //   // 只有BrowserProvider不能监听事件
  //   contractRef.current.on('CourseCreated', CourseCreatedHandler)
  //   contractRef.current.on('CourseBought', CourseBoughtHandler)
  //   return () => {
  //     if (!contractRef.current) {
  //       return
  //     }
  //     contractRef.current.removeAllListeners('CourseCreated')
  //     contractRef.current.removeAllListeners('CourseBought')
  //   }
  // }
  // setupContract()
  // }, [provider, address])
  // # endregion

  //表单提交

  const handleSubmit = async (e: React.FormEvent) => {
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

    setLoading(true, '正在创建课程...')

    try {
      const courseId = getUuId()
      const signer = await provider.getSigner()

      setLoading(true, '正在调用智能合约...')
      const contractWithSigner = new ethers.Contract(
        courseContract.address,
        courseContract.abi,
        signer
      )
      const tx = await contractWithSigner.createCourse(
        courseId,
        BigInt(formData.price)
      )

      setLoading(true, '等待区块链确认...')
      const receipt = await tx.wait()
      console.log(receipt)

      setLoading(true, '保存课程信息...')

      // 业务数据
      const input: CreateCourseInput = {
        id: courseId.toString(),
        title: formData.title.trim(),
        description: formData.description.trim() || '',
        price: Math.floor(parseFloat(formData.price)).toString(),
        transactionHash: receipt.hash,
        status: 'CONFIRMED',
        creator: address
      }

      const { data } = await createCourseMutation({
        variables: { input }
      })

      if (data?.createCourse.success) {
        setFormData({ title: '', description: '', price: '' })
        success('课程创建成功！')

        // 跳转到marketplace页面
        setTimeout(() => {
          navigate('/marketplace')
        }, 2000)
      } else {
        error(data?.createCourse.message || '创建课程失败')
      }
    } catch (err) {
      console.error('创建课程失败:', err)
      error('创建课程失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }
  const validateForm = (): string | null => {
    if (!formData.title.trim()) return '请输入课程标题'
    if (!formData.description.trim()) return '请输入课程描述'
    if (!formData.price.trim()) return '请输入课程价格'

    try {
      const price = parseFloat(formData.price)
      if (price <= 0) return '价格必须大于0'
    } catch {
      return '请输入有效的价格'
    }

    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">创建课程</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  课程标题
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请输入课程标题"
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
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="描述你的课程"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="price"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    价格 (YTH)
                  </label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    min="1"
                    step={1}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="10"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {isLoading ? '创建中...' : '创建课程'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
