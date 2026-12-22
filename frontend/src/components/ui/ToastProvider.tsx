import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { AlertCircleIcon, CheckCircleIcon, XIcon } from '../icons'
import { IconButton } from './IconButton'
import { ToastContext, type ToastInput } from './toast'

interface Toast extends ToastInput {
  id: number
}

/** Errors stay up longer, since they usually need reading. */
const DURATION_MS = { success: 4000, error: 7000 } as const
/** Older toasts are dropped beyond this many. */
const MAX_TOASTS = 3

/** Holds the toasts and draws them bottom-right (bottom, full width, on small screens). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<readonly Toast[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback((input: ToastInput) => {
    nextId.current += 1
    const toast = { ...input, id: nextId.current }
    setToasts((previous) => [...previous, toast].slice(-MAX_TOASTS))
  }, [])

  const toaster = useMemo(() => ({ showToast }), [showToast])
  const successes = toasts.filter((toast) => toast.tone === 'success')
  const errors = toasts.filter((toast) => toast.tone === 'error')

  return (
    <ToastContext value={toaster}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 tablet:inset-x-auto tablet:right-6 tablet:bottom-6">
        {/* Always present, so screen readers announce what appears: errors at once, the rest politely. */}
        <div role="alert" className="flex w-full flex-col gap-2 tablet:w-auto">
          {errors.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </div>
        <div role="status" className="flex w-full flex-col gap-2 tablet:w-auto">
          {successes.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
          ))}
        </div>
      </div>
    </ToastContext>
  )
}

interface ToastItemProps {
  toast: Toast
  onDismiss: (id: number) => void
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const [isPaused, setIsPaused] = useState(false)
  const isError = toast.tone === 'error'
  const Icon = isError ? AlertCircleIcon : CheckCircleIcon

  // Closes itself after a while, but not while the pointer or keyboard focus is on it.
  useEffect(() => {
    if (isPaused) return
    const timer = window.setTimeout(() => onDismiss(toast.id), DURATION_MS[toast.tone])
    return () => window.clearTimeout(timer)
  }, [isPaused, onDismiss, toast.id, toast.tone])

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className={cn(
        'pointer-events-auto flex w-full items-start gap-3 rounded-card border bg-card px-4 py-3 text-[0.875rem] leading-5 text-ink tablet:w-[22rem]',
        'shadow-[0_16px_40px_-12px_rgb(20_24_31/0.22)] motion-safe:animate-[toast-in_160ms_ease-out]',
        isError ? 'border-danger/30' : 'border-primary/20',
      )}
    >
      <Icon
        className={cn('mt-0.5 size-[18px] shrink-0', isError ? 'text-danger' : 'text-primary')}
        strokeWidth={2}
      />
      <p className="min-w-0 flex-1 pt-px">
        <span className="font-semibold">{toast.title}</span>
        {toast.message && ` ${toast.message}`}
      </p>
      <IconButton icon={XIcon} label="Dismiss" onClick={() => onDismiss(toast.id)} className="-my-1 -mr-1.5 shrink-0" />
    </div>
  )
}
