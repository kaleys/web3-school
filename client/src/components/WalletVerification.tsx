/** @format */

import React, { useState } from 'react'
import { useLazyQuery, useMutation } from '@apollo/client'
import { useWalletStore } from '../stores/walletStore'
import { GENERATE_NONCE, VERIFY_SIGNATURE } from '../graphql/course'

interface WalletVerificationProps {
  onVerified: () => void
  onCancel: () => void
}

export const WalletVerification: React.FC<WalletVerificationProps> = ({
  onVerified,
  onCancel
}) => {
  const [isVerifying, setIsVerifying] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [step, setStep] = useState<
    'init' | 'getting-nonce' | 'signing' | 'verifying'
  >('init')

  const { address, provider, shortAddress } = useWalletStore()
  const [generateNonce] = useLazyQuery(GENERATE_NONCE)
  const [verifySignature] = useMutation(VERIFY_SIGNATURE)

  const generateVerificationMessage = (nonce: string) => {
    const timestamp = Date.now()

    const message = `身份验证请求

地址: ${address}
时间: ${new Date(timestamp).toLocaleString('zh-CN')}
随机数: ${nonce}

请签名以证明您是此钱包地址的所有者。
此签名仅用于身份验证，不会产生任何费用。`

    return {
      message,
      timestamp,
      nonce,
      address: address.toLowerCase()
    }
  }

  const handleVerify = async () => {
    if (!provider || !address) {
      setErrorMessage('钱包未连接')
      return
    }

    setIsVerifying(true)
    setErrorMessage('')
    setStep('getting-nonce')

    try {
      // 1. 从后端获取随机数
      const { data: nonceData } = await generateNonce({
        variables: { address }
      })

      setStep('signing')

      if (!nonceData?.generateNonce.success || !nonceData.generateNonce.nonce) {
        setErrorMessage(nonceData?.generateNonce.message || '获取随机数失败')
        setIsVerifying(false)
        setStep('init')
        return
      }

      // 2. 生成验证消息
      const verificationData = generateVerificationMessage(
        nonceData.generateNonce.nonce
      )
      const signer = await provider.getSigner()

      // 3. 用户签名
      const signature = await signer.signMessage(verificationData.message)

      setStep('verifying')

      // 4. 后端验证签名
      const { data: verifyData } = await verifySignature({
        variables: {
          input: {
            address: verificationData.address,
            message: verificationData.message,
            signature: signature,
            nonce: verificationData.nonce
          }
        }
      })

      if (verifyData?.verifySignature.success) {
        // 后端验证成功
        setTimeout(() => {
          setIsVerifying(false)
          onVerified()
        }, 500)
      } else {
        setErrorMessage(
          verifyData?.verifySignature.message || '后端验证失败，请重试'
        )
        setIsVerifying(false)
        setStep('init')
      }
    } catch (error) {
      console.error('身份验证失败:', error)
      if (error instanceof Error) {
        if (error.message.includes('User denied')) {
          setErrorMessage('用户取消签名')
        } else if (error.message.includes('GraphQL')) {
          setErrorMessage('服务器连接失败，请检查网络')
        } else {
          setErrorMessage(`验证失败: ${error.message}`)
        }
      } else {
        setErrorMessage('身份验证失败，请重试')
      }
      setIsVerifying(false)
      setStep('init')
    }
  }

  const handleCancel = () => {
    setIsVerifying(false)
    setStep('init')
    setErrorMessage('')
    onCancel()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="text-white text-2xl">🔐</div>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">身份验证</h2>
          <p className="text-gray-600 text-sm">
            为了保护您的隐私，需要验证您是钱包地址 {shortAddress} 的所有者
          </p>
        </div>

        {step === 'init' && (
          <div className="mb-6">
            <p className="text-gray-600 mb-2">您的钱包已连接：{shortAddress}</p>
            <p className="text-gray-500 text-sm mb-6">
              为了保护您的隐私和数据安全，需要验证您是该钱包地址的所有者
            </p>

            <div className="bg-blue-50 rounded-lg p-4 mb-4">
              <div className="flex items-start space-x-3">
                <div className="text-blue-500 text-lg">ℹ️</div>
                <div className="text-left">
                  <p className="text-sm text-blue-700 mb-2">身份验证过程：</p>
                  <ul className="text-sm text-blue-600 space-y-1">
                    <li>• 系统生成随机验证码</li>
                    <li>• 您需要在钱包中签名确认</li>
                    <li>• 签名验证成功后即可访问个人中心</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'getting-nonce' && (
          <div className="mb-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-600">正在获取验证随机数...</p>
          </div>
        )}

        {step === 'signing' && (
          <div className="mb-6 text-center">
            <div className="animate-pulse">
              <div className="text-4xl mb-2">✍️</div>
              <p className="text-gray-600">请在钱包中确认签名...</p>
            </div>
          </div>
        )}

        {step === 'verifying' && (
          <div className="mb-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-600">正在验证签名...</p>
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <div className="text-red-500">❌</div>
              <p className="text-sm text-red-600">{errorMessage}</p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {step === 'init' ? (
            <>
              <button
                onClick={handleVerify}
                disabled={isVerifying}
                className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                开始身份验证
              </button>
              <button
                onClick={handleCancel}
                disabled={isVerifying}
                className="w-full py-2 px-6 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                暂不验证
              </button>
            </>
          ) : (
            <div className="flex space-x-3">
              <button
                onClick={handleCancel}
                disabled={isVerifying}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleVerify}
                disabled={isVerifying}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {step === 'getting-nonce'
                  ? '获取随机数...'
                  : step === 'signing'
                  ? '签名中...'
                  : step === 'verifying'
                  ? '验证中...'
                  : '重新验证'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
