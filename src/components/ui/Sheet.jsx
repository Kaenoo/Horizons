import { useId, useRef } from 'react'
import { useOverlay } from '../../lib/useOverlay'
import Icon from './Icon'

export default function Sheet({
  open = false,
  onClose,
  title,
  children,
  icon,
}) {
  const rootRef = useRef(null)
  const titleId = useId()
  useOverlay(open, onClose, rootRef)

  if (!open) return null

  return (
    <div
      ref={rootRef}
      data-overlay
      className="anim-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] md:items-center md:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="anim-sheet-up flex max-h-[88dvh] w-full max-w-md flex-col rounded-t-[1.75rem] border-t border-white/10 bg-surface shadow-2xl outline-none md:max-h-[82dvh] md:max-w-lg md:rounded-2xl md:border md:border-line"
      >
        <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-line md:hidden" />

        <div className="flex items-center gap-3 px-5 pb-1 pt-3">
          {icon && (
            <span className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Icon name={icon} className="size-5" />
            </span>
          )}
          <h2 id={titleId} className="flex-1 text-[17px] font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex size-11 items-center justify-center rounded-xl text-subtle transition-colors hover:bg-elevated hover:text-ink md:size-9"
          >
            <Icon name="x" className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-2">
          {children}
        </div>
      </div>
    </div>
  )
}
