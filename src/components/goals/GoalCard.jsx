import { useState } from 'react'
import { goalProgress, useGoals } from '../../store/goalsStore'
import { toast } from '../../store/toastStore'
import { STATUSES, STATUS_MAP } from '../../lib/constants'
import {
  daysUntil,
  formatDate,
  formatRelativeDays,
  formatReminderAt,
} from '../../lib/format'
import { nextOccurrenceLabel } from '../../lib/recurrence'
import Button from '../ui/Button'
import Checkbox from '../ui/Checkbox'
import ConfirmSheet from '../ui/ConfirmSheet'
import Icon from '../ui/Icon'
import ProgressBar from '../ui/ProgressBar'
import SubtaskModal from './SubtaskModal'

const CAT = {
  short: {
    dot: 'bg-court',
    bar: 'bg-court',
  },
  medium: {
    dot: 'bg-moyen',
    bar: 'bg-moyen',
  },
  long: {
    dot: 'bg-long',
    bar: 'bg-long',
  },
}

const STATUS_STYLE = {
  todo: 'bg-elevated text-subtle',
  in_progress: 'bg-moyen-soft text-moyen',
  done: 'bg-ok-soft text-ok',
}

function CycleStatus({ goal }) {
  const setStatus = useGoals((s) => s.setStatus)
  const next =
    STATUSES[(STATUSES.findIndex((s) => s.id === goal.status) + 1) % STATUSES.length]

  return (
    <button
      onClick={() => {
        setStatus(goal.id, next.id)
        toast.info(`Statut : ${next.label}`)
      }}
      title={`Passer à « ${next.label} »`}
      aria-label={`Statut : ${STATUS_MAP[goal.status].label}. Passer à ${next.label}.`}
      className={`inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-3 text-[11.5px] font-medium transition-all hover:brightness-95 active:scale-95 ${STATUS_STYLE[goal.status]}`}
    >
      {STATUS_MAP[goal.status].label}
      <Icon name="chevron" className="size-3 -rotate-90" strokeWidth={2.4} />
    </button>
  )
}

