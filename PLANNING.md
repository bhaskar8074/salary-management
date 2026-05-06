---

# Salary Management Tool — Phase-wise Implementation Plan

## How to use this document

- Each **Phase** is a discrete chunk of work you can hand to an agent in one prompt
- Each phase has: **Goal**, **Inputs** (what already exists), **Deliverables** (what must exist after), **Commits** (exact commit messages in TDD order), **Acceptance criteria** (how you verify the agent did it right)
- Run phases **sequentially**. Don't skip. Don't parallelize until backend is done.
- After each phase: review the diff, run tests, commit, then start the next phase fresh
- **Never let the agent run more than one phase in a single session.** Context bloat kills quality.

---

# PHASE 0 — Repository Setup

**Goal:** Public Git repo with planning doc as first commit.

**Inputs:** None.

**Deliverables:**
- Public GitHub/GitLab repo named `salary-management`
- `README.md` with one-line description and "Work in progress"
- `.gitignore` covering Ruby, Rails, Node, OS, IDE files
- `PLANNING.md` (this entire plan, copy-pasted)
- `docs/` folder created (empty for now)

**Commits:**
1. `chore: initial commit with readme and gitignore`
2. `docs: add phase-wise implementation plan`

**Acceptance criteria:**
- Repo is public and clone-able
- `git log` shows 2 commits
- `PLANNING.md` is at root and readable

**Agent prompt template:**
> Create a new Git repository structure for a Rails API + React frontend project. Add a `.gitignore` covering Ruby, Rails, Node, macOS, and JetBrains/VSCode files. Add a `README.md` with the title "Salary Management Tool" and a one-line description. Do not scaffold any framework yet.

---

# PHASE 1 — Rails API Scaffold

**Goal:** Empty Rails API app with RSpec, FactoryBot, and tooling configured. Tests pass (zero examples).

**Inputs:** Phase 0 complete.

**Deliverables:**
- `backend/` directory containing Rails 7.1 API-mode app
- SQLite configured for development and test
- RSpec installed and configured
- FactoryBot, Faker, shoulda-matchers, database_cleaner installed
- `rack-cors` configured to allow `http://localhost:5173`
- Rubocop with rails + rspec cops configured
- Kaminari (pagination) and Oj (JSON) gems installed
- `bundle exec rspec` runs successfully with 0 examples, 0 failures
- `bundle exec rubocop` passes (or has only auto-correctable offenses fixed)

**Commits:**
1. `chore: scaffold rails api with sqlite`
2. `chore: add rspec, factory_bot, shoulda-matchers, database_cleaner`
3. `chore: configure cors for react frontend`
4. `chore: add kaminari for pagination and oj for json`
5. `chore: configure rubocop with rails and rspec cops`

**Acceptance criteria:**
- `cd backend && bundle exec rspec` → 0 examples, 0 failures
- `bundle exec rubocop` → no offenses
- `rails db:create db:migrate` works
- `config/initializers/cors.rb` allows `localhost:5173`

