# Performance notes

## Seeding (`SeedRunner`)

- **Strategy**: `Employee.delete_all` keeps runs idempotent, then `Employee.insert_all!` in batches of **1,000** rows (trusted data; validations skipped for speed). Names come from `db/seed_data/*.txt` via `NameGenerator`. A second pass bulk-updates **`manager_id`** for roughly **one in eight** rows (`ManagerAssigner`), using batched `UPDATE … CASE`.
- **Target**: fewer than **3 seconds** wall time for **10,000** employees on a modern laptop.
- **Sample benchmark** (`cd backend && bundle exec rake benchmark:seed SEED_COUNT=10000` on one local run):

  | Metric        | Approx value |
  |---------------|---------------|
  | Wall time     | **~2.5 s**    |
  | Resulting rows| 10_000       |
  | Rows with manager | ~1_250 (every 8th position from index 7) |

Compare to looping `Employee.create!` for 10k rows: thousands of INSERT and validation passes would typically push runtimes far beyond the bulk path.

## Aggregation queries (`SalaryInsights`)

- Country and department aggregates use **`GROUP BY`** with **`MIN` / `MAX` / `AVG` / `COUNT`** so the database does the work instead of Ruby.
- Percentiles load only **`salary_cents`** per country because SQLite lacks `PERCENTILE_CONT`; math runs in Ruby on one column (`PercentileCalculator`).

## Indexes (employees)

Indexed columns relevant to filtering and lookups: **`country`**, **`email`** (unique), **`[country, job_title]`**, **`department`**, **`manager_id`**, **`full_name`**. Filter and LIKE search stay on indexed or selective columns where possible.

## At much larger scale (e.g. 1 million employees)

- Move from SQLite to Postgres (or similar) with connection pooling and server-side parallelism.
- Keep bulk inserts batched; consider **COPY** / bulk load for initial data.
- Revisit percentile strategy (native window functions).
- Tune pagination defaults and caching for hot aggregates.
