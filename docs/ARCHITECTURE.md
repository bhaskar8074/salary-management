# Architecture

## System overview

```mermaid
flowchart LR
  subgraph client ["Browser"]
    SPA["React SPA\n(Vite + TS)"]
  end
  subgraph api ["Rails API"]
    C1["EmployeesController"]
    C2["InsightsController"]
    F["EmployeeFilter"]
    S["SalaryInsights"]
    DB["(SQLite)"]
  end
  SPA -->|"axios / JSON\n/api/v1/*"| C1
  SPA --> C2
  C1 --> F
  C1 --> DB
  C2 --> S
  S --> DB
```

## Why API mode + separate frontend

- **Clear contract**: JSON schemas + Open-shaped responses keep server and client evolvable independently.
- **Deployment flexibility**: API could serve mobile or another client later without rewriting domain logic.
- **Frontend tooling**: Vite, React 18, and TanStack Query fit interactive tables and dashboards better than classic Rails views for this exercise.

## Service object pattern

Heavy lifting lives outside controllers:

- **`EmployeeFilter`** — applies whitelisted params (`country`, `job_title`, `department`, `search`) to an `ActiveRecord::Relation`.
- **`SalaryInsights`** — country rollups, cohort averages, percentiles, department headcount; keeps controllers thin.
- **`SeedRunner`**, **`NameGenerator`**, **`ManagerAssigner`** — bulk seed with `insert_all!` and a second pass for managers.

Controllers validate HTTP concerns; services stay easy to unit test.

## SQLite for this exercise

- **Pros**: zero setup, single file, fast iteration for reviewers.
- **At scale**: move to **Postgres** (or similar): better concurrency, richer SQL (window functions for percentiles), replication, and operational tooling.

## Index strategy (employees)

Indexes match access paths:

- **`email`** — unique lookups and uniqueness validation.
- **`country`**, **`department`** — filter facets and `GROUP BY` paths.
- **`[country, job_title]`** — cohort lookup `WHERE country AND job_title`.
- **`full_name`** — supports search patterns that hit name columns.
- **`manager_id`** — self-referential hierarchy and nullifying deletes.

See `backend/db/schema.rb` for the authoritative list.
