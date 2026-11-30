import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import SubtaskModal from './SubtaskModal'
import ToastHub from '../ui/ToastHub'
import { useToasts } from '../../store/toastStore'

afterEach(() => {
  cleanup()
  useToasts.setState({ toasts: [] })
})

describe('SubtaskModal', () => {
  it('ajoute une sous-tâche et reste ouverte pour enchaîner', () => {
    const onAdd = vi.fn()
    render(
      <>
        <SubtaskModal open onClose={vi.fn()} onAdd={onAdd} />
        <ToastHub />
      </>,
    )

    const input = screen.getByPlaceholderText('Ex. Réserver le créneau')
    fireEvent.change(input, { target: { value: ' Réserver le créneau ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

    expect(onAdd).toHaveBeenCalledWith('Réserver le créneau')
    expect(input.value).toBe('')
    expect(screen.getByText(/Ajoutée/)).toBeTruthy()
  })

  it('ferme la modale avec Échap', () => {
    const onClose = vi.fn()
    render(<SubtaskModal open onClose={onClose} onAdd={vi.fn()} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
