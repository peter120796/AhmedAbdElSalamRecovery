# Recovery Plan — bariatric post-op companion (Node.js version)

Bilingual (EN/AR, RTL) web app. Patients log in, enter their surgery + date, and
see an auto-computed day-by-day phase plan (eat / drink / exercise). The clinic
admin sees all patients with photos, edits the per-surgery plans, and posts
announcements.

**Stack:** React + Vite + Tailwind (frontend) · Node.js + Express (API) ·
JSON-file storage (no database to install) · JWT auth with hashed passwords ·
image uploads saved to `server/uploads`.

No native modules, no external accounts — it installs and runs anywhere with Node 18+.

## Run it (local)
```bash
npm run setup     # installs root + server + client (one time)
npm run dev       # starts the API (:3001) and the app (:5173) together
```
Open the printed **http://localhost:5173**. The app talks to the API through a
dev proxy, so everything just works.

### First account = admin
The **very first** account you sign up with automatically becomes the clinic
**admin** (no manual step). Every account after that is a patient. So: sign up
first as yourself, then you'll see the Admin tab.

## Run it as one server (production-style)
```bash
npm run build     # builds the React app into client/dist
npm start         # Node serves the app AND the API on http://localhost:3001
```

## Deploy so doctors can test
GitHub Pages can't run Node, so deploy the whole thing as one service to a free host:

**Render (free):** New → Web Service → connect the repo.
- Build command: `npm run setup && npm run build`
- Start command: `npm start`
- Add an env var `JWT_SECRET` (any long random string).

Railway and Fly.io work the same way (build → `npm run build`, start → `npm start`).
Note: free hosts often use an *ephemeral* disk — uploaded photos and `data.json`
can reset on redeploy. For permanent storage, mount a persistent disk (Render
offers one) or move storage to S3/Postgres later.

## Project layout
```
server/        Express API
  index.js     all routes (auth, patients, plans, announcements, uploads)
  db.js        tiny JSON-file store (server/data.json)
  uploads/     patient photos
client/        React + Vite app
  src/lib/api.js        fetch wrapper -> the API
  src/lib/timeline.js   surgery date -> phase + weekly view (the core engine)
  src/data/             the 5 surgeries + the seeded 4-phase plan (from the PDF)
  src/pages/            Home, Auth, Onboarding, Plan, Admin
```

## API quick reference
- `POST /api/auth/signup` · `POST /api/auth/login` · `GET /api/me`
- `GET /api/patients` (admin) · `GET|PUT /api/patients/me` · `POST /api/patients/me/photos`
- `GET /api/plans/:key` · `PUT /api/plans/:key` (admin)
- `GET /api/announcements` · `POST /api/announcements` (admin)

## Notes / next steps
- Weight history charting · meal variety (one sample day per phase today).
- The 5 surgeries share one seeded plan; edit any of them in Admin → Plans.
- Set a strong `JWT_SECRET` env var in production.
- This app supports, but does not replace, the surgeon's instructions.
