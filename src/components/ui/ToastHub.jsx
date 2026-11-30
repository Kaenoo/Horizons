import { useToasts } from '../../store/toastStore'
import Icon from './Icon'

const TONE = {
  success: { icon: 'check', className: 'bg-ok-soft text-ok' },
  info: { icon: 'info', className: 'bg-accent-soft text-accent' },
  error: { icon: 'alert', className: 'bg-danger-soft text-danger' },
}

export default function ToastHub() {
  const toasts = useToasts((s) => s.toasts)
  const dismiss = useToasts((s) => s.dismiss)

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[80] flex flex-col items-center gap-2 px-4 md:bottom-6"
      role="region"
      aria-label="Retours d’action"
    >
      {toasts.map((item) => {
        const tone = TONE[item.tone] ?? TONE.info
        return (
          <div
            key={item.id}
            role={item.tone === 'error' ? 'alert' : 'status'}
            aria-live={item.tone === 'error' ? 'assertive' : 'polite'}
            className={`pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-line bg-surface/95 px-3 py-2.5 shadow-[0_12px_32px_-12px_rgba(24,18,45,0.45)] backdrop-blur-md ${
              item.leaving ? 'anim-toast-out' : 'anim-toast-in'
            }`}
          >
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${tone.className}`}
            >
              <Icon name={tone.icon} className="size-4" strokeWidth={2.4} />
            </span>
            <span className="min-w-0 flex-1 text-[13.5px] leading-snug font-medium">
              {item.message}
            </span>
            {item.action && (
              <button
                type="button"
                onClick={() => {
                  item.action.onClick()
                  dismiss(item.id)
                }}
                className="shrink-0 rounded-lg px-2 py-1.5 text-[12.5px] font-semibold text-accent transition-colors hover:bg-accent-soft active:scale-95"
              >
                {item.action.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Fermer la notification"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-faint transition-colors hover:bg-elevated hover:text-ink md:size-7"
            >
              <Icon name="x" className="size-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
