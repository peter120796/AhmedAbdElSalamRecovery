import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useLang } from '../context/LangContext'
import { SURGERIES } from '../data/surgeries'
import { DEFAULT_PHASES } from '../data/defaultPlan'

const TABS = ['patients', 'plans', 'announcements']

export default function Admin() {
  const { t } = useLang()
  const [tab, setTab] = useState('patients')
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-sage-800 dark:text-sage-100">{t('admin')}</h1>
      <div className="flex gap-2">
        {TABS.map((x) => (
          <button key={x} onClick={() => setTab(x)}
            className={'btn ' + (tab === x ? 'bg-sage-600 text-white' : 'text-sage-700 dark:text-sage-200 hover:bg-sage-100 dark:hover:bg-sage-800')}>
            {t(x)}
          </button>
        ))}
      </div>
      {tab === 'patients' && <Patients />}
      {tab === 'plans' && <Plans />}
      {tab === 'announcements' && <Announcements />}
    </div>
  )
}

function Patients() {
  const { t, f } = useLang()
  const [rows, setRows] = useState([])
  useEffect(() => { api.listPatients().then(setRows).catch(() => setRows([])) }, [])
  if (!rows.length) return <p className="text-sage-500 dark:text-sage-400">{t('noPatients')}</p>
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {rows.map((p) => {
        const s = SURGERIES.find((x) => x.key === p.surgeryKey)
        return (
          <div key={p.userId} className="card p-5 flex gap-4">
            <div className="flex gap-1.5 shrink-0">
              {[p.photoBefore, p.photoAfter].map((src, i) =>
                src ? <img key={i} src={src} alt="" className="w-16 h-20 object-cover rounded-lg border border-sage-100 dark:border-sage-800" />
                    : <div key={i} className="w-16 h-20 rounded-lg bg-sage-50 dark:bg-sage-800/40 border border-sage-100 dark:border-sage-800" />)}
            </div>
            <div className="min-w-0">
              <div className="font-medium text-sage-800 dark:text-sage-100 truncate">{p.name}</div>
              <div className="text-sm text-sage-500 dark:text-sage-400">{s ? f(s, 'name') : p.surgeryKey}</div>
              <div className="text-sm text-sage-600 dark:text-sage-300 mt-1">{p.surgeryDate} · {p.weightBefore ?? '–'}→{p.weightAfter ?? '–'} kg</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

const GROUPS = ['drink', 'protein', 'veg', 'fruit', 'carb', 'avoid']

function Plans() {
  const { t, lang } = useLang()
  const [key, setKey] = useState('sleeve')
  const [phases, setPhases] = useState(null)
  const [saved, setSaved] = useState(false)
  const sfx = lang === 'ar' ? 'Ar' : 'En'

  useEffect(() => {
    setSaved(false); setPhases(null)
    api.getPlan(key).then((d) => setPhases(JSON.parse(JSON.stringify(d?.phases || DEFAULT_PHASES)))).catch(() => setPhases(DEFAULT_PHASES))
  }, [key])

  function editGroup(pi, g, text) {
    setPhases((prev) => {
      const next = [...prev]
      next[pi] = { ...next[pi], foods: { ...next[pi].foods, [g + sfx]: text.split('\n').map((s) => s.trim()).filter(Boolean) } }
      return next
    })
  }
  function editExercise(pi, text) {
    setPhases((prev) => { const n = [...prev]; n[pi] = { ...n[pi], ['exercise' + sfx]: text }; return n })
  }
  async function save() { await api.savePlan(key, phases); setSaved(true) }

  if (!phases) return <p className="text-sage-500 dark:text-sage-400">…</p>
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <select className="input max-w-xs" value={key} onChange={(e) => setKey(e.target.value)}>
          {SURGERIES.map((s) => <option key={s.key} value={s.key}>{lang === 'ar' ? s.nameAr : s.nameEn}</option>)}
        </select>
        <button className="btn-primary" onClick={save}>{t('save')}</button>
        {saved && <span className="text-sage-600 dark:text-sage-300 text-sm">✅</span>}
      </div>
      {phases.map((ph, pi) => (
        <div key={pi} className="card p-5 space-y-3">
          <h3 className="font-display text-lg text-sage-800 dark:text-sage-100">{ph['name' + sfx]}</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {GROUPS.filter((g) => ph.foods?.[g + sfx]).map((g) => (
              <div key={g}>
                <label className="label">{t(g === 'drink' ? 'drinks' : g === 'veg' ? 'vegetables' : g === 'fruit' ? 'fruits' : g === 'carb' ? 'carbs' : g)}</label>
                <textarea className="input min-h-[88px] text-sm" defaultValue={(ph.foods[g + sfx] || []).join('\n')} onChange={(e) => editGroup(pi, g, e.target.value)} />
              </div>
            ))}
          </div>
          <div>
            <label className="label">{t('exercise')}</label>
            <textarea className="input text-sm" defaultValue={ph['exercise' + sfx] || ''} onChange={(e) => editExercise(pi, e.target.value)} />
          </div>
        </div>
      ))}
    </div>
  )
}

function Announcements() {
  const { t } = useLang()
  const [list, setList] = useState([])
  const [form, setForm] = useState({ titleEn: '', titleAr: '', bodyEn: '', bodyAr: '' })
  const load = () => api.listAnnouncements().then(setList).catch(() => setList([]))
  useEffect(() => { load() }, [])
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  async function post(e) {
    e.preventDefault()
    await api.addAnnouncement(form)
    setForm({ titleEn: '', titleAr: '', bodyEn: '', bodyAr: '' })
    load()
  }
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <form onSubmit={post} className="card p-5 space-y-3">
        <h3 className="font-display text-lg text-sage-800 dark:text-sage-100">{t('postAnnouncement')}</h3>
        <div className="grid grid-cols-2 gap-3">
          <input className="input" placeholder="Title (EN)" value={form.titleEn} onChange={set('titleEn')} />
          <input className="input" placeholder="العنوان (ع)" dir="rtl" value={form.titleAr} onChange={set('titleAr')} />
        </div>
        <textarea className="input min-h-[90px]" placeholder="Message (EN)" value={form.bodyEn} onChange={set('bodyEn')} />
        <textarea className="input min-h-[90px]" placeholder="الرسالة (ع)" dir="rtl" value={form.bodyAr} onChange={set('bodyAr')} />
        <button className="btn-primary w-full">{t('postAnnouncement')}</button>
      </form>
      <div className="space-y-3">
        {list.map((n) => (
          <article key={n.id} className="card p-4">
            <h4 className="font-medium text-sage-800 dark:text-sage-100">{n.titleEn || n.titleAr}</h4>
            <p className="text-sage-600 dark:text-sage-300 text-sm mt-1 whitespace-pre-line">{n.bodyEn || n.bodyAr}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
