import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useLang, UPLOAD_CHEERS } from '../context/LangContext'
import { SURGERIES } from '../data/surgeries'

export default function Onboarding() {
  const { t, f, lang } = useLang()
  const nav = useNavigate()
  const [form, setForm] = useState({
    name: '', heightCm: '', weightBefore: '', weightAfter: '',
    surgeryKey: 'sleeve', surgeryDate: '',
  })
  const [before, setBefore] = useState(null)
  const [after, setAfter] = useState(null)
  const [busy, setBusy] = useState(false)
  const [cheer, setCheer] = useState(null)

  useEffect(() => {
    api.getMyPatient().then((p) => { if (p) setForm((f) => ({ ...f, ...p })) }).catch(() => {})
  }, [])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  // rotate through the cheer messages, advancing each upload (persisted)
  function nextCheer() {
    const list = UPLOAD_CHEERS[lang]
    const i = Number(localStorage.getItem('cheerIdx') || 0) % list.length
    localStorage.setItem('cheerIdx', String(i + 1))
    return list[i]
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await api.saveMyPatient({
        ...form,
        heightCm: Number(form.heightCm) || null,
        weightBefore: Number(form.weightBefore) || null,
        weightAfter: Number(form.weightAfter) || null,
      })
      const uploadedBoth = before && after
      if (before || after) {
        const fd = new FormData()
        if (before) fd.append('before', before)
        if (after) fd.append('after', after)
        await api.uploadPhotos(fd)
      }
      if (uploadedBoth) setCheer(nextCheer())   // celebrate, let them read it
      else nav('/plan')
    } finally { setBusy(false) }
  }

  if (cheer) {
    return (
      <div className="max-w-md mx-auto text-center animate-pop">
        <div className="card p-10">
          <div className="text-5xl mb-4">📸</div>
          <p className="font-display text-2xl text-sage-800 dark:text-sage-100 leading-relaxed">{cheer}</p>
          <button className="btn-primary mt-8" onClick={() => nav('/plan')}>{t('continue')}</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto animate-fade-up">
      <div className="card p-7">
        <h1 className="font-display text-2xl text-sage-800 dark:text-sage-100 mb-6">{t('completeProfile')}</h1>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">{t('name')}</label>
            <input className="input" value={form.name} onChange={set('name')} required />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">{t('heightCm')}</label><input type="number" className="input" value={form.heightCm} onChange={set('heightCm')} /></div>
            <div><label className="label">{t('weightBefore')}</label><input type="number" className="input" value={form.weightBefore} onChange={set('weightBefore')} /></div>
            <div><label className="label">{t('weightAfter')}</label><input type="number" className="input" value={form.weightAfter} onChange={set('weightAfter')} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">{t('surgery')}</label>
              <select className="input" value={form.surgeryKey} onChange={set('surgeryKey')}>
                {SURGERIES.map((s) => <option key={s.key} value={s.key}>{f(s, 'name')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('surgeryDate')}</label>
              <input type="date" className="input" value={form.surgeryDate} onChange={set('surgeryDate')} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">{t('photoBefore')}</label><input type="file" accept="image/*" className="input" onChange={(e) => setBefore(e.target.files[0])} /></div>
            <div><label className="label">{t('photoAfter')}</label><input type="file" accept="image/*" className="input" onChange={(e) => setAfter(e.target.files[0])} /></div>
          </div>
          <button className="btn-primary w-full" disabled={busy}>{t('save')}</button>
        </form>
      </div>
    </div>
  )
}
