# Performance

## Seeding (`SeedRunner`)

- **Strategy**: `Employee.delete_all` for idempotency, then **`Employee.insert_all!`** in batches of **1,000** (trusted generator data). **`NameGenerator`** reads fixed word lists; **`ManagerAssigner`** runs a second batched pass for ~**1 manager per 8** employees.
- **Target**: **&lt; 3 seconds** wall clock for **10,000** employees on a typical laptop.

### Benchmark (sample)

Run:

```bash
cd backend && bundle exec rake benchmark:seed SEED_COUNT=10000
```

| Metric | Approx |
|--------|--------|
| Wall time | **~2.5 s** (local sample) |
| Rows | 10_000 |
| Rows with `manager_id` | ~1_250 |

**Naive alternative:** looping **`Employee.create!`** — thousands of INSERT round-trips plus validations — typically **orders of magnitude slower** than bulk insert.

## Aggregation queries (`SalaryInsights`)

- **Country / department**: single-query **`GROUP BY`** with aggregates (`MIN`, `MAX`, `AVG`, `COUNT`) — DB does the heavy work.
- **Percentiles**: SQLite has no **`PERCENTILE_CONT`**; implementation loads **`salary_cents`** per country (sorted) and computes percentiles in **`PercentileCalculator`** — acceptable at 10k rows, worth revisiting at millions.

### Query plan (SQLite)

For rollups similar to `by_country`, **`EXPLAIN QUERY PLAN`** on the grouped relation should show use of the **`country`** index where filtering applies. Exact output depends on SQLite version; re-run locally after schema changes:

```bash
cd backend && bin/rails runner "
rel = Employee.group(:country).select('country', 'MIN(salary_cents)', 'MAX(salary_cents)', 'AVG(salary_cents)', 'COUNT(*)')
puts ActiveRecord::Base.connection.execute(\"EXPLAIN QUERY PLAN #{rel.to_sql}\").map(&:to_h)
"
```

## Indexes (`employees`)

Aligned with filters and insights:

- **`index_employees_on_country`**
- **`index_employees_on_country_and_job_title`**
- **`index_employees_on_department`**
- **`index_employees_on_email`** (unique)
- **`index_employees_on_full_name`**
- **`index_employees_on_manager_id`**

## N+1 prevention

- **Index JSON**: serializers map over **already-loaded** collections; list endpoint uses **one query + pagination**, not per-row `Employee.find`.
- **Insights**: aggregation methods use **relation-level** `group` / `pluck` — no Ruby loop firing queries per employee row for country summaries.

## At ~1M employees

- Move to **Postgres**: connection pooling, parallel queries, native percentiles.
- **Bulk load** (`COPY`) or larger **`insert_all!`** batches for initial imports.
- **Materialized views** or cached aggregate tables for hot dashboards if API latency matters.
- **Partitioning** by country or shard key if regulatory boundaries require it.
