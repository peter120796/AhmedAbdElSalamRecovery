import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import multer from 'multer'
import { randomUUID } from 'crypto'
import { fileURLToPath } from 'url'
import { dirname, join, extname } from 'path'
import { existsSync, mkdirSync } from 'fs'
import { db } from './db.js'
import { DEFAULT_PHASES } from '../client/src/data/defaultPlan.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'
const UPLOADS = join(__dirname, 'uploads')
if (!existsSync(UPLOADS)) mkdirSync(UPLOADS, { recursive: true })

const app = express()
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(UPLOADS))

// ---- auth helpers ----------------------------------------------------------
function sign(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '30d' })
}
function publicUser(u) {
  return { id: u.id, email: u.email, name: u.name, role: u.role, gender: u.gender || null }
}
function auth(req, res, next) {
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null
  if (!token) return res.status(401).json({ error: 'no token' })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'bad token' })
  }
}
function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'admin only' })
  next()
}

// ---- auth routes -----------------------------------------------------------
app.post('/api/auth/signup', (req, res) => {
  const { email, password, name, gender } = req.body || {}
  if (!email || !password) return res.status(400).json({ error: 'email + password required' })
  if (db.findUserByEmail(email)) return res.status(409).json({ error: 'email already registered' })
  // the very first account becomes the clinic admin; everyone else is a patient
  const role = db.userCount() === 0 ? 'admin' : 'patient'
  const user = db.addUser({
    id: randomUUID(), email, name: name || '',
    gender: gender === 'female' ? 'female' : gender === 'male' ? 'male' : null,
    role, passwordHash: bcrypt.hashSync(password, 10), createdAt: Date.now(),
  })
  res.json({ token: sign(user), user: publicUser(user) })
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {}
  const user = db.findUserByEmail(email)
  if (!user || !bcrypt.compareSync(password, user.passwordHash))
    return res.status(401).json({ error: 'invalid credentials' })
  res.json({ token: sign(user), user: publicUser(user) })
})

app.get('/api/me', auth, (req, res) => {
  const u = db.findUserById(req.user.id)
  if (!u) return res.status(404).json({ error: 'not found' })
  res.json({ user: publicUser(u) })
})

// ---- patients --------------------------------------------------------------
app.get('/api/patients', auth, adminOnly, (req, res) => {
  const rows = db.allPatients().map((p) => {
    const u = db.findUserById(p.userId)
    return { ...p, email: u?.email }
  })
  res.json(rows)
})

app.get('/api/patients/me', auth, (req, res) => {
  res.json(db.getPatient(req.user.id))
})

app.put('/api/patients/me', auth, (req, res) => {
  const allowed = ['name', 'heightCm', 'weightBefore', 'weightAfter', 'surgeryKey', 'surgeryDate']
  const patch = {}
  for (const k of allowed) if (k in (req.body || {})) patch[k] = req.body[k]
  res.json(db.upsertPatient(req.user.id, patch))
})

// photo upload (before / after)
const storage = multer.diskStorage({
  destination: UPLOADS,
  filename: (req, file, cb) =>
    cb(null, `${req.user.id}-${file.fieldname}-${Date.now()}${extname(file.originalname)}`),
})
const upload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } })

app.post('/api/patients/me/photos', auth,
  upload.fields([{ name: 'before', maxCount: 1 }, { name: 'after', maxCount: 1 }]),
  (req, res) => {
    const patch = {}
    if (req.files?.before) patch.photoBefore = `/uploads/${req.files.before[0].filename}`
    if (req.files?.after) patch.photoAfter = `/uploads/${req.files.after[0].filename}`
    res.json(db.upsertPatient(req.user.id, patch))
  }
)

// ---- plans -----------------------------------------------------------------
app.get('/api/plans/:key', (req, res) => {
  const override = db.getPlan(req.params.key)
  res.json({ phases: override?.phases || DEFAULT_PHASES })
})

app.put('/api/plans/:key', auth, adminOnly, (req, res) => {
  const { phases } = req.body || {}
  if (!Array.isArray(phases)) return res.status(400).json({ error: 'phases array required' })
  db.setPlan(req.params.key, phases)
  res.json({ ok: true })
})

// ---- announcements ---------------------------------------------------------
app.get('/api/announcements', (req, res) => res.json(db.allAnnouncements()))

app.post('/api/announcements', auth, adminOnly, (req, res) => {
  const { titleEn, titleAr, bodyEn, bodyAr } = req.body || {}
  const a = db.addAnnouncement({
    id: randomUUID(), titleEn, titleAr, bodyEn, bodyAr, createdAt: Date.now(),
  })
  res.json(a)
})

// ---- serve the built frontend in production --------------------------------
const DIST = join(__dirname, '../client/dist')
if (existsSync(DIST)) {
  app.use(express.static(DIST))
  app.get('*', (req, res) => res.sendFile(join(DIST, 'index.html')))
}

app.listen(PORT, () => console.log(`API + app running on http://localhost:${PORT}`))
