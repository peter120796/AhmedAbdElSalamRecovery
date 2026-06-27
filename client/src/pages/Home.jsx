import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useLang } from '../context/LangContext'
import { useAuth } from '../context/AuthContext'
import { GOLDEN_RULES } from '../data/defaultPlan'

export default function Home() {
  const { t, lang } = useLang()
  const { user } = useAuth()
  const [news, setNews] = useState([])

  useEffect(() => { api.listAnnouncements().then(setNews).catch(() => setNews([])) }, [])

  return (
    <div className="space-y-10">
      <section className="card p-8 sm:p-10 relative overflow-hidden animate-fade-up">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-gradient-to-br from-clay-200 to-sage-200 dark:from-clay-600/30 dark:to-sage-700/40 blur-3xl opacity-70" />
        <div className="relative">
          <p className="text-clay-600 dark:text-clay-400 font-medium mb-2">{t('heroEyebrow')}</p>
          <h1 className="font-display text-3xl sm:text-4xl text-sage-800 dark:text-sage-50 max-w-2xl leading-tight">
            {t('heroTitle')}
          </h1>
          <p className="mt-3 text-sage-600 dark:text-sage-300 max-w-xl leading-relaxed">{t('heroSubtitle')}</p>
          <div className="mt-6 flex gap-3">
            <Link to={user ? '/plan' : '/signup'} className="btn-primary">{user ? t('myPlan') : t('signup')}</Link>
          </div>
        </div>
      </section>

      <section className="animate-fade-up">
        <h2 className="font-display text-2xl text-sage-800 dark:text-sage-100 mb-4">{t('announcements')}</h2>
        {news.length === 0 ? <p className="text-sage-500 dark:text-sage-400">—</p> : (
          <div className="grid gap-3">
            {news.map((n) => (
              <article key={n.id} className="card p-5 hover-lift">
                <h3 className="font-medium text-sage-800 dark:text-sage-100">{lang === 'ar' ? n.titleAr || n.titleEn : n.titleEn || n.titleAr}</h3>
                <p className="text-sage-600 dark:text-sage-300 text-sm mt-1 whitespace-pre-line">{lang === 'ar' ? n.bodyAr || n.bodyEn : n.bodyEn || n.bodyAr}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="animate-fade-up">
        <h2 className="font-display text-2xl text-sage-800 dark:text-sage-100 mb-4">{t('goldenRules')}</h2>
        <ol className="grid sm:grid-cols-2 gap-2">
          {GOLDEN_RULES[lang].map((r, i) => (
            <li key={i} className="card px-4 py-3 flex items-center gap-3 hover-lift">
              <span className="w-7 h-7 shrink-0 rounded-full bg-gradient-to-br from-sage-500 to-sage-700 text-white grid place-items-center text-sm">{i + 1}</span>
              <span className="text-sage-700 dark:text-sage-200 text-sm">{r}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
