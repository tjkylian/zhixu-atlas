import { useEffect } from 'react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = '取消',
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5">
      <div
        className="absolute inset-0 animate-fade bg-ink/25"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="relative w-full max-w-[380px] animate-rise rounded-none border-2 border-ink bg-surface p-5 shadow-float"
      >
        <span className="absolute inset-x-0 top-0 h-1 bg-vermillion" aria-hidden="true" />
        <h2
          id="confirm-dialog-title"
          className="mt-1 text-[16px] font-bold leading-relaxed text-ink"
        >
          {title}
        </h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-soft">{description}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="border-2 border-ink bg-surface px-3.5 py-2 text-[12.5px] text-ink transition-colors hover:bg-yellow"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="border-2 border-ink bg-vermillion px-3.5 py-2 text-[12.5px] font-medium text-paper transition-all hover:bg-vermillion-dark active:translate-x-[2px] active:translate-y-[2px]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
