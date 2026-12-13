# Supabase Module Conventions (Data Layer)

How to wire a feature to Supabase **cleanly** — one reusable client per side
(browser, server), one queries file and one actions file per feature, a
snake_case ↔ camelCase boundary, and the screen owning all UX. Reference:
`lib/supabase/client.js`, `lib/supabase/server.js` and
`lib/supabase/projects.js` (the shared-project read, tested in
`tests/projects.test.mjs`).

This doc covers the *data* layer only. For schema changes see
**`MIGRATION_CONVENTIONS.md`**; for screens/registry/UI craft see
`MODULE_CONVENTIONS.md` and `crafting.md`. The feature layout is ported from
**geiger-flow** (`features/<module>/*`).

---

## 0. The principle

> **Build the Supabase client once, in one place, and import it everywhere.**

Never call `createBrowserClient(...)` or `createServerClient(...)` inside a
screen, a query or an action. There is exactly **one** browser factory
(`createClient()` in `lib/supabase/client.js`) and **one** server factory
(`createServerSupabase()` in `lib/supabase/server.js`). If a detail of the
client changes (cookies, schema, activity tracking), it changes in one file.

---

## 1. Schemas — one per product (NOT everything in `public`)

The Supabase project is shared across the whole Geiger suite, so each product
gets its **own Postgres schema**. **This product's schema is `trust`.** Everywhere
this doc writes `<schema>`, substitute `trust` — the authoritative value is
`PRODUCT_SCHEMA` in `lib/workspace/model.mjs` and `schema` in
`geiger-orm.config.mjs`.

| Product | Schema | | Product | Schema |
|---|---|---|---|---|
| Geiger Notes | `notes` | | Geiger Content | `content` |
| Geiger Flow | `flow` | | Geiger Campaign | `campaign` |
| Geiger Assets | `assets` | | Geiger Grey | `grey` |
| Geiger Forms | `forms` | | Geiger Docs | `docs` |
| Geiger Events | `events` | | Geiger Property | `property` |
| Geiger HOA | `hoa` | | Geiger Trust | `trust` |

**Only genuinely cross-product tables stay in `public`** — `projects`,
`organization_users`, `roles` and the other suite-owned tables. They belong to
the parent suite (geiger-dash); this app **reads** them and never writes them.
Everything Geiger Trust owns lives in `trust`. Inside a dedicated schema a table
prefix is redundant: name tables plainly (`trust.domains`, `trust.dmarc_reports`).

**Schema exposure is a deploy step.** PostgREST only serves schemas listed in the
authenticator's `pgrst.db_schemas`. Add `trust` there (and reload PostgREST) before
the first product table ships; until then `.from()` calls against `trust` fail
with a "schema must be one of" error.

### What this changes

- **SQL:** open with `create schema if not exists trust;` and qualify every
  object — `create table if not exists trust.<table> (...)`. `created_by` is a
  plain `uuid`; project-scope with `project_id uuid references public.projects(id)`.
- **Clients:** both factories set `db: { schema: "trust" }`, so
  `client.from("<table>")` resolves inside `trust` with no prefix in the string.
- **Shared tables** are read with `client.schema("public").from("projects")`.

---

## 2. Where things go

| Concern | Location | Naming |
|---|---|---|
| Browser client (cookies + activity tracking) | `lib/supabase/client.js` | `createClient()`, `isSupabaseConfigured()` |
| Server client (Server Components, Server Actions) | `lib/supabase/server.js` | `createServerSupabase()` |
| Session subscription | `lib/supabase/session.js` | `subscribeToSession(client, onChange)` |
| Shared project + membership read | `lib/supabase/projects.js` | `listAccessibleProjects(client, userId)` |
| Feature reads | `features/<feature>/queries.js` | `list*`, `get*`, `normalize*` |
| Feature writes | `features/<feature>/actions.js` | `"use server"`; `create*`, `update*`, `softDelete*`, `toRow` |
| SQL schema / policies | `supabase/migrations/<version>_<name>.sql` | `@up`/`@down`, idempotent — see `MIGRATION_CONVENTIONS.md` |
| Re-runnable data | `supabase/seeds/**.sql` | idempotent inserts, never ledgered |
| Migration runner | `@geiger/orm` (`pnpm db:push`) | ledgered in `trust.geiger_migrations` |

Files use snake_case names; React components are PascalCase; all imports use the
`@/` root alias.

---

## 3. The clients

```js
// lib/supabase/client.js (browser)
export function createClient() {
  if (!isSupabaseConfigured()) return null;
  return createBrowserClient(url, anonKey, {
    db: { schema: PRODUCT_SCHEMA },          // "trust"
    global: { fetch: trackSupabaseFetch },   // topbar activity line
    cookieOptions: suiteCookieOptions(...),  // same cookie as geiger-dash
  });
}

// lib/supabase/server.js (server only)
export async function createServerSupabase() {
  // same URL/key/schema/cookie options; reads cookies via `await cookies()`
}
```

Rules: keep these files **tiny** — one job each. Anything feature-specific
belongs in that feature's `queries.js`/`actions.js`. Both factories return
`null` when the Supabase env is missing; callers treat `null` as "no database"
and render an empty or unconfigured state.

The session is **inherited**: the parent suite (geiger-dash) signs users in and
refreshes the cookie; this app only reads it. There is no login, sign-up or
session-refresh proxy here.

