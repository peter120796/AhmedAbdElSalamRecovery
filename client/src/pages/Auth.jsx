import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LangContext'

export default function Auth({ mode }) {
  const { t } = useLang()
  const { login, signup } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [gender, setGender] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const isSignup = mode === 'signup'

  async function submit(e) {
    e.preventDefault()
    setErr('')
    if (isSignup && !gender) { setErr(t('gender')); return }
    setBusy(true)
    try {
      if (isSignup) { await signup(email, password, name, gender); nav('/onboarding') }
      else { const u = await login(email, password); nav(u.role === 'admin' ? '/admin' : '/plan') }
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }

  return (
    <div className="max-w-sm mx-auto animate-fade-up">
      <div className="card p-7">
        <h1 className="font-display text-2xl text-sage-800 dark:text-sage-100 mb-6">{isSignup ? t('signup') : t('login')}</h1>
        <form onSubmit={submit} className="space-y-4">
          {isSignup && (
            <>
              <div>
                <label className="label">{t('name')}</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="label">{t('gender')}</label>
                <div className="grid grid-cols-2 gap-2">
                  {['male', 'female'].map((g) => (
                    <button type="button" key={g} onClick={() => setGender(g)}
                      className={'btn border ' + (gender === g
                        ? 'bg-sage-600 text-white border-sage-600'
                        : 'border-sage-200 dark:border-sage-700 text-sage-700 dark:text-sage-200 hover:bg-sage-50 dark:hover:bg-sage-800/60')}>
                      {t(g)}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          <div>
            <label className="label">{t('email')}</label>
            <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">{t('password')}</label>
            <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </div>
          {err && <p className="text-rose-600 dark:text-rose-400 text-sm">{err}</p>}
          <button className="btn-primary w-full" disabled={busy}>{isSignup ? t('signup') : t('login')}</button>
        </form>
        <p className="text-sm text-sage-600 dark:text-sage-300 mt-4 text-center">
          {isSignup
            ? <Link to="/login" className="text-sage-700 dark:text-sage-200 underline">{t('login')}</Link>
            : <Link to="/signup" className="text-sage-700 dark:text-sage-200 underline">{t('signup')}</Link>}
        </p>
      </div>
    </div>
  )
}
