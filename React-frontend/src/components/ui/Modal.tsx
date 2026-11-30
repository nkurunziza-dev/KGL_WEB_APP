import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

type SlideFrom = 'bottom' | 'top' | 'left' | 'right'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  slideFrom?: SlideFrom
}

const PANEL_ANIMATIONS: Record<SlideFrom, string> = {
  bottom: 'animate-modal-in-bottom',
  top: 'animate-modal-in-top',
  left: 'animate-modal-in-left',
  right: 'animate-modal-in-right',
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  slideFrom = 'bottom',
}: ModalProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="animate-overlay-in absolute inset-0 bg-slate-950/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl ${PANEL_ANIMATIONS[slideFrom]}`}
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="px-5 py-5">{children}</div>
        {footer && (
          <footer className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-4">
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}
