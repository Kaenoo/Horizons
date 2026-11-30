import { create } from 'zustand'
import { uid } from '../lib/format'

const VISIBLE_MS = 2800
const EXIT_MS = 200
const MAX_TOASTS = 3
const timers = new Map()

export const useToasts = create((set, get) => ({
  toasts: [],

  show: ({ message, tone = 'success', action = null, duration = VISIBLE_MS } = {}) => {
    if (!message) return null
    const id = uid()
    set((s) => {
      const toasts = [
        ...s.toasts,
        { id, message, tone, action, leaving: false },
      ].slice(-MAX_TOASTS)
      const kept = new Set(toasts.map((t) => t.id))
      for (const timerId of timers.keys()) {
        if (!kept.has(timerId)) {
          clearTimeout(timers.get(timerId))
          timers.delete(timerId)
        }
      }
      return { toasts }
    })
    if (duration > 0) {
      timers.set(id, setTimeout(() => get().dismiss(id), duration))
    }
    return id
  },

  dismiss: (id) => {
    const current = get().toasts.find((t) => t.id === id)
    if (!current || current.leaving) return
    clearTimeout(timers.get(id))
    set((s) => ({
      toasts: s.toasts.map((t) => (t.id === id ? { ...t, leaving: true } : t)),
    }))
    timers.set(
      id,
      setTimeout(() => {
        timers.delete(id)
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
      }, EXIT_MS),
    )
  },
}))

function show(tone, message, options = {}) {
  return useToasts.getState().show({ message, tone, ...options })
}

/** Raccourcis utilisés par les écrans pour garder un retour d'action cohérent. */
export const toast = {
  success: (message, options) => show('success', message, options),
  info: (message, options) => show('info', message, options),
  error: (message, options) => show('error', message, options),
}