---

## 4. Queries (`features/<feature>/queries.js`)

One file per feature; the **only** place that reads that feature's tables.

### Shape

1. **A header comment** naming the tables it reads.
2. **`normalize<Entity>(row)`** — DB row (snake_case) → camelCase view model.
   Returns `null` for a missing row. Spreads any `metadata` jsonb keys onto the
   view model so they read as first-class fields.
3. **Read functions** — `list*`, `get*`, each taking the client first:
   `listDomains(client, projectId)`.

### Rules

- **Client in, data out.** Accept the client as a parameter (a Server Component
  passes `await createServerSupabase()`, a client screen passes `createClient()`,
  a test passes a fixture). Return `[]` when the client is `null`.
- **Throw on a failed read** (`if (error) throw new Error(error.message)`). The
  screen or route `error.js` decides what to show. A failure is never an empty
  list and never a permission.
- **Soft delete:** `list*`/`get*` filter `.is("deleted_at", null)`.
- **Map at the boundary.** Never leak raw rows to components.

```js
// features/domains/queries.js — reads trust.domains
const TABLE = "domains";

export function normalizeDomain(row) {
  if (!row) return null;
  const meta = row.metadata && typeof row.metadata === "object" ? row.metadata : {};
  return {
    id: row.id,
    projectId: row.project_id ?? null,
    name: row.name ?? "",
    status: row.status ?? "active",
    createdAt: row.created_at ?? null,
    ...meta,
  };
}

export async function listDomains(client, projectId) {
  if (!client || !projectId) return [];
  const { data, error } = await client.from(TABLE).select("*")
    .eq("project_id", projectId).is("deleted_at", null)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []).map(normalizeDomain);
}
```

---

## 5. Actions (`features/<feature>/actions.js`)

Server Actions for every mutation. The file starts with `"use server"`, and
each action:

1. gets `const client = await createServerSupabase()` (returns a failure when
   `null`),
2. validates its input and **re-checks the actor's permission** — UI gating is
   advisory,
3. writes through `toRow(input)`, honouring a caller-supplied `id` so the
   optimistic row and the inserted row share a UUID,
4. returns a plain result object (`{ ok: true, domain }` / `{ ok: false, error }`)
   — never throws to the client, never toasts.

```js
"use server";
import { createServerSupabase } from "@/lib/supabase/server";
import { normalizeDomain } from "./queries";

function toRow(input) {
  const row = {};
  const map = { name: "name", status: "status", projectId: "project_id" };
  for (const [key, col] of Object.entries(map)) if (key in input) row[col] = input[key];
  return row;
}

export async function createDomain(input) {
  const client = await createServerSupabase();
  if (!client) return { ok: false, error: "Supabase is not configured." };
  const payload = toRow(input);
  if (input.id) payload.id = input.id;
  const { data, error } = await client.from("domains").insert(payload).select("*").single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, domain: normalizeDomain(data) };
}
```

---

## 6. The metadata expansion bag

Product tables carry `metadata jsonb not null default '{}'::jsonb`. Store new,
not-yet-promoted attributes there so a feature grows without a migration.
`normalize*` spreads the bag onto the view model; `toRow` folds known keys back.
Promote a field to a real column once it needs indexing, constraints, or its
own RLS.

---

## 7. SQL & migrations

Owned by **`MIGRATION_CONVENTIONS.md`** — read it before writing any DDL. In
short: one change = one new file scaffolded with `pnpm db:new`, `@up` + `@down`,
applied with `pnpm db:push`, ledgered in `trust.geiger_migrations`; never edit an
applied migration; qualify every object with `trust.`; standard columns (`id`,
`metadata`, `created_by`, `created_at`, `updated_at`, `deleted_at`); RLS on with
policies scoped to project membership — this product holds customers' domain
inventory and email-sender data, so there is **no demo-open policy** here.

---

## 8. The screen's half of the contract

Queries and actions never toast. The **screen** renders loading → rows / empty /
error, and owns optimistic state:

```js
const optimistic = { ...draft, id: crypto.randomUUID() };
setDomains((prev) => [optimistic, ...prev]);
const result = await createDomain({ ...optimistic, projectId: project.id });
if (result.ok) {
  setDomains((prev) => prev.map((u) => (u.id === optimistic.id ? result.domain : u)));
  toast.success("Domain added");
} else {
  setDomains((prev) => prev.filter((u) => u.id !== optimistic.id));
  toast.error("Couldn't save the domain.");
}
```

There is no sample-data fallback — an unconfigured or empty database renders the
empty state.

---

## 9. New-feature checklist

1. **SQL:** `pnpm db:new -- <name> --template table`; table in `trust`, standard
   columns, `project_id` FK, `updated_at` trigger, RLS scoped to membership,
   `@down`. Full rules: `MIGRATION_CONVENTIONS.md`.
2. **Queries:** `features/<feature>/queries.js` — client-first `list*`/`get*`,
   `normalize*`, throw on error, filter soft-deleted rows. Add a node test with a
   fixture client.
3. **Actions:** `features/<feature>/actions.js` — `"use server"`,
   `createServerSupabase()`, permission re-check, `toRow`, plain result objects.
4. **Screen:** fetch through the query, render camelCase view models, own toasts
   and optimistic state. `pnpm lint` and `pnpm test` clean.
