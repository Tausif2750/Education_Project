import { X } from 'lucide-react'
import { cn } from '../../utils/cn'
import Button from './Button'

function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
}) {
  if (!open) return null

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby={description ? 'modal-description' : undefined}
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close modal"
      />
      <section
        className={cn(
          'relative max-h-[calc(100vh-2rem)] w-full overflow-y-auto rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-modal)] animate-[fade-in_180ms_ease-out]',
          sizes[size],
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 md:px-6">
          <div>
            <h2 id="modal-title" className="text-lg font-bold">
              {title}
            </h2>
            {description && (
              <p id="modal-description" className="mt-1 text-sm text-slate-500">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="size-9 shrink-0 px-0"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </header>
        <div className="px-5 py-5 md:px-6">{children}</div>
        {footer && (
          <footer className="flex justify-end gap-3 border-t border-slate-200 px-5 py-4 md:px-6">
            {footer}
          </footer>
        )}
      </section>
    </div>
  )
}

export default Modal
