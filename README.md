# VoltTrack — Electric Bill Manager

A beautiful full-stack-style **electric bill CRUD app** with payment history, usage tracking, multi-meter support, analytics, and a motion/parallax landing page.

## Features

- **Landing page** — Parallax scroll, mouse spotlight, floating orbs, animated hero, feature sections
- **Dashboard** — Stats, usage chart, recent bills & payments
- **Bills CRUD** — Create / edit / delete bills with status lifecycle (draft → pending → partial → paid / overdue)
- **Payment history** — Full payment log with methods, references; auto-updates bill status
- **Usage tracking** — kWh readings per meter with charts
- **Meters** — Multi-meter accounts with rates (residential / commercial / industrial)
- **Analytics** — Status mix, cost by meter, payment timeline, usage vs cost
- **Settings** — Currency, reminders, JSON export/import, demo data reset
- **Local persistence** — All data in `localStorage` (seeded demo data on first load)

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Framer Motion
- Recharts
- React Router
- Lucide icons

## Run

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Scripts

| Command        | Description              |
|----------------|--------------------------|
| `npm run dev`  | Start dev server         |
| `npm run build`| Production build         |
| `npm run preview` | Preview production build |

## App routes

| Path | Page |
|------|------|
| `/` | Landing |
| `/app` | Dashboard |
| `/app/bills` | Bills CRUD |
| `/app/payments` | Payments |
| `/app/usage` | Usage |
| `/app/meters` | Meters |
| `/app/analytics` | Analytics |
| `/app/settings` | Settings |
