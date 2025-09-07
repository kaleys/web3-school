/** @format */

import { create } from 'zustand'

export interface ToastItem {
  id: string
  type: 'success' | 'error' | 'warning' | 'info' | 'loading'
  title?: string
  message?: string
  customHTML?: string
  duration?: number
  showClose?: boolean
  isFixed?: boolean // 固定显示，不自动消失
}

interface ToastState {
  toasts: ToastItem[]

  // Actions
  addToast: (toast: Omit<ToastItem, 'id'>) => string
  removeToast: (id: string) => void
  clearAllToasts: () => void

  // Shortcut methods
  success: (
    message: string,
    title?: string,
    options?: Partial<ToastItem>
  ) => void
  error: (message: string, title?: string, options?: Partial<ToastItem>) => void
  warning: (
    message: string,
    title?: string,
    options?: Partial<ToastItem>
  ) => void
  info: (message: string, title?: string, options?: Partial<ToastItem>) => void
  loading: (
    message: string,
    title?: string,
    options?: Partial<ToastItem>
  ) => string // 返回ID用于后续移除
  custom: (html: string, options?: Partial<ToastItem>) => void
}

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],

  addToast: (toast) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9)
    const newToast: ToastItem = {
      id,
      duration: toast.type === 'loading' || toast.isFixed ? 0 : 4000, // loading和固定toast不自动消失
      showClose: toast.type === 'loading' ? false : true, // loading类型默认不显示关闭按钮
      ...toast
    }

    set((state) => ({
      toasts: [...state.toasts, newToast]
    }))

    // Auto remove toast after duration
    if (newToast.duration && newToast.duration > 0 && !newToast.isFixed) {
      setTimeout(() => {
        get().removeToast(id)
      }, newToast.duration)
    }

    return id
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id)
    }))
  },

  clearAllToasts: () => {
    set({ toasts: [] })
  },

  // Shortcut methods
  success: (message, title, options = {}) => {
    get().addToast({ type: 'success', message, title, ...options })
  },

  error: (message, title, options = {}) => {
    get().addToast({
      type: 'error',
      message,
      title,
      duration: 6000,
      ...options
    })
  },

  warning: (message, title, options = {}) => {
    get().addToast({ type: 'warning', message, title, ...options })
  },

  info: (message, title, options = {}) => {
    get().addToast({ type: 'info', message, title, ...options })
  },

  loading: (message, title, options = {}) => {
    return get().addToast({ type: 'loading', message, title, ...options })
  },

  custom: (html, options = {}) => {
    get().addToast({ type: 'info', customHTML: html, ...options })
  }
}))
