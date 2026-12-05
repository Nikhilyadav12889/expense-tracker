# Ledger — Expense Tracker

A full-stack expense tracker with budget alerts, spending analytics, and a
keyword-based **smart categorization** engine that suggests a category as you
type. Built as a portfolio project to demonstrate REST API design, relational
data modeling, and a distinct frontend UI.

**Stack:** React (Vite) · Express · PostgreSQL · Prisma · Recharts · Tailwind CSS

---

## Features

- **Auth** — JWT-based register/login, passwords hashed with bcrypt
- **Expense CRUD** — add, search, filter by category/date range, delete
- **Smart categorization** — as you type a description, a keyword-scoring
  engine (`backend/src/utils/categorize.js`) suggests a category with a
  confidence score. No external API calls, so it's fast, free, and fully
  explainable — you can point to exactly which keywords triggered a match.
- **Budgets** — set a monthly limit per category; the dashboard shows spend
  vs. limit with progress bars and an over-budget indicator
- **Analytics dashboard** — spend-by-category breakdown (pie chart),
  6-month trend (bar chart), and month-over-month comparison
- **Search & filters** — full-text search on description, category filter,
  date range

## Why these choices

- **Prisma** over raw SQL/knex — type-safe queries, migrations tracked in
  version control, and the schema (`backend/prisma/schema.prisma`) doubles
  as living documentation of the data model.
- **Keyword categorization instead of an LLM call** — deliberate trade-off.
  It's instant, has zero marginal cost, works offline, and its reasoning is
  fully inspectable — a good fit for a feature that runs on every keystroke.
  See [Possible improvements](#possible-improvements) for how this could be
  swapped for an ML/LLM-based classifier later without touching the API
  contract.
- **Ledger-style UI** — the expense list uses a dotted "leader line" between
  description and amount, echoing a paper ledger/receipt, rather than a
  generic dashboard template.

## Screenshots

> _Add screenshots or a short GIF here after running the app locally —
> `dashboard.png`, `expenses.png`, `budgets.png` land well in a portfolio repo._

---

## Getting started

### Prerequisites

- Node.js 18+
- Docker (for a local Postgres instance) — or your own PostgreSQL server

### 1. Start PostgreSQL

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env       # defaults already match docker-compose
npm install
npx prisma migrate dev --name init
npm run seed                # optional: creates demo@expensetracker.dev / demo1234
npm run dev                  # http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                  # http://localhost:5173
```

Log in with the seeded demo account, or register a new one — new accounts
get a starter set of categories automatically.

---

## Project structure

```
expense-tracker/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # User, Category, Expense, Budget models
│   │   └── seed.js
│   └── src/
│       ├── controllers/       # business logic per resource
│       ├── routes/            # Express routers
│       ├── middleware/        # JWT auth guard
│       ├── utils/
│       │   ├── categorize.js  # smart categorization engine
│       │   └── prisma.js
│       └── server.js
└── frontend/
    └── src/
        ├── api/client.js      # axios instance + auth interceptor
        ├── context/AuthContext.jsx
        ├── components/        # charts, forms, ledger rows, badges
        └── pages/              # Dashboard, Expenses, Budgets, Login, Register
```

## API reference

All routes except `/auth/register` and `/auth/login` require
`Authorization: Bearer <token>`.

| Method | Endpoint                          | Description                          |
|--------|------------------------------------|---------------------------------------|
| POST   | `/api/auth/register`               | Create account                        |
| POST   | `/api/auth/login`                  | Log in                                |
| GET    | `/api/auth/me`                     | Current user                          |
| GET    | `/api/expenses`                    | List (filters: `search`, `categoryId`, `startDate`, `endDate`) |
| POST   | `/api/expenses`                    | Create expense                        |
| POST   | `/api/expenses/suggest-category`   | Suggest a category from a description |
| PUT    | `/api/expenses/:id`                | Update expense                        |
| DELETE | `/api/expenses/:id`                | Delete expense                        |
| GET    | `/api/categories`                  | List categories                       |
| POST   | `/api/categories`                  | Create category                       |
| GET    | `/api/budgets`                     | List budgets with spend progress (`month`, `year`) |
| POST   | `/api/budgets`                     | Create or update a budget             |
| GET    | `/api/analytics/summary`           | This-month total, MoM change          |
| GET    | `/api/analytics/by-category`       | Spend per category (current month)    |
| GET    | `/api/analytics/monthly-trend`     | Spend per month (`months` param)      |

## Possible improvements

- Swap the keyword categorizer for a model fine-tuned on the user's own
  correction history (log accept/override events, retrain periodically)
- Recurring expenses (subscriptions) with auto-generation
- CSV/PDF export of a date range
- Multi-currency support
- Automated tests (Jest/Supertest for the API, Vitest/RTL for the frontend)
- CI pipeline (GitHub Actions) running lint + tests on every PR

---

## License

MIT
