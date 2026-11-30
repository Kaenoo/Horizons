import { CATEGORIES } from '../lib/constants'
import {
  daysUntil,
  formatReminderAt,
  greeting,
  subtitleForDay,
  todayISO,
} from '../lib/format'
import { nextOccurrenceLabel } from '../lib/recurrence'
import { upcomingReminders, useGoals } from '../store/goalsStore'
import GoalCard from '../components/goals/GoalCard'
import QuickNote from '../components/home/QuickNote'
import Button from '../components/ui/Button'
import StatCard from '../components/ui/StatCard'
import Icon from '../components/ui/Icon'

function CategoryPreview({ goals }) {
  const setView = useGoals((s) => s.setActiveView)
  const setTab = useGoals((s) => s.setHorizonsTab)

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="mb-3 text-[13px] font-semibold tracking-wide text-subtle uppercase">
        Mes horizons
      </h2>
      <div className="flex flex-col gap-2 md:grid md:grid-cols-3 md:gap-2.5">
        {CATEGORIES.map((c) => {
          const list = goals.filter((g) => g.category === c.id)
          const done = list.filter((g) => g.status === 'done').length
          return (
            <button
              key={c.id}
              onClick={() => {
                setTab(c.id)
                setView('horizons')
              }}
              className="flex min-h-11 items-center gap-3 rounded-xl px-1.5 transition-colors hover:bg-canvas active:bg-elevated"
            >
              <span className={`size-2 rounded-full ${c.color}`} />
              <span className="flex-1 text-left text-[14px] font-medium">
                {c.label} terme
              </span>
              <span className="text-[12.5px] text-subtle">
                {done}/{list.length} fini{list.length > 1 ? 's' : ''}
              </span>
              <Icon name="chevron" className="size-4 -rotate-90 text-faint" />
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Upcoming({ goals, onOpenForm }) {
  const now = todayISO()
  const upcoming = goals
    .filter((g) => g.status !== 'done' && g.dueDate && g.dueDate <= now)
    .sort((a, b) => (a.dueDate > b.dueDate ? 1 : -1))
    .slice(0, 3)

  if (upcoming.length === 0) return null

  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-1.5 px-1 text-[13px] font-semibold tracking-wide text-subtle uppercase">
          <Icon name="flag" className="size-3.5 text-warn" />
          Échéances imminentes
        </h2>
        <div className="flex flex-col gap-3 md:grid md:grid-cols-2 md:gap-4">
          {upcoming.map((g, i) => (
            <GoalCard key={g.id} goal={g} onEdit={onOpenForm} index={i} />
          ))}
        </div>
    </section>
  )
}

function Reminders({ goals, onOpenForm }) {
  const reminders = upcomingReminders(goals, 5)

  if (reminders.length === 0) return null

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="flex items-center gap-1.5 px-1 text-[13px] font-semibold tracking-wide text-subtle uppercase">
        <Icon name="bell" className="size-3.5 text-accent" />
        Rappels
      </h2>
      <div className="flex flex-col gap-2 md:grid md:grid-cols-2 md:gap-3 lg:grid-cols-3">
        {reminders.map((g) => (
          <button
            key={g.id}
            onClick={() => onOpenForm(g)}
            className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 text-left transition-colors hover:border-accent active:bg-elevated"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Icon name="bell" className="size-4.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14.5px] font-semibold">
                {g.title}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-subtle">
                {formatReminderAt(g.reminder.nextAt)}
                {nextOccurrenceLabel(g.reminder.recurrence) && (
                  <span className="inline-flex items-center gap-1 text-faint">
                    <Icon name="repeat" className="size-3" />
                    {nextOccurrenceLabel(g.reminder.recurrence)}
                  </span>
                )}
              </span>
            </span>
            <Icon name="chevron" className="size-4 -rotate-90 shrink-0 text-faint" />
          </button>
        ))}
      </div>
    </section>
  )
}

export default function Home({ onOpenForm }) {
  const goals = useGoals((s) => s.goals)
  const setView = useGoals((s) => s.setActiveView)
  const setTab = useGoals((s) => s.setHorizonsTab)

  const active = goals.filter((g) => g.status !== 'done').length
  const done = goals.filter((g) => g.status === 'done').length
  const total = goals.length
  const rate = total ? Math.round((done / total) * 100) : 0

  const soon = goals
    .filter((g) => {
      if (g.status === 'done' || !g.dueDate) return false
      const d = daysUntil(g.dueDate)
      return d != null && d <= 7
    })
    .length

  const inProgress = goals
    .filter((g) => g.status === 'in_progress')
    .slice(0, 2)

  return (
    <div className="anim-view mx-auto flex w-full max-w-md flex-col gap-6 pb-6 md:max-w-4xl lg:max-w-5xl">
      <header className="safe-top flex items-start justify-between gap-3 px-5 md:px-8 lg:px-10">
        <div className="flex flex-col gap-1">
          <p className="text-[13px] text-subtle">{subtitleForDay()}</p>
          <h1 className="text-[24px] leading-tight font-bold tracking-tight">
            {greeting()},
            <span className="text-accent"> c’est quoi la suite ?</span>
          </h1>
        </div>
        <Button
          size="icon"
          aria-label="Nouvel objectif"
          onClick={() => onOpenForm()}
          className="mt-0.5 shadow-lg shadow-accent/20"
        >
          <Icon name="plus" className="size-5" strokeWidth={2.4} />
        </Button>
      </header>

      <section className="px-5 md:px-8 lg:px-10">
        <QuickNote onOpenOptions={(t) => onOpenForm(null, t)} />
      </section>

      <div className="grid grid-cols-3 gap-2.5 px-5 md:px-8 lg:px-10">
        <StatCard icon="target" label="En cours" value={active} accent />
        <StatCard icon="check" label="Terminés" value={done} />
        <StatCard icon="chart" label="Taux" value={`${rate}%`} />
      </div>

      <section className="px-5 md:px-8 lg:px-10">
        <Reminders goals={goals} onOpenForm={onOpenForm} />
      </section>

      {inProgress.length > 0 && (
        <section className="flex flex-col gap-3 px-5 md:px-8 lg:px-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[13px] font-semibold tracking-wide text-subtle uppercase">
              En cours
            </h2>
            <button
              type="button"
              onClick={() => {
                setTab(inProgress[0]?.category ?? 'short')
                setView('horizons')
              }}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-1.5 text-[12.5px] font-medium text-accent transition-colors hover:bg-accent-soft active:scale-95"
            >
              Tout voir
              <Icon name="chevron" className="size-3.5 -rotate-90" />
            </button>
          </div>
          <div className="flex flex-col gap-3 md:grid md:grid-cols-2 md:gap-4">
            {inProgress.map((g, i) => (
              <GoalCard key={g.id} goal={g} onEdit={onOpenForm} index={i} />
            ))}
          </div>
        </section>
      )}

      <section className="px-5 md:px-8 lg:px-10">
        <Upcoming goals={goals} onOpenForm={onOpenForm} />
      </section>

      {done === 0 && total === 0 ? (
        <section className="px-5 md:px-8 lg:px-10">
          <button
            onClick={() => onOpenForm()}
            className="anim-fade-in flex w-full min-h-16 items-center gap-4 rounded-2xl border border-dashed border-line bg-surface p-4 text-left transition-colors hover:border-accent active:scale-[.99]"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Icon name="sparkles" className="size-5" />
            </span>
            <span>
              <span className="block text-[14.5px] font-semibold">
                Commencez votre premier objectif
              </span>
              <span className="block text-[12.5px] text-subtle">
                Court, moyen ou long terme — tout se passe hors-ligne.
              </span>
            </span>
            <Icon name="chevron" className="ml-auto size-4 -rotate-90 text-faint" />
          </button>
        </section>
      ) : (
        <section className="px-5 md:px-8 lg:px-10">
          <CategoryPreview goals={goals} />
        </section>
      )}

      {soon > 0 && (
        <p className="px-5 md:px-8 lg:px-10 text-center text-[12px] text-subtle">
          <Icon name="clock" className="mr-1 inline size-3.5 align-[-2px]" />
          {soon} objectif{soon > 1 ? 's' : ''} à moins de 7 jours
        </p>
      )}
    </div>
  )
}