/** @format */

import { useEffect } from 'react'
import { useToastStore } from '../stores/toastStore'
import type { ToastItem } from '../stores/toastStore'

const Toast: React.FC = () => {
  const { toasts, removeToast } = useToastStore()

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        useToastStore.getState().clearAllToasts()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  const getIcon = (type: ToastItem['type']) => {
    switch (type) {
      case 'success':
        return '✅'
      case 'error':
        return '❌'
      case 'warning':
        return '⚠️'
      case 'loading':
        return (
          <div className="w-5 h-5 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin"></div>
        )
      case 'info':
      default:
        return 'ℹ️'
    }
  }

  const getColorClasses = (type: ToastItem['type']) => {
    switch (type) {
      case 'success':
        return 'bg-green-500 text-white shadow-lg shadow-green-500/25'
      case 'error':
        return 'bg-red-500 text-white shadow-lg shadow-red-500/25'
      case 'warning':
        return 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/25'
      case 'loading':
        return 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
      case 'info':
      default:
        return 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
    }
  }

  if (toasts.length === 0) {
    return null
  }

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 space-y-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`min-w-80 max-w-96 rounded-xl px-4 py-3 backdrop-blur-sm transition-all duration-300 animate-in slide-in-from-right ${getColorClasses(
            toast.type
          )}`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0 text-xl">
                {getIcon(toast.type)}
              </div>

              <div className="flex-1">
                {toast.title && (
                  <div className="font-medium mb-1">{toast.title}</div>
                )}

                {toast.customHTML ? (
                  <div
                    className="text-sm"
                    dangerouslySetInnerHTML={{ __html: toast.customHTML }}
                  />
                ) : (
                  toast.message && <div className="text-sm">{toast.message}</div>
                )}
              </div>
            </div>

            {toast.showClose && (
              <button
                onClick={() => removeToast(toast.id)}
                className="flex-shrink-0 p-1 ml-3 rounded-md hover:bg-white/20 transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default Toast
