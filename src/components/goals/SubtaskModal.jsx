import { useState } from 'react'
import Button from '../ui/Button'
import Icon from '../ui/Icon'
import Modal from '../ui/Modal'

/**
 * Saisie d'une sous-tâche dans une modale dédiée : le champ reste ouvert pour
 * enchaîner les ajouts, sans empiler de lignes vides en bas de formulaire.
 */
export default function SubtaskModal({ open, onClose, onAdd, goalTitle }) {
  const [title, setTitle] = useState('')
  const [added, setAdded] = useState(false)

  const submit = () => {
    const text = title.trim()
    if (!text) return
    onAdd(text)
    setTitle('')
    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }

  const close = () => {
    setTitle('')
    setAdded(false)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={close}
      icon="plus"
      title="Nouvelle sous-tâche"
    >
      <div className="flex flex-col gap-4">
        {goalTitle && (
          <p className="-mt-1 truncate text-[12.5px] text-subtle">
            Pour « {goalTitle} »
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <label htmlFor="subtask-title" className="mb-1.5 block text-[12.5px] font-medium text-subtle">
            Que faut-il faire ?
          </label>
          <input
            id="subtask-title"
            data-autofocus
            autoComplete="off"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              setAdded(false)
            }}
            placeholder="Ex. Réserver le créneau"
            maxLength={120}
            className="w-full rounded-xl border border-line bg-canvas px-3.5 py-3 text-[15px] outline-none transition-colors placeholder:text-faint focus:border-accent"
          />
          <p className="mt-1.5 min-h-4 text-[12px] text-ok" aria-live="polite">
            {added && (
              <span className="anim-fade-in inline-flex items-center gap-1">
                <Icon name="check" className="size-3.5" strokeWidth={2.6} />
                Ajoutée — vous pouvez en saisir une autre.
              </span>
            )}
          </p>
          <div className="mt-3 flex items-center gap-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={close}>
              Terminé
            </Button>
            <Button type="submit" className="flex-1" disabled={!title.trim()}>
              Ajouter
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
