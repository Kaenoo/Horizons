import { useEffect, useRef } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Comportement commun aux panneaux et modales : une seule couche interactive
 * (Échap / Tab), focus placé à l'ouverture puis restitué à la fermeture, et
 * défilement de la page bloqué pendant l'ouverture.
 */
export function useOverlay(open, onClose, ref) {
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open || !ref.current) return undefined

    const node = ref.current
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusables = () =>
      Array.from(node.querySelectorAll(FOCUSABLE)).filter(
        (el) => el.getClientRects().length > 0,
      )

    const focusTimer = setTimeout(() => {
      const preferred = node.querySelector('[data-autofocus]')
      ;(preferred ?? focusables()[0] ?? node).focus()
    }, 40)

    const isTop = () => {
      const overlays = document.querySelectorAll('[data-overlay]')
      return overlays[overlays.length - 1] === node
    }

    const onKeyDown = (e) => {
      if (!isTop()) return
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current?.()
      } else if (e.key === 'Tab') {
        const items = focusables()
        if (items.length === 0) {
          e.preventDefault()
          return
        }
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown, true)
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) {
        previousFocus.focus()
      }
    }
  }, [open, ref])
}
