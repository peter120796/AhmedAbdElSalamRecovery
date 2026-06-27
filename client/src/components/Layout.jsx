import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LangContext'
import { useTheme } from '../context/ThemeContext'

export default function Layout({ children }) {
  const { user, isAdmin, logout } = useAuth()
  const { t, lang, toggle } = useLang()
  const { theme, toggle: toggleTheme } = useTheme()
  const nav = useNavigate()
  const link = ({ isActive }) =>
    'px-3 py-2 rounded-lg text-sm font-medium transition-colors ' +
    (isActive
      ? 'bg-sage-100 text-sage-800 dark:bg-sage-800 dark:text-sage-100'
      : 'text-sage-600 hover:bg-sage-50 dark:text-sage-300 dark:hover:bg-sage-800/60')

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-sage-100 dark:border-sage-800 bg-white/70 dark:bg-sage-900/70 backdrop-blur transition-colors">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between gap-2">
          <Link to="/" className="font-display text-xl text-sage-800 dark:text-sage-50 flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-gradient-to-br from-clay-400 to-sage-500" />
            {t('appName')}
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/" className={link} end>{t('home')}</NavLink>
            {user && <NavLink to="/plan" className={link}>{t('myPlan')}</NavLink>}
            {isAdmin && <NavLink to="/admin" className={link}>{t('admin')}</NavLink>}
            <button onClick={toggleTheme} aria-label="theme" className="btn-ghost px-2.5 py-2 text-base">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button onClick={toggle} className="btn-ghost px-3 py-2 text-sm">{lang === 'ar' ? 'EN' : 'ع'}</button>
            {user ? (
              <button onClick={() => { logout(); nav('/') }} className="btn-ghost text-sm">{t('logout')}</button>
            ) : (
              <NavLink to="/login" className="btn-primary text-sm">{t('login')}</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      <footer className="mx-auto max-w-5xl px-4 py-10 text-xs text-sage-500 dark:text-sage-400">
        {t('disclaimer')}
      </footer>
    </div>
  )
}
