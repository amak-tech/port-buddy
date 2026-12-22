import { t } from '../i18n'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { XMarkIcon } from '@heroicons/react/24/outline'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const element = dialog.current
    if (!isOpen || !element) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    element.showModal()
    return () => {
      element.close()
      document.body.style.overflow = previous
    }
  }, [isOpen])

  if (!isOpen) return null
  return createPortal(
    <dialog ref={dialog} aria-labelledby={titleId}
      onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose() }}
      className="workspace-dialog m-auto w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl p-0 text-ink shadow-panel backdrop:bg-ink/35 backdrop:backdrop-blur-sm">
      <div className="sticky top-0 bg-white z-10 grid grid-cols-[1fr_auto] items-center gap-2 p-4 border-b border-line">
        <h3 id={titleId} className="text-lg font-semibold">{title}</h3>
        <button type="button" aria-label={t("Close")} onClick={onClose}
          className="grid place-items-center text-muted hover:text-ink rounded-lg p-2 hover:bg-canvas">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </dialog>,
    document.body
  )
}

interface ConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  isDangerous?: boolean
}

export function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = t("Confirm"),
  cancelText = t("Cancel"),
  isDangerous = false
}: ConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="text-body mb-6">
        {message}
      </p>
      <div className="flex items-center justify-end gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-body hover:text-ink hover:bg-canvas rounded-lg transition-colors"
        >
          {cancelText}
        </button>
        <button
          onClick={() => {
            onConfirm()
            onClose()
          }}
          className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
            isDangerous 
              ? 'bg-red-600 hover:bg-red-700' 
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  )
}

interface AlertModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  message: string
}

export function AlertModal({ isOpen, onClose, title, message }: AlertModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="text-body mb-6">
        {message}
      </p>
      <div className="flex items-center justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-ink bg-canvas hover:bg-slate-100 rounded-lg transition-colors"
        >{t("OK")}</button>
      </div>
    </Modal>
  )
}