export default function GoalCard({ goal, onEdit, index = 0 }) {
  const [expanded, setExpanded] = useState(false)
  const [subtaskOpen, setSubtaskOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const toggleSubtask = useGoals((s) => s.toggleSubtask)
  const addSubtask = useGoals((s) => s.addSubtask)
  const deleteGoal = useGoals((s) => s.deleteGoal)
  const restoreGoal = useGoals((s) => s.restoreGoal)

  const progress = goalProgress(goal)
  const pct = Math.round(progress * 100)
  const subtaskCount = goal.subtasks?.length ?? 0
  const doneCount = goal.subtasks?.filter((s) => s.done).length ?? 0
  const due = goal.dueDate ? daysUntil(goal.dueDate) : null
  const overdue = goal.status !== 'done' && due != null && due < 0
  const today = goal.status !== 'done' && due === 0
  const cat = CAT[goal.category] ?? CAT.short

  const toggle = (st) => {
    toggleSubtask(goal.id, st.id)
    if (!st.done && goal.status !== 'done' && doneCount + 1 === subtaskCount) {
      toast.success('Objectif terminé — bravo !')
    }
  }

  const add = (title) => {
    addSubtask(goal.id, title)
    setExpanded(true)
    toast.success('Sous-tâche ajoutée')
  }

  const confirmDelete = () => {
    const at = useGoals.getState().goals.findIndex((g) => g.id === goal.id)
    deleteGoal(goal.id)
    setConfirming(false)
    toast.info('Objectif supprimé', {
      duration: 5000,
      action: { label: 'Annuler', onClick: () => restoreGoal(goal, at) },
    })
  }

  return (
    <article
      style={{ '--stagger': `${Math.min(index, 8) * 45}ms` }}
      className={`anim-stagger overflow-hidden rounded-2xl border border-line bg-surface transition-shadow duration-200 ${
        expanded ? 'shadow-md' : 'shadow-sm'
      }`}
    >
      <div className="flex flex-col gap-2.5 p-4">
        <div className="flex items-start gap-3">
          <span className={`mt-2 size-2 shrink-0 rounded-full ${cat.dot}`} />
          <div className="min-w-0 flex-1">
            <h3
              className={`text-[15.5px] leading-snug font-semibold ${
                goal.status === 'done' ? 'text-faint line-through' : ''
              }`}
            >
              {goal.title}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-subtle">
              <span className="inline-flex items-center gap-1">
                <Icon name="calendar" className="size-3.5" />
                {formatDate(goal.createdAt, { day: 'numeric', month: 'short' })}
              </span>

              {goal.dueDate && (
                <span
                  className={`inline-flex items-center gap-1 ${
                    overdue
                      ? 'font-medium text-danger'
                      : today
                        ? 'font-medium text-warn'
                        : ''
                  }`}
                >
                  <Icon name="flag" className="size-3.5" />
                  {formatRelativeDays(goal.dueDate)}
                </span>
              )}

              {goal.reminder && goal.reminder.nextAt && (
                <span className="inline-flex items-center gap-1">
                  <Icon name="bell" className="size-3.5" />
                  {formatReminderAt(goal.reminder.nextAt)}
                  {nextOccurrenceLabel(goal.reminder.recurrence) && (
                    <Icon name="repeat" className="size-3 text-faint" />
                  )}
                </span>
              )}

              {subtaskCount > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Icon name="check" className="size-3.5" />
                  {doneCount}/{subtaskCount}
                </span>
              )}
            </div>
          </div>
          <CycleStatus goal={goal} />
        </div>

        <div className="flex items-center gap-2 pl-5">
          <ProgressBar
            value={progress}
            className="flex-1"
            barClassName={progress >= 1 ? 'bg-ok' : cat.bar}
            height="h-1"
            label={`Progression de « ${goal.title} »`}
          />
          <span className="text-[11.5px] font-semibold tabular-nums text-subtle">
            {pct}%
          </span>
        </div>

        <div className="flex items-center gap-0.5 pl-4">
          {onEdit && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(goal)}
              aria-label="Modifier l’objectif"
            >
              <Icon name="pencil" className="size-4" />
            </Button>
          )}
          {subtaskCount > 0 && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? 'Replier les sous-tâches' : 'Déplier les sous-tâches'}
              aria-expanded={expanded}
            >
              <Icon
                name="chevron"
                className={`size-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
              />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setSubtaskOpen(true)}
            aria-label="Ajouter une sous-tâche"
          >
            <Icon name="plus" className="size-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setConfirming(true)}
            aria-label="Supprimer l’objectif"
            className="ml-auto text-faint hover:bg-danger-soft hover:text-danger"
          >
            <Icon name="trash" className="size-4" />
          </Button>
        </div>
      </div>

      {expanded && subtaskCount > 0 && (
        <div className="anim-fade-in border-t border-line bg-canvas/60 px-4 py-3">
          <div className="flex flex-col gap-2.5">
            {goal.subtasks.map((st) => (
              <Checkbox
                key={st.id}
                checked={st.done}
                onChange={() => toggle(st)}
                label={st.title}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSubtaskOpen(true)}
            className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-1 text-[12.5px] font-medium text-accent transition-colors hover:bg-accent-soft active:scale-95"
          >
            <Icon name="plus" className="size-4" strokeWidth={2.4} />
            Ajouter une sous-tâche
          </button>
        </div>
      )}

      <SubtaskModal
        open={subtaskOpen}
        onClose={() => setSubtaskOpen(false)}
        onAdd={add}
        goalTitle={goal.title}
      />

      <ConfirmSheet
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={confirmDelete}
        title="Supprimer cet objectif ?"
        message={`« ${goal.title} » et ses ${subtaskCount} sous-tâche${subtaskCount > 1 ? 's' : ''} seront supprimés. Vous pourrez annuler juste après.`}
        confirmLabel="Supprimer"
      />
    </article>
  )
}
