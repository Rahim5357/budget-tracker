import { createContext, useContext } from 'react'

export type ToastTone = 'success' | 'error'

export interface ToastInput {
  tone: ToastTone
  /** Bold first words, such as "Category added." */
  title: string
  /** Optional detail after the title. */
  message?: string
}

export interface Toaster {
  showToast: (toast: ToastInput) => void
}

export const ToastContext = createContext<Toaster | null>(null)

/** Shows short messages in the corner of the screen. Needs a ToastProvider above it. */
export function useToast(): Toaster {
  const toaster = useContext(ToastContext)
  if (!toaster) throw new Error('useToast must be used inside a ToastProvider.')
  return toaster
}
