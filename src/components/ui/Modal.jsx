import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useOverlay } from '../../lib/useOverlay'
import Icon from './Icon'

/** Modale compacte, centrée, empilée au-dessus des feuilles (sous-tâches, confirmations). */
export default function Modal({ open = false, onClose, title, icon, children }) {
  const rootRef = useRef(null)
  const titleId = useId()
  useOverlay(open, onClose, rootRef)

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={rootRef}
      data-overlay
      tabIndex={-1}
      className="anim-fade-in fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px] outline-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="anim-modal-in w-full max-w-sm rounded-[1.5rem] border border-line bg-surface p-5 shadow-2xl"
      >
        <div className="mb-4 flex items-start gap-3">
          {icon && (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Icon name={icon} className="size-5" />
            </span>
          )}
          <h2 id={titleId} className="flex-1 pt-1 text-[17px] font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl text-faint transition-colors hover:bg-elevated hover:text-ink md:size-9"
          >
            <Icon name="x" className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
