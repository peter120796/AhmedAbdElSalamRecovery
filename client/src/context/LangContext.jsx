import { createContext, useContext, useEffect, useState } from 'react'

const STRINGS = {
  en: {
    appName: 'Day Plan', home: 'Home', login: 'Log in', signup: 'Sign up',
    logout: 'Log out', myPlan: 'My Plan', admin: 'Admin', email: 'Email',
    password: 'Password', name: 'Full name', heightCm: 'Height (cm)',
    weightBefore: 'Weight before (kg)', weightAfter: 'Latest weight (kg)',
    surgery: 'Surgery', surgeryDate: 'Surgery date', photoBefore: 'Photo — before',
    photoAfter: 'Photo — after', save: 'Save', announcements: 'Announcements',
    patients: 'Patients', today: 'Today', day: 'Day', preOp: 'Before surgery',
    thisWeek: 'This week', prev: 'Previous', next: 'Next', goal: 'Goal',
    allowed: 'Allowed', avoid: 'Avoid', drinks: 'Drinks', protein: 'Protein',
    vegetables: 'Vegetables', fruits: 'Fruits', carbs: 'Carbs', sampleDay: 'Sample day',
    exercise: 'Exercise', goldenRules: 'Golden rules after surgery',
    completeProfile: 'Complete your profile to see your plan',
    noPatients: 'No patients yet.', postAnnouncement: 'Post announcement',
    title: 'Title', message: 'Message',
    gender: 'Gender', male: 'Male', female: 'Female', continue: 'Continue',
    heroEyebrow: 'Daily routine',
    heroTitle: 'Let’s take this journey together, day by day — knowing what to eat and when.',
    heroSubtitle: 'This site is here to help and give you the plan that fits you. You’re taking great steps — let’s keep going.',
    encourage: 'You’re doing great work',
    disclaimer: 'This app supports — but does not replace — your surgeon’s instructions. Always follow Dr. Ahmed Abdel Salam’s team.',
  },
  ar: {
    appName: 'خطك اليوم', home: 'الرئيسية', login: 'تسجيل الدخول', signup: 'إنشاء حساب',
    logout: 'خروج', myPlan: 'خطتي', admin: 'الإدارة', email: 'البريد الإلكتروني',
    password: 'كلمة المرور', name: 'الاسم بالكامل', heightCm: 'الطول (سم)',
    weightBefore: 'الوزن قبل (كجم)', weightAfter: 'آخر وزن (كجم)',
    surgery: 'العملية', surgeryDate: 'تاريخ العملية', photoBefore: 'صورة — قبل',
    photoAfter: 'صورة — بعد', save: 'حفظ', announcements: 'الإعلانات',
    patients: 'المرضى', today: 'اليوم', day: 'يوم', preOp: 'قبل العملية',
    thisWeek: 'هذا الأسبوع', prev: 'السابق', next: 'التالي', goal: 'الهدف',
    allowed: 'مسموح', avoid: 'تجنب', drinks: 'مشروبات', protein: 'بروتين',
    vegetables: 'خضروات', fruits: 'فواكه', carbs: 'نشويات', sampleDay: 'يوم نموذجي',
    exercise: 'تمارين', goldenRules: 'القواعد الذهبية بعد العملية',
    completeProfile: 'أكمل بياناتك لعرض خطتك',
    noPatients: 'لا يوجد مرضى بعد.', postAnnouncement: 'نشر إعلان',
    title: 'العنوان', message: 'الرسالة',
    gender: 'النوع', male: 'ذكر', female: 'أنثى', continue: 'متابعة',
    heroEyebrow: 'روتين يومي',
    heroTitle: 'نمشي رحلة مع بعض يوم بيوم علشان نعرف هنأكل إيه وإمتى..',
    heroSubtitle: 'الويب سايت هنا هيساعدك ويوفر لك النظام المناسب ليك. أنت واخد خطوات تحفة..يلا نكمل عليها.',
    encourage: 'شغل كويس', // gender-specific prefix handled in the component
    disclaimer: 'هذا التطبيق يدعم ولا يحل محل تعليمات جرّاحك. اتبع دائمًا فريق دكتور أحمد عبد السلام',
  },
}

// playful messages shown after a successful photo upload (rotate each time)
export const UPLOAD_CHEERS = {
  ar: [
    'خسينا واحلوينا 🥰',
    'ده في الحالتين عسلية 🔥',
    'شكرا على المجهود وقد الدنيا 💪',
    'تم رفع القمرين بنجاح.. رصدنا الصورتين بنجاح 🤭',
  ],
  en: [
    'Lighter and lovelier 🥰',
    'Gorgeous in both shots 🔥',
    'Huge effort — total respect 💪',
    'Both beauties uploaded successfully 🤭',
  ],
}

// gender-aware encouragement
export function encouragement(lang, gender) {
  if (lang === 'ar') return gender === 'female' ? 'انتي عاملة شغل كويس' : 'أنت عامل شغل كويس'
  return 'You’re doing great work'
}

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'ar')
  useEffect(() => {
    localStorage.setItem('lang', lang)
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  const t = (key) => STRINGS[lang][key] ?? key
  const f = (obj, base) => obj?.[base + (lang === 'ar' ? 'Ar' : 'En')]
  const toggle = () => setLang((l) => (l === 'ar' ? 'en' : 'ar'))
  return (
    <LangContext.Provider value={{ lang, setLang, toggle, t, f }}>
      {children}
    </LangContext.Provider>
  )
}

export const useLang = () => useContext(LangContext)
