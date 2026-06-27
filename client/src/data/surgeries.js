// The 5 procedures. The diet plan is keyed by surgery so the clinic can later
// diverge any one of them in the admin panel. They all start seeded from the
// same default plan (see defaultPlan.js).
export const SURGERIES = [
  { key: 'sleeve',  nameEn: 'Sleeve Gastrectomy',          nameAr: 'تكميم المعدة' },
  { key: 'mgb',     nameEn: 'Mini Gastric Bypass (MGB)',   nameAr: 'تحويل المسار المصغر' },
  { key: 'rygb',    nameEn: 'Roux-en-Y Gastric Bypass',    nameAr: 'تحويل المسار الكلاسيكي' },
  { key: 'sadis',   nameEn: 'SADI-S',                      nameAr: 'سادي إس' },
  { key: 'bpdds',   nameEn: 'Duodenal Switch (BPD/DS)',    nameAr: 'الديودينال سويتش' },
]
