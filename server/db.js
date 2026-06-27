// Tiny zero-dependency JSON-file store. Fine for a clinic-scale app.
// Everything lives in server/data.json (created automatically, git-ignored).
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const FILE = join(__dirname, 'data.json')

const EMPTY = { users: [], patients: [], plans: {}, announcements: [] }

function load() {
  if (!existsSync(FILE)) return structuredClone(EMPTY)
  try {
    return { ...structuredClone(EMPTY), ...JSON.parse(readFileSync(FILE, 'utf8')) }
  } catch {
    return structuredClone(EMPTY)
  }
}

let data = load()
function persist() { writeFileSync(FILE, JSON.stringify(data, null, 2)) }

export const db = {
  // users
  findUserByEmail: (email) => data.users.find((u) => u.email === email),
  findUserById: (id) => data.users.find((u) => u.id === id),
  userCount: () => data.users.length,
  addUser: (u) => { data.users.push(u); persist(); return u },

  // patients (keyed by userId)
  getPatient: (userId) => data.patients.find((p) => p.userId === userId) || null,
  allPatients: () => data.patients,
  upsertPatient: (userId, patch) => {
    const i = data.patients.findIndex((p) => p.userId === userId)
    if (i === -1) data.patients.push({ userId, ...patch })
    else data.patients[i] = { ...data.patients[i], ...patch }
    persist()
    return db.getPatient(userId)
  },

  // plans (keyed by surgeryKey -> { phases })
  getPlan: (key) => data.plans[key] || null,
  setPlan: (key, phases) => { data.plans[key] = { phases, updatedAt: Date.now() }; persist() },

  // announcements
  allAnnouncements: () =>
    [...data.announcements].sort((a, b) => b.createdAt - a.createdAt),
  addAnnouncement: (a) => { data.announcements.push(a); persist(); return a },
}
