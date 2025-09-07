/** @format */

import { create } from 'zustand'

interface LoadingStore {
  isLoading: boolean
  loadingMessage: string
  setLoading: (loading: boolean, message?: string) => void
}

export const useLoadingStore = create<LoadingStore>((set) => ({
  isLoading: false,
  loadingMessage: '',
  setLoading: (loading: boolean, message: string = '') =>
    set({ isLoading: loading, loadingMessage: message })
}))