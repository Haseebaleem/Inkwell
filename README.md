# Inkwell

> A modern note-taking app for thinkers, writers, and developers.

Inkwell is a full-stack TypeScript application built with React on the frontend and Node/Express/MongoDB on the backend.

## Status

**Phase 1 — Foundation (in progress)**: authentication, project structure, theme, routing. Note features land in Phase 2.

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
