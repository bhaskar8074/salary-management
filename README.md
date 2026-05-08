# Salary Management

This project is a **salary and roster management** demo: a **Rails 7 JSON API** backs a **React (Vite + TypeScript)** SPA for listing employees, CRUD, filters, and an **insights dashboard** (country aggregates, cohort lookup, percentiles, headcount). It is built as an exercise in clear boundaries, fast bulk seeding, and typed frontend integration.

The backend owns validation, pagination, and aggregations; the frontend owns UX, client-side form validation with Zod, and TanStack Query caching so navigation feels instant after the first load.

---

## Tech stack

| Layer | Choice |
|--------|--------|
| API | Ruby **3.2.2**, **Rails ~7.1**, **SQLite**, **Puma** |
| API extras | **kaminari** (pagination), **countries** (ISO), **rack-cors** |
| Frontend | **React 18**, **Vite 5**, **TypeScript**, **Tailwind**, **shadcn-style UI** |
| Data fetching | **TanStack Query**, **axios** |
| Forms / validation | **react-hook-form**, **Zod** |
| Charts | **Recharts** |
| Tests | **RSpec** (backend), **Vitest** + **Testing Library** (frontend) |

---

## Documentation

| Doc | Purpose |
|-----|---------|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System shape, API vs SPA, services, indexes |
| [docs/TRADEOFFS.md](docs/TRADEOFFS.md) | SQLite vs Postgres, cents vs floats, auth, TDD scope |
| [docs/AI_USAGE.md](docs/AI_USAGE.md) | How AI tools were used (and deliberately not used) |
| [docs/PERFORMANCE.md](docs/PERFORMANCE.md) | Seed benchmark, aggregates, indexes, scale notes |

---

## Quick start (under ~5 minutes)

Prerequisites: **Ruby 3.2.2**, **Bundler**, **Node 18+**, **npm**.

### 1. Backend

```bash
cd backend
bundle install
bin/rails db:prepare
bin/rails db:seed
bin/rails server
```

API default: **http://localhost:3000**

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App default: **http://localhost:5173**  
Ensure `VITE_API_BASE_URL` in `frontend/.env` matches the API (see `frontend/.env.example`).

### 3. Optional: seed benchmark

```bash
cd backend
bundle exec rake benchmark:seed SEED_COUNT=10000
```

---

## Tests

**Backend**

```bash
cd backend
bundle exec rspec
```

**Frontend**

```bash
cd frontend
npm run test:run
```

**Frontend production build**

```bash
cd frontend
npm run build
```

---

## Screenshots

Replace these with real PNG/JPEG exports if you prefer; the SVGs below are lightweight placeholders so links work out of the box.

| Screen | Preview |
|--------|---------|
| Employees directory | <img width="1440" height="756" alt="Screenshot 2026-05-09 at 1 05 08 AM" src="https://github.com/user-attachments/assets/6a22a60e-a37d-4fca-b442-711f7f1b32aa" />

 |
| Insights — pulse / KPIs |  <img width="1425" height="755" alt="Screenshot 2026-05-09 at 1 32 37 AM" src="https://github.com/user-attachments/assets/17d28b57-583c-4bfe-bec9-d8d7df9751eb" />  <img width="1440" height="761" alt="Screenshot 2026-05-09 at 1 36 08 AM" src="https://github.com/user-attachments/assets/ecfda1c9-abe6-4915-91d1-d0275445beea" />
 |
| Insights — charts | <img width="1416" height="715" alt="Screenshot 2026-05-09 at 1 33 43 AM" src="https://github.com/user-attachments/assets/914f17a6-a6e2-48db-ae35-4a1b651ba55b" />
 |

---

## Demo video


- [Demo video ](https://drive.google.com/file/d/1VA6E7v_u4l2OCs9dBM3H-ChZ3vqNyghr/view?usp=drive_link)

---

## Docker note

The repo includes **`backend/Dockerfile`** (production-oriented). There is **no** root `docker-compose.yml`; local development is intended via `rails server` + `npm run dev` as above.

---

## License

Use for assessment / portfolio purposes unless otherwise stated.