**Agent prompt template:**
> In the `backend/` directory, scaffold a new Rails 7.1 API-only application using SQLite. Skip default test framework (we'll use RSpec). Install and configure: rspec-rails, factory_bot_rails, faker, shoulda-matchers, database_cleaner-active_record (test/dev groups); kaminari, rack-cors, oj (main group); rubocop, rubocop-rails, rubocop-rspec (dev group). Configure rspec with shoulda-matchers (active_record + active_model) and FactoryBot syntax methods. Configure CORS to allow http://localhost:5173 with all methods. Add a .rubocop.yml extending rails and rspec cops. Run `bundle exec rspec` to confirm zero failures and `bundle exec rubocop` to confirm clean. Commit each setup step separately with the messages listed in the plan.

---

# PHASE 2 — Employee Model (TDD)

**Goal:** `Employee` ActiveRecord model with full validation suite, all driven by failing-then-passing specs.

**Inputs:** Phase 1 complete.

**Deliverables:**
- Migration `create_employees` with all fields and indexes (see schema below)
- `app/models/employee.rb` with validations and associations
- `app/validators/iso_country_validator.rb`
- `spec/models/employee_spec.rb` with all listed examples
- `spec/factories/employees.rb` producing valid employees
- All specs pass

**Schema (exact):**
```
employees:
  first_name      string  not null
  last_name       string  not null
  full_name       string  not null
  email           string  not null
  job_title       string  not null
  department      string  not null
  country         string  not null   (ISO-2 code)
  salary_cents    integer not null
  currency        string  not null default 'USD'
  hire_date       date    not null
  employment_type string  not null   (full_time | part_time | contractor)
  manager_id      bigint  null
  timestamps

indexes:
  - country
  - email (unique)
  - [country, job_title]
  - department
  - manager_id
  - full_name
```

**Commits (in this exact order):**
1. `chore: add employees table migration with indexes`
2. `chore: add employee factory`
3. `red: employee requires first_name`
4. `green: add first_name presence validation`
5. `red: employee requires last_name`
6. `green: add last_name presence validation`
7. `red: employee requires valid unique email`
8. `green: add email presence, format, and uniqueness validations`
9. `red: employee requires job_title, department, country`
10. `green: add presence validations for job_title, department, country`
11. `red: salary_cents must be a positive integer`
12. `green: add salary_cents numericality validation`
13. `red: country must be a valid ISO-2 code`
14. `green: validate country with custom validator`
15. `refactor: extract IsoCountryValidator to validators directory`
16. `red: full_name auto-populates from first and last name`
17. `green: add before_validation callback for full_name`
18. `red: employee belongs_to optional manager and has many reports`
19. `green: add manager and reports self-referential associations`
20. `red: employment_type must be full_time, part_time, or contractor`
21. `green: add employment_type enum`

**Acceptance criteria:**
- All specs pass: `bundle exec rspec spec/models`
- Each `red:` commit shows a failing spec when run at that commit
- Each `green:` commit makes the previous red commit pass
- `Employee.create!(...)` works with valid attributes from factory

**Agent prompt template:**
> Implement the Employee model using strict TDD. The schema is provided in PLANNING.md Phase 2. For each commit listed in the Phase 2 commit sequence, do exactly the following: for `red:` commits, write the failing spec only and commit; for `green:` commits, write the minimum code to pass and commit; for `refactor:` commits, improve the code without changing behavior and commit. Do not write multiple specs at once. Do not write the implementation before the spec. Use shoulda-matchers where appropriate. Verify each commit by running `bundle exec rspec spec/models/employee_spec.rb` and confirming the expected pass/fail state.

---

# PHASE 3 — EmployeeFilter Query Object (TDD)

**Goal:** Query object that builds filtered employee scopes from a params hash. Used by the index controller.

**Inputs:** Phase 2 complete.

**Deliverables:**
- `app/services/employee_filter.rb`
- `spec/services/employee_filter_spec.rb`
- All specs pass

**Interface:**
```
EmployeeFilter.new(scope: Employee.all, params: { country: 'US', search: 'ada' }).call
# returns ActiveRecord::Relation
```

**Supported filter params:**
- `country` (exact match)
- `job_title` (exact match)
- `department` (exact match)
- `search` (case-insensitive LIKE on `full_name`)

Multiple params combine with AND.

**Commits:**
1. `red: EmployeeFilter returns all employees when no filters given`
2. `green: implement EmployeeFilter#call base case`
3. `red: EmployeeFilter filters by country`
4. `green: add country filter`
5. `red: EmployeeFilter filters by job_title`
6. `green: add job_title filter`
7. `red: EmployeeFilter filters by department`
8. `green: add department filter`
9. `red: EmployeeFilter searches case-insensitively on full_name`
10. `green: add search filter using LIKE`
11. `red: EmployeeFilter combines multiple filters with AND`
12. `green: chain all filters`
13. `refactor: replace conditional chain with scope mapping`

**Acceptance criteria:**
- `bundle exec rspec spec/services/employee_filter_spec.rb` all green
- Filter object accepts `nil` and empty-string params gracefully
- SQL output uses indexed columns (verify with `to_sql` in console)

**Agent prompt template:**
> Implement EmployeeFilter as a Plain Old Ruby Object service in app/services/. Use strict TDD following the commit list in Phase 3 of PLANNING.md. The class takes a scope (default Employee.all) and a params hash, exposes a `call` method that returns a filtered ActiveRecord::Relation. After all greens are committed, do the refactor commit replacing any if/else chains with a hash-based scope mapping for clarity. Run specs after each commit.

---

# PHASE 4 — SalaryInsights Service (TDD)

**Goal:** Service object exposing all aggregation queries. All aggregation done in SQL via `GROUP BY`.

**Inputs:** Phase 2 complete.

**Deliverables:**
- `app/services/salary_insights.rb`
- `app/services/percentile_calculator.rb` (extracted during refactor)
- `spec/services/salary_insights_spec.rb`
- All specs pass

**Public methods:**
```
SalaryInsights.by_country
  → [{country: 'US', min: ..., max: ..., avg: ..., count: ...}, ...]

SalaryInsights.by_job_title_in_country(country:, job_title:)
  → {country:, job_title:, avg:, count:} or nil

SalaryInsights.percentiles_by_country
  → [{country:, p25:, p50:, p75:, p90:}, ...]

SalaryInsights.headcount_by_department
  → [{department:, count:, avg_salary:}, ...]
```

All salary values returned in **cents**. Conversion to display currency happens in the serializer/frontend.

**Commits:**
1. `red: SalaryInsights.by_country returns min, max, avg, count per country`
2. `green: implement by_country with GROUP BY`
3. `red: SalaryInsights.by_country returns empty array when no employees`
4. `green: handle empty dataset`
5. `red: SalaryInsights.by_job_title_in_country returns averages`
6. `green: implement by_job_title_in_country`
7. `red: by_job_title_in_country returns nil for non-existent cohort`
8. `green: handle missing cohort case`
9. `red: SalaryInsights.percentiles_by_country returns p25, p50, p75, p90`
10. `green: implement percentile calculation`
11. `red: percentiles match manually verified values for fixture data`
12. `green: ensure percentile math correctness`
13. `refactor: extract PercentileCalculator helper`
14. `red: SalaryInsights.headcount_by_department returns counts and avg`
15. `green: implement headcount_by_department`

**Acceptance criteria:**
- All specs pass
- No method pulls more than 10k rows into Ruby (verify by reading code)
- Aggregations use SQL `MIN`, `MAX`, `AVG`, `COUNT` directly via ActiveRecord
- Percentile method may pull salary column only (acceptable since SQLite lacks PERCENTILE_CONT)

**Agent prompt template:**
> Implement SalaryInsights service following strict TDD per Phase 4 of PLANNING.md. Use ActiveRecord aggregation methods (`group`, `minimum`, `maximum`, `average`, `count`) — never load full record sets just to compute statistics. For percentiles, since SQLite lacks PERCENTILE_CONT, fetch only the salary_cents column for each country and compute in Ruby; this is acceptable up to 100k rows. Extract the percentile math to a PercentileCalculator helper module during the refactor commit. Each commit should match the listed message exactly.

---

# PHASE 5 — API Controllers (TDD via Request Specs)

**Goal:** REST API endpoints for Employees CRUD and Insights, fully tested via request specs.

**Inputs:** Phases 2, 3, 4 complete.

**Deliverables:**
- `app/controllers/api/v1/employees_controller.rb`
- `app/controllers/api/v1/insights_controller.rb`
- `app/serializers/employee_serializer.rb`
- Routes in `config/routes.rb`
- `spec/requests/api/v1/employees_spec.rb`
- `spec/requests/api/v1/insights_spec.rb`
- All specs pass

**Endpoints:**
```
GET    /api/v1/employees              200 — paginated, filtered
POST   /api/v1/employees              201 | 422
GET    /api/v1/employees/:id          200 | 404
PATCH  /api/v1/employees/:id          200 | 404 | 422
DELETE /api/v1/employees/:id          204 | 404

GET /api/v1/insights/by_country                         200
GET /api/v1/insights/by_job_title?country=&job_title=   200
GET /api/v1/insights/percentiles                        200
GET /api/v1/insights/headcount                          200
```

**Pagination response shape:**
```
{
  "data": [...],
  "meta": { "page": 1, "per_page": 25, "total": 10000, "total_pages": 400 }
}
```

**Commits:**

*Employees CRUD:*
1. `red: GET /employees returns paginated list of employees`
2. `green: implement employees#index with kaminari`
3. `red: GET /employees filters by country query param`
4. `green: integrate EmployeeFilter in index action`
5. `red: POST /employees creates with valid params returns 201`
6. `green: implement employees#create`
7. `red: POST /employees returns 422 with errors on invalid params`
8. `green: handle validation errors in create`
9. `red: GET /employees/:id returns the employee`
10. `green: implement employees#show`
11. `red: GET /employees/:id returns 404 when not found`
12. `green: handle not found in show`
13. `red: PATCH /employees/:id updates with valid params`
14. `green: implement employees#update`
15. `red: PATCH /employees/:id returns 422 on invalid params`
16. `green: handle validation errors in update`
17. `red: DELETE /employees/:id returns 204 and removes record`
18. `green: implement employees#destroy`
19. `refactor: extract strong params and rescue_from for not_found`

*Insights:*
20. `red: GET /insights/by_country returns aggregated stats`
21. `green: implement insights#by_country`
22. `red: GET /insights/by_job_title returns cohort average`
23. `green: implement insights#by_job_title`
24. `red: GET /insights/by_job_title returns 404 for missing cohort`
25. `green: handle missing cohort`
26. `red: GET /insights/percentiles returns percentiles per country`
27. `green: implement insights#percentiles`
28. `red: GET /insights/headcount returns department breakdown`
29. `green: implement insights#headcount`

*Serializer:*
30. `chore: add EmployeeSerializer for consistent response shape`

**Acceptance criteria:**
- All request specs pass
- `curl http://localhost:3000/api/v1/employees` returns valid JSON
- Validation errors return human-readable messages, not just symbolic
- Pagination headers or meta block present on list endpoint
- ApplicationController uses `rescue_from ActiveRecord::RecordNotFound`

**Agent prompt template:**
> Implement API v1 controllers (Employees, Insights) under app/controllers/api/v1/, with namespaced routes. Use strict TDD via request specs per Phase 5 of PLANNING.md. Use the EmployeeFilter and SalaryInsights services from earlier phases — do not duplicate logic in controllers. Keep controllers thin: parse params, call service, render JSON. Use a plain Ruby EmployeeSerializer (no ActiveModelSerializers gem). Pagination meta in the response body, not headers. Each commit must match the plan exactly.

---

# PHASE 6 — Seed Script (TDD + Performance)

**Goal:** Fast, idempotent seed script that creates 10,000 employees in under 3 seconds.

**Inputs:** Phase 2 complete.

**Deliverables:**
- `lib/seed_runner.rb`
- `lib/name_generator.rb`
- `lib/manager_assigner.rb`
- `db/seed_data/first_names.txt` (~100 names)
- `db/seed_data/last_names.txt` (~100 names)
- `db/seeds.rb` (one-liner calling SeedRunner)
- `lib/tasks/benchmark.rake` with seed benchmark task
- `spec/lib/seed_runner_spec.rb`

**Performance target:** 10,000 employees seeded in **< 3 seconds** on a modern laptop.

**Approach:**
- Use `Employee.insert_all!` in batches of 1,000
- Skip ActiveRecord callbacks/validations during insert (acceptable for trusted seed data)
- Two passes: first creates all employees with `manager_id = nil`, second assigns managers (~1 manager per 8 reports)
- Use `Employee.delete_all` (not `destroy_all`) for idempotency

**Commits:**
1. `chore: add first_names.txt and last_names.txt seed data files`
2. `red: SeedRunner creates the requested number of employees`
3. `green: implement SeedRunner with insert_all batching`
4. `red: SeedRunner generates valid employees`
5. `green: ensure generated employees pass validations`
6. `red: SeedRunner uses names from txt files`
7. `green: integrate NameGenerator reading from files`
8. `red: SeedRunner is idempotent (running twice yields same count)`
9. `green: clear existing records before insert`
10. `red: SeedRunner assigns managers in second pass`
11. `green: integrate ManagerAssigner`
12. `refactor: extract NameGenerator and ManagerAssigner into own files`
13. `chore: add seed benchmark rake task`
14. `chore: wire db/seeds.rb to SeedRunner`
15. `docs: add seed performance numbers to PERFORMANCE.md`

**Acceptance criteria:**
- `rails db:seed` completes in under 3 seconds for 10k employees
- `rake benchmark:seed` prints timing
- `Employee.count == 10_000` after seed
- Running seed twice does not create duplicates
- All seeded employees pass `valid?`
- Roughly 1,250 employees have `manager_id` (10k / 8)

**Agent prompt template:**
> Implement SeedRunner under lib/ following strict TDD per Phase 6 of PLANNING.md. Performance is a critical requirement: 10,000 employees must be seeded in under 3 seconds. Use Employee.insert_all! in batches of 1,000 — not Employee.create! in a loop. Read first_names.txt and last_names.txt from db/seed_data/. After all employees are inserted, run a second pass to assign manager_id to ~1 in 8 employees. The seed must be idempotent — Employee.delete_all before insert. Add a benchmark rake task that prints timing. Each commit must match the plan.

---

# PHASE 7 — React Frontend Scaffold

**Goal:** Empty Vite + React + TS app with shadcn, Tailwind, and tooling configured.

**Inputs:** Phase 1 complete (so backend exists to connect to).

**Deliverables:**
- `frontend/` directory with Vite + React 18 + TypeScript
- Tailwind CSS configured
- shadcn/ui initialized with the following components: button, input, table, dialog, form, select, card, badge, toast, skeleton
- TanStack Query, axios, react-router-dom installed
- React Hook Form + Zod + @hookform/resolvers installed
- Recharts installed
- Vitest, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event, jsdom installed and configured
- `npm run dev` serves on `localhost:5173`
- `npm run test` runs Vitest with zero tests, no failures
- ESLint + Prettier configured

**Commits:**
1. `chore: scaffold vite react typescript frontend`
2. `chore: configure tailwind css`
3. `chore: initialize shadcn ui with base components`
4. `chore: add tanstack query, axios, react-router`
5. `chore: add react-hook-form, zod, recharts`
6. `chore: configure vitest with rtl and jsdom`
7. `chore: configure eslint and prettier`

**Acceptance criteria:**
- `npm run dev` boots successfully
- `npm run build` succeeds
- `npm run test` runs (0 tests is fine)
- shadcn `Button` component renders correctly in a smoke test
- Project structure follows the layout in PLANNING.md

**Agent prompt template:**
> In the `frontend/` directory, scaffold a Vite + React 18 + TypeScript project. Configure Tailwind CSS. Initialize shadcn/ui and install these components: button, input, table, dialog, form, select, card, badge, toast, skeleton. Install TanStack Query, axios, react-router-dom, react-hook-form, @hookform/resolvers, zod, recharts. Install vitest, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event, jsdom and configure them. Add ESLint + Prettier with TypeScript-aware rules. Each setup step is a separate commit per the Phase 7 commit list. Verify `npm run dev`, `npm run build`, and `npm run test` all succeed.

---

# PHASE 8 — Frontend Schemas & API Client (TDD)

**Goal:** Pure-logic layer (Zod schemas + typed API client) fully tested before any UI.

**Inputs:** Phase 7 complete.

**Deliverables:**
- `src/features/employees/schema.ts` — Zod schemas matching backend validation
- `src/features/employees/types.ts` — TypeScript types inferred from schemas
- `src/api/client.ts` — Configured axios instance with base URL from env
- `src/api/employees.ts` — Typed CRUD functions
- `src/api/insights.ts` — Typed insight fetchers
- Test files for schemas and API mocks (using MSW or simple axios mocks)
- All tests pass

**Schema fields must match backend exactly.** Catching schema drift early is the point.

**Commits:**
1. `red: EmployeeSchema accepts a valid employee object`
2. `green: define EmployeeSchema with all fields`
3. `red: EmployeeSchema rejects missing first_name`
4. `green: add first_name validation`
5. `red: EmployeeSchema rejects invalid email`
6. `green: add email format validation`
7. `red: EmployeeSchema rejects negative or zero salary`
8. `green: add salary positive validation`
9. `red: EmployeeSchema rejects invalid country code`
10. `green: add ISO country validation`
11. `chore: configure axios client with base URL and error interceptor`
12. `red: employeesApi.list calls correct endpoint with params`
13. `green: implement employeesApi.list`
14. `red: employeesApi.create posts to endpoint and returns created employee`
15. `green: implement employeesApi.create`
16. (similarly for show, update, destroy)
17. `red: insightsApi fetches by_country aggregations`
18. `green: implement insightsApi.byCountry`
19. (similarly for other insight endpoints)

**Acceptance criteria:**
- `npm run test` all green
- Schemas can be used as resolver in react-hook-form (verified in next phase)
- Types are inferred via `z.infer<typeof EmployeeSchema>`
- API client respects `VITE_API_BASE_URL` env var

**Agent prompt template:**
> Implement Zod schemas and typed API client following strict TDD per Phase 8 of PLANNING.md. The schemas must mirror backend validation exactly. Types must be inferred from schemas using `z.infer`. The axios client reads base URL from `import.meta.env.VITE_API_BASE_URL`. Use MSW (mock service worker) for API tests. Each commit must match the plan.

---

# PHASE 9 — Employee List & CRUD UI

**Goal:** Working employee management UI: list with pagination + filters + search, create/edit modals, delete with confirmation.

**Inputs:** Phase 8 complete.

**Deliverables:**
- `src/pages/EmployeesPage.tsx`
- `src/components/employees/EmployeeTable.tsx`
- `src/components/employees/EmployeeForm.tsx` (used for both create and edit)
- `src/components/employees/EmployeeFilters.tsx` (country, job title, search)
- `src/components/employees/DeleteConfirmDialog.tsx`
- `src/features/employees/hooks.ts` (TanStack Query hooks)
- Component tests for each (test-after acceptable here, document in AI_USAGE.md)

**UX requirements:**
- Pagination controls (prev/next + page size selector)
- Search input is debounced (300ms)
- Filter dropdowns populate from data
- Loading skeleton while fetching
- Empty state with CTA when no employees
- Toast on success/error
- Form validation errors displayed inline
- Delete shows confirmation with employee name

**Commits:**
1. `feat: useEmployees query hook`
2. `test: useEmployees calls api and returns data`
3. `feat: EmployeeTable renders rows with shadcn table`
4. `test: EmployeeTable renders employees and pagination`
5. `feat: EmployeeFilters with country, job_title, search`
6. `test: EmployeeFilters propagates changes`
7. `feat: debounced search hook`
8. `feat: EmployeeForm with react-hook-form and zod`
9. `test: EmployeeForm submits valid data and shows errors`
10. `feat: create employee dialog`
11. `feat: edit employee dialog (reuses form)`
12. `feat: delete confirmation dialog`
13. `feat: EmployeesPage assembling all pieces`
14. `feat: toast notifications on mutation success/failure`
15. `feat: loading skeleton and empty state`

**Acceptance criteria:**
- All 5 CRUD operations work end-to-end against the running backend
- Pagination works correctly at 10k seeded rows (no perf issues)
- Filters and search can be combined
- Form validates client-side with Zod before submitting
- Delete asks for confirmation and shows employee name
- Component tests cover happy path for each component

**Agent prompt template:**
> Build the employee management UI per Phase 9 of PLANNING.md. Use shadcn components throughout. The form is shared between create and edit modals. Use TanStack Query for server state with appropriate query invalidation on mutations. Search input must be debounced at 300ms. For component tests, use React Testing Library and write them after each component is built (test-after is acceptable for UI per our AI_USAGE.md note). Each commit should match the plan.

---

# PHASE 10 — Insights Dashboard

**Goal:** Insights page with all aggregation views and one Recharts visualization.

**Inputs:** Phase 9 complete (or at minimum Phase 8).

**Deliverables:**
- `src/pages/InsightsPage.tsx`
- `src/components/insights/CountryStatsCard.tsx` — sortable table of min/max/avg/count per country
- `src/components/insights/JobTitleLookup.tsx` — country dropdown + job title dropdown → shows avg salary for that cohort
- `src/components/insights/PercentileChart.tsx` — Recharts box plot or grouped bar of p25/p50/p75/p90 per country
- `src/components/insights/HeadcountByDepartment.tsx` — bar chart of headcount + avg salary per department
- `src/features/insights/hooks.ts`
- Component tests

**Commits:**
1. `feat: useCountryStats query hook`
2. `test: useCountryStats fetches aggregations`
3. `feat: CountryStatsCard with sortable table`
4. `test: CountryStatsCard sorts and displays correctly`
5. `feat: JobTitleLookup with country and job_title selectors`
6. `test: JobTitleLookup fetches and displays cohort average`
7. `feat: PercentileChart using recharts`
8. `feat: HeadcountByDepartment bar chart`
9. `feat: InsightsPage assembling dashboard`
10. `feat: loading and error states for insights`

**Acceptance criteria:**
- Each metric matches what the backend service returns (verify by hitting backend directly)
- Charts render at 10k seeded employees without lag
- Currency formatting consistent across all displays
- Empty states handled (e.g., country with no employees)

**Agent prompt template:**
> Build the Insights dashboard per Phase 10 of PLANNING.md. Use Recharts for visualizations. The PercentileChart should clearly communicate distribution shape (a grouped bar with bars for p25/p50/p75/p90 per country is fine). All currency values formatted with Intl.NumberFormat. Each commit matches the plan.

---

# PHASE 11 — App Shell, Routing, Polish

**Goal:** Glue everything together with navigation and final polish.

**Inputs:** Phases 9 and 10 complete.

**Deliverables:**
- `src/App.tsx` with React Router routes
- Navigation header with links to Employees and Insights
- Global error boundary
- 404 page
- Light/dark mode toggle (shadcn provides this)
- Favicon and proper page title

**Commits:**
1. `feat: app shell with header navigation`
2. `feat: react-router routes for employees and insights`
3. `feat: global error boundary`
4. `feat: 404 page`
5. `feat: dark mode toggle`
6. `chore: add favicon and update page title`
7. `chore: configure VITE_API_BASE_URL via .env.example`

**Acceptance criteria:**
- Navigating between Employees and Insights does not refetch already-cached data
- Error boundary catches render errors and shows friendly message
- App works in both light and dark mode
- `.env.example` documents required env vars

---

# PHASE 12 — Documentation

**Goal:** Documentation that demonstrates thinking, not just describes what was built.

**Inputs:** Phases 0–11 complete.

**Deliverables:**

`README.md` (rewrite from initial stub):
- Project overview (3 sentences)
- Tech stack table
- Setup instructions (backend + frontend, copy-paste-able)
- How to seed
- How to run all tests
- Screenshots (3–5 images)
- Link to demo video
- Link to each doc in `docs/`

`docs/ARCHITECTURE.md`:
- Mermaid diagram of system
- Why API mode + separate frontend
- Service object pattern explanation
- Why SQLite for this exercise; what changes at scale
- Index strategy

`docs/TRADEOFFS.md`:
- SQLite vs Postgres
- Server-side vs client-side aggregation
- Why no auth (and what we'd add for production)
- Floats vs integer cents
- `insert_all` vs `create!` for seeding
- TDD on UI: pure logic yes, components test-after, why
- What we cut and why

`docs/AI_USAGE.md`:
- Tools used (Claude, Cursor, etc.)
- What AI was used for
- What AI was deliberately NOT used for (e.g., generating tests after impl)
- 3+ specific examples of AI suggestions you rejected, with reasoning
- How AI fit into TDD discipline
- Reflection: what worked, what didn't

`docs/PERFORMANCE.md`:
- Seed benchmark numbers (naive vs batched)
- Query plan analysis for the key aggregation
- Index strategy and why
- N+1 prevention notes
- What changes at 1M employees

**Commits:**
1. `docs: rewrite README with full setup and usage`
2. `docs: add ARCHITECTURE.md with system diagram`
3. `docs: add TRADEOFFS.md`
4. `docs: add AI_USAGE.md with rejected suggestions and reasoning`
5. `docs: add PERFORMANCE.md with benchmarks`
6. `docs: add screenshots to README`

**Acceptance criteria:**
- A reviewer can clone and run the project in under 5 minutes using only the README
- Each doc is concise (1–2 pages each, not 10)
- `AI_USAGE.md` has concrete examples — not generic platitudes
- Mermaid diagram renders on GitHub

---

# PHASE 13 — Demo Video & Final Submission

**Goal:** 2–3 minute Loom demo and final submission.

**Deliverables:**
- Loom (or similar) video, unlisted/public link
- Link added to README
- Final review of git log
- Final review of `bundle exec rspec` and `npm run test` — all green
- Final review of `bundle exec rubocop` — clean

**Video script (2:30 max):**
1. (0:00–0:15) "Hi, here's my submission for the Incubyte salary management assessment."
2. (0:15–0:30) Show repo, scroll through `git log --oneline` — point at the red/green/refactor rhythm
3. (0:30–0:50) Show README, run setup commands, run seed, point at timing
4. (0:50–1:10) Run backend tests, then frontend tests — both green
5. (1:10–1:50) Demo the app: list, filter, search, create, edit, delete
6. (1:50–2:20) Show Insights dashboard — country stats, job title lookup, percentiles, headcount
7. (2:20–2:30) Open `AI_USAGE.md` briefly, end with "Thanks for reviewing."

**Commits:**
1. `docs: add demo video link to README`

**Final submission email checklist:**
- Public repo URL
- All tests green
- Demo video linked in README
- All four docs present in `docs/`
- `git log --oneline` shows TDD rhythm

---

# Phase Dependency Graph

```
Phase 0 (repo)
   └─> Phase 1 (rails scaffold)
         ├─> Phase 2 (employee model)
         │     ├─> Phase 3 (filter)
         │     ├─> Phase 4 (insights)
         │     └─> Phase 6 (seed)
         │
         └─> Phase 5 (api controllers) [needs 2,3,4]

Phase 1 (rails) parallel-safe with → Phase 7 (frontend scaffold)
   └─> Phase 8 (schemas + api client)
         └─> Phase 9 (employee UI)  [needs backend running]
               └─> Phase 10 (insights UI)
                     └─> Phase 11 (shell + polish)
                           └─> Phase 12 (docs)
                                 └─> Phase 13 (demo + submit)
```

Realistic ordering: 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13

---

# How to feed each phase to an agent

For each phase, the prompt to your coding agent should be:

```
Read PLANNING.md in the repo root.
Implement Phase N exactly as specified.
Constraints:
1. Follow the commit list in order. One commit per listed item.
2. For TDD phases (red/green/refactor), write the failing test
   first, commit, then implement minimally, commit, then refactor.
3. Run all tests after each commit. Do not proceed if any are failing.
4. Do not modify files outside the scope of this phase.
5. When done, output the git log for this phase and confirm all
   acceptance criteria are met.

Begin Phase N.
```

That's the full plan. Every phase is self-contained, every commit is named, every acceptance criterion is testable.

Save this as `PLANNING.md` and you can hand it phase by phase to any agent. Want me to refine any specific phase further before you start?