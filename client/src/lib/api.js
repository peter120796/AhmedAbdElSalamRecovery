// Thin fetch wrapper. Same-origin in production (Node serves the app);
// in dev, Vite proxies /api and /uploads to the Node server (see vite.config.js).
const tokenKey = 'rp_token'
const token = () => localStorage.getItem(tokenKey)

async function req(path, { method = 'GET', body, form } = {}) {
  const headers = {}
  const t = token()
  if (t) headers.Authorization = `Bearer ${t}`
  let payload
  if (form) payload = form
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body) }
  const res = await fetch(path, { method, headers, body: payload })
  if (!res.ok) {
    const e = await res.json().catch(() => ({}))
    throw new Error(e.error || res.statusText)
  }
  return res.status === 204 ? null : res.json()
}

export const api = {
  token,
  setToken: (t) => (t ? localStorage.setItem(tokenKey, t) : localStorage.removeItem(tokenKey)),
  signup: (d) => req('/api/auth/signup', { method: 'POST', body: d }),
  login: (d) => req('/api/auth/login', { method: 'POST', body: d }),
  me: () => req('/api/me'),
  getMyPatient: () => req('/api/patients/me'),
  saveMyPatient: (d) => req('/api/patients/me', { method: 'PUT', body: d }),
  uploadPhotos: (form) => req('/api/patients/me/photos', { method: 'POST', form }),
  listPatients: () => req('/api/patients'),
  getPlan: (key) => req(`/api/plans/${key}`),
  savePlan: (key, phases) => req(`/api/plans/${key}`, { method: 'PUT', body: { phases } }),
  listAnnouncements: () => req('/api/announcements'),
  addAnnouncement: (d) => req('/api/announcements', { method: 'POST', body: d }),
}
