import { useLang } from '../context/LangContext'

function FoodGroup({ title, items }) {
  if (!items?.length) return null
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-sage-500 dark:text-sage-400 mb-2">{title}</div>
      <div className="flex flex-wrap gap-2">
        {items.map((x, i) => <span key={i} className="chip">{x}</span>)}
      </div>
    </div>
  )
}

export default function PhaseCard({ phase }) {
  const { t, f, lang } = useLang()
  if (!phase) return null
  const ar = lang === 'ar'
  const fd = phase.foods || {}
  const pick = (base) => fd[base + (ar ? 'Ar' : 'En')]

  return (
    <div className="card p-6 space-y-5">
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <h2 className="font-display text-2xl text-sage-800 dark:text-sage-100">{f(phase, 'name')}</h2>
        <span className="chip">
          {t('day')} {phase.dayStart}{phase.dayEnd ? `–${phase.dayEnd}` : '+'}
        </span>
      </div>

      <div>
        <div className="label">{t('goal')}</div>
        <div className="flex flex-wrap gap-2">
          {(f(phase, 'goal') || []).map((g, i) => (
            <span key={i} className="chip bg-clay-100 dark:bg-clay-600/20 border-clay-200 text-clay-600">{g}</span>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <FoodGroup title={t('drinks')} items={pick('drink')} />
        <FoodGroup title={t('protein')} items={pick('protein')} />
        <FoodGroup title={t('vegetables')} items={pick('veg')} />
        <FoodGroup title={t('fruits')} items={pick('fruit')} />
        <FoodGroup title={t('carbs')} items={pick('carb')} />
        {pick('avoid')?.length ? (
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-rose-400 mb-2">{t('avoid')}</div>
            <div className="flex flex-wrap gap-2">
              {pick('avoid').map((x, i) => (
                <span key={i} className="rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-sm px-3 py-1 border border-rose-100">{x}</span>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div>
        <div className="label">{t('sampleDay')}</div>
        <ul className="divide-y divide-sage-100 rounded-xl border border-sage-100 dark:border-sage-800 overflow-hidden">
          {(phase.sampleDay || []).map((m, i) => (
            <li key={i} className="flex items-center justify-between px-4 py-2.5 bg-white/60">
              <span className="text-sage-500 dark:text-sage-400 text-sm">{f(m, 'meal')}</span>
              <span className="font-medium text-sage-800 dark:text-sage-100">{f(m, 'item')}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl bg-sage-50 dark:bg-sage-800/40 border border-sage-100 dark:border-sage-800 p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-sage-500 dark:text-sage-400 mb-1">{t('exercise')}</div>
        <p className="text-sage-700 dark:text-sage-200 text-sm leading-relaxed">{f(phase, 'exercise')}</p>
      </div>
    </div>
  )
}
