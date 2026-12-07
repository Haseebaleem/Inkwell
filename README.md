# Inkwell

> A modern note-taking app for thinkers, writers, and developers.

Inkwell is a full-stack TypeScript application built with React on the frontend and Node/Express/MongoDB on the backend.

## Features

- **Notes in Markdown**: write / preview modes, GitHub-flavoured Markdown (tables, task lists, code)
- **Autosave**: saves 0.7 s after you stop typing, Ctrl/Cmd+S saves now, warns before closing with unsaved text;
  a new note left empty is discarded
- **Organise**: pin, archive, tags (filter by tag, tag overview page), full-text search
- **Trash**: notes go to Trash first; restore, delete forever or empty Trash
- **Overview**: counts of notes, pinned, archived, trash and tags, plus recently edited notes
- **Accounts**: JWT auth with refresh-token rotation, rate-limited login / register, every note scoped to its owner
- Responsive layout (phone drawer menu), dark / light theme

### Demo account

`demo@inkwell.local` / `Demo12345` (also one click on the login page). The demo notes are created by the seed.

### Tests

- Backend: 20 Jest + supertest tests (auth + notes, including other-user access returning 404)
- Frontend: 10 Vitest + React Testing Library tests, TypeScript strict, clean production build

## Stack

- **Frontend**: Vite, React 18, TypeScript (strict), Tailwind CSS, shadcn/ui, TanStack Query, Zustand, React Router, React Hook Form + Zod
- **Backend**: Node.js, Express 4, TypeScript (strict), MongoDB + Mongoose 8, JWT auth (access + refresh rotation), Zod, Winston

## Local development

### Prerequisites

- Node 18+
- MongoDB running locally on `mongodb://localhost:27017`

### Backend

```bash
cd backend
cp .env.example .env  # then fill in JWT secrets
npm install
npm run dev           # http://localhost:5000
npm test
```

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev           # http://localhost:5173
npm test
```

### Seed demo data

```bash
cd backend
npm run seed          # demo user + sample notes (idempotent), also builds the indexes
```

## Deploy (Vercel)

Two Vercel projects from this repo:

| Project | Root | Notes |
|---|---|---|
| API | `backend/` | serverless entry `api/index.js`; build `npm run vercel-build` (compile + indexes + demo seed). Env: `NODE_ENV=production`, `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (32+ chars each), `CORS_ORIGIN` = the web URL |
| Web | `frontend/` | Vite build, SPA rewrite in `vercel.json`. Env: `VITE_API_URL` = the API URL |

## License

MIT — see [LICENSE](LICENSE).
