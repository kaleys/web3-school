/** @format */

import React from 'react'
import { useLoadingStore } from '../stores/loadingStore'

const GlobalLoading: React.FC = () => {
  const { isLoading, loadingMessage } = useLoadingStore()

  if (!isLoading) return null

  return (
    <div className="fixed inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 flex flex-col items-center space-y-4 max-w-sm mx-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <p className="text-gray-700 text-center font-medium">
          {loadingMessage || '处理中...'}
        </p>
      </div>
    </div>
  )
}

export default GlobalLoading