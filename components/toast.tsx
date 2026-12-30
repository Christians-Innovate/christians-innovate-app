"use client"

import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'info'

interface Toast {
  id: number
  message: string
  type: ToastType
}

let toastCounter = 0
const toastListeners: ((toast: Toast) => void)[] = []

export function showToast(message: string, type: ToastType = 'success') {
  const toast: Toast = {
    id: toastCounter++,
    message,
    type
  }
  toastListeners.forEach(listener => listener(toast))
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timeoutIds: ReturnType<typeof setTimeout>[] = []

    const listener = (toast: Toast) => {
      setToasts(prev => [...prev, toast])
      const id = setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== toast.id))
      }, 4000)
      timeoutIds.push(id)
    }

    toastListeners.push(listener)
    return () => {
      const index = toastListeners.indexOf(listener)
      if (index > -1) toastListeners.splice(index, 1)
      timeoutIds.forEach(id => clearTimeout(id))
    }
  }, [])

  // A popover is drawn above everything, including open dialogs. Reopening it puts it on top again.
  useEffect(() => {
    const container = containerRef.current
    if (!container?.showPopover) return
    if (container.matches(':popover-open')) container.hidePopover()
    if (toasts.length > 0) container.showPopover()
  }, [toasts])

  return (
    <div
      ref={containerRef}
      popover="manual"
      role="status"
      className="pointer-events-none fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] bottom-auto z-50 m-0 w-auto flex-col gap-2 border-0 bg-transparent p-0 open:flex sm:left-auto sm:w-96"
    >
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 rounded-control py-1.5 pr-1.5 pl-4 shadow-lg ${
            toast.type === 'success' ? 'bg-success-wash text-success border border-success/40' :
            toast.type === 'error' ? 'bg-danger-wash text-danger border border-danger/40' :
            'bg-accent-wash text-accent-hover border border-rule'
          }`}
        >
          {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0 text-success" />}
          {toast.type === 'error' && <XCircle className="w-5 h-5 shrink-0 text-danger" />}
          {toast.type === 'info' && <Info className="w-5 h-5 shrink-0 text-accent" />}
          <span className="min-w-0 flex-1 font-medium break-words">{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control hover:opacity-70 focus-visible:outline-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
