# AI usage

## Tools

Primary: **Cursor** (agent + editor), **Composer-class models** for implementation and refactors. No separate hosted CI agent.

## What AI was used for

- **Scaffolding**: Vite + React + Tailwind + shadcn-style primitives, TanStack Query wiring.
- **Vertical slices**: Employee CRUD UI, insights dashboard, facets endpoint when job-title dropdown data skew was diagnosed.
- **Documentation**: First drafts of architecture/tradeoffs copy, tightened manually for accuracy.
- **Debugging**: Vitest + Vite toolchain pinning when native binding errors appeared on bleeding-edge Vite.

## What AI was deliberately *not* used for

- **Replacing human review of migrations or schema** — migrations were kept minimal and reviewed for index alignment with filters.
- **Blindly committing generated secrets** — `.env` and keys stay gitignored.
- **Skipping failing tests** — fixes were applied until `rspec` / `vitest run` were green before moving on.

## Rejected AI suggestions (examples)

1. **“Use MSW everywhere for API tests.”**  
   **Rejected:** The codebase already used focused **axios mocks** in Vitest; introducing MSW for every suite added setup overhead without improving confidence on the thin client wrapper. MSW remains a devDependency if we expand integration tests later.

2. **“Bump to latest Vite 8 immediately.”**  
   **Rejected:** That toolchain surfaced **native binding / rolldown** errors in Vitest. We **pinned Vite 5 + Vitest 1.6** until the ecosystem stabilized — shipping green CI beat chasing the newest major.

3. **“Store salary as decimal dollars in the database for simpler charts.”**  
   **Rejected:** **Integer cents** match Rails conventions and eliminate float rounding bugs; formatting stays a presentation concern (`Intl.NumberFormat`).

4. **“Collapse frontend and backend into a single Docker Compose dev stack in-repo.”**  
   **Rejected:** The assignment prioritized **fast local `rails s` + `npm run dev`**; only a production-oriented backend Dockerfile exists. Compose can be added later without changing the app split.

5. **“Auto-generate Phase 12 docs only from code without tradeoff narrative.”**  
   **Rejected:** Phase 12 explicitly asked for **thinking**, not a dump of file paths — so docs include rationale (SQLite, cents, seed strategy) reviewers can argue with.

## How AI fit TDD discipline

- **Red-green** on pure logic (Zod schemas, API client behavior) before building large UI surfaces.
- UI tests added **after** components stabilized to avoid brittle tests during rapid layout iterations.

## Reflection

**Worked well:** Fast iteration on repetitive UI (tables, dialogs), consistent TypeScript types from Zod, and diagnosing Vitest/Vite mismatches.

**Harder:** Getting Base UI select semantics right with sentinel values for “All”; fixing **biased job-title samples** required a real **`/employees/facets`** endpoint instead of guessing from page 1 of `index`.
