# UniEraX OneCity

Mobile-first local services marketplace with Customer App, Service Provider App, Admin Console, server-enforced booking state machine, and deterministic commission ledger.

## Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, TanStack Query, Recharts, Lucide Icons
- **Backend:** Node.js v24 (`node:sqlite` + Drizzle ORM), Express 5, Zod, Helmet, CORS
- **Database:** SQLite (`app.db`) with Drizzle migrations in `drizzle/`

## Installation

```bash
npm install
```

## Development

Starts both the Express `/actions` API server (port `4004`) and the Vite client dev server (port `5174`):

```bash
npm run dev
```

## Typechecking & Production Build

```bash
npm run typecheck
npm run build
npm start
```

## Environment Variables

Copy `.env.example` to `.env` if overriding defaults:

- `PORT` (default: `4004`)
- `DATABASE_PATH` (default: `./app.db`)
- `BLOBS_DIR` (default: `./storage/blobs`)
