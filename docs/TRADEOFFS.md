# Tradeoffs

## SQLite vs Postgres

**Chosen:** SQLite for the assignment — simplest clone-and-run story.

**Tradeoff:** Fewer concurrent writers, no native `PERCENTILE_CONT` (percentiles computed in Ruby per country after loading sorted salaries). **Postgres** would give window functions, better parallelism, and production-grade ops.

## Server-side vs client-side aggregation

**Chosen:** Aggregations in **`SalaryInsights`** via SQL `GROUP BY` / `AVG` / `MIN` / `MAX` / `COUNT`.

**Tradeoff:** Extra round trips vs pushing everything into one mega-endpoint; benefit is cacheable, debuggable endpoints that match UI sections. The SPA never recomputes country totals from 10k rows.

## No authentication

**Chosen:** Open API for the exercise.

**Production:** Add **OAuth2/OIDC** or **session + CSRF** for browser apps, rate limiting, and authorization per tenant/role. Salary endpoints would be **least-privilege** and audited.

## Floats vs integer cents

**Chosen:** **`salary_cents`** as integers end-to-end (DB, JSON, Zod).

**Tradeoff:** Slightly more awkward display math on the client (divide by 100). Benefit: no binary floating-point drift on money.

## `insert_all!` vs `create!` for seeding

**Chosen:** **`Employee.insert_all!`** in batches for ~10k rows.

**Tradeoff:** Skips per-row validations/callbacks during insert (acceptable for trusted generator output). **`create!`** in a loop would be correct but far slower.

## TDD scope on the UI

**Chosen:** Strict TDD for **schemas and API client**; **test-after** RTL tests for heavier UI with mocks.

**Why:** Keeps deterministic logic locked early; component tests focus on regressions and accessibility without blocking iteration on layout.

## What we cut

- Org chart / reporting lines UI beyond `manager_id` on the record.
- Real SSO, audit logs, and export pipelines.
- Full MSW-based integration suite (axios mocks kept tests fast and simple).
