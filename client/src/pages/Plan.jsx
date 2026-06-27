import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useLang, encouragement } from '../context/LangContext'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_PHASES } from '../data/defaultPlan'
import { postOpDay, phaseForDay, weekView } from '../lib/timeline'
import PhaseCard from '../components/PhaseCard'

export default function Plan() {
  const { t, f, lang } = useLang()
  const { user } = useAuth()
  const [patient, setPatient] = useState(undefined)
  const [phases, setPhases] = useState(DEFAULT_PHASES)
  const [offset, setOffset] = useState(0)

  useEffect(() => { api.getMyPatient().then((p) => setPatient(p || null)).catch(() => setPatient(null)) }, [])

  useEffect(() => {
    if (!patient?.surgeryKey) return
    api.getPlan(patient.surgeryKey).then((d) => { if (d?.phases) setPhases(d.phases) }).catch(() => {})
  }, [patient?.surgeryKey])

  const surgeryDate = patient?.surgeryDate ? new Date(patient.surgeryDate) : null
  const today = useMemo(() => (surgeryDate ? postOpDay(surgeryDate) : null), [patient?.surgeryDate])
  const current = today ? phaseForDay(phases, today) : null
  const week = surgeryDate ? weekView(surgeryDate, phases, offset) : []

  if (patient === undefined) return <div className="text-sage-500 dark:text-sage-400">…</div>
  if (patient === null || !patient.surgeryDate)
    return (
      <div className="card p-8 text-center animate-fade-up">
        <p className="text-sage-700 dark:text-sage-200 mb-4">{t('completeProfile')}</p>
        <Link to="/onboarding" className="btn-primary">{t('save')}</Link>
      </div>
    )

  const fmt = (d) => d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <p className="text-sage-500 dark:text-sage-400 text-sm">{patient.name}</p>
          <h1 className="font-display text-3xl text-sage-800 dark:text-sage-50">{today >= 1 ? `${t('day')} ${today}` : t('preOp')}</h1>
          <p className="text-clay-600 dark:text-clay-400 text-sm mt-1">{encouragement(lang, user?.gender)} 💚</p>
        </div>
        {current && <span className="chip bg-sage-600 text-white border-sage-600">{f(current, 'name')}</span>}
      </div>

      {current && <PhaseCard phase={current} />}

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl text-sage-800 dark:text-sage-100">{t('thisWeek')}</h2>
          <div className="flex gap-2">
            <button className="btn-ghost text-sm" onClick={() => setOffset((o) => o - 1)}>{t('prev')}</button>
            <button className="btn-ghost text-sm" onClick={() => setOffset((o) => o + 1)}>{t('next')}</button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
          {week.map((d, i) => (
            <div key={i} className={'rounded-xl border p-3 text-center transition-colors ' +
              (d.isToday
                ? 'border-sage-500 bg-sage-50 dark:bg-sage-800/50 dark:border-sage-500'
                : 'border-sage-100 dark:border-sage-800 bg-white/60 dark:bg-sage-900/40')}>
              <div className="text-xs text-sage-500 dark:text-sage-400">{fmt(d.date)}</div>
              <div className="text-sm font-semibold text-sage-800 dark:text-sage-100 mt-1">{d.day >= 1 ? `${t('day')} ${d.day}` : '—'}</div>
              <div className="text-[11px] text-sage-600 dark:text-sage-300 mt-1 leading-tight">{d.phase ? f(d.phase, 'name') : t('preOp')}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
