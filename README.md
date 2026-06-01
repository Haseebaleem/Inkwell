# Inkwell

> A modern note-taking app for thinkers, writers, and developers.

Inkwell is a full-stack TypeScript application built with React on the frontend and Node/Express/MongoDB on the backend.

## Status

**Phase 1 — Foundation (complete)**: authentication, project structure, theme, routing. Note features land in Phase 2.

What works today:

- JWT auth with refresh-token rotation (login, register, refresh, logout, me)
- Per-route rate limiting on `/auth/login` and `/auth/register`
- Health check with MongoDB connectivity probe
- Violet shadcn theme with Geist Sans + Geist Mono, dark default
- App shell with independent scroll regions for sidebar and main
- Categorized sidebar (Workspace / Overview / Account)
- Topbar with theme toggle and avatar dropdown
- Protected routing with auth guard and persisted Zustand state
- Backend: 11 Jest+supertest tests passing
- Frontend: 3 Vitest+RTL tests passing, TypeScript strict, clean production build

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

## License

MIT — see [LICENSE](LICENSE).
