# Module Conventions (Screen ↔ Suite)

How to build a workspace screen (navigation, data, UI, permissions) so it matches
the rest of the app and the suite. Reference implementation: the **overview**
feature (`features/overview/`) and the shared kit (`@geiger/ui/screen-kit` plus
`components/internal/shared`).

> **Product:** Geiger Trust · **schema:** `trust` · **base path:** `/trust` in
> production · **permission prefix:** `trust.`

## Where things go

| Concern | Location | Naming |
|---|---|---|
| Feature folder | `features/<feature>/` | one folder per feature (`overview`, `domains`, `checks`…) |
| Workspace screen | `features/<feature>/components/<name>_screen.jsx` | snake_case file, `*Screen` export |
| Feature-only UI | `features/<feature>/components/*.jsx` | snake_case files, PascalCase components |
| Reads | `features/<feature>/queries.js` | `list*`, `get*By*` — take a Supabase client |
| Writes | `features/<feature>/actions.js` | `"use server"` Server Actions: `create*`, `update*`, `softDelete*` |
| Helpers, lookups, copy | `features/<feature>/utils.js` | pure (no JSX), `*_MAP`, `*_FILTER_OPTIONS`, formatters, `normalize*`/`toRow` |
| Screen registry | `lib/workspace/screens.mjs` | `SECTIONS`, `SECTION_TITLES`, `SCREENS` URL patterns |
| Screen ↔ component wiring | `components/internal/screens/registry.jsx` | `screens` map keyed by registry screen key |
| Sidebar nav entries | `components/internal/sidebar/sidebar_nav.jsx` | leaf `path`, `section`, `screens` |
| Shared screen primitives | `@geiger/ui/screen-kit` (suite library) | `ScreenHeader`, `StatsBar`, `DataTable`… |
| Page-width wrappers | `components/internal/shared/screen_wrappers.jsx` | `MainScreenWrapper`, `SecondaryScreenWrapper` |
| shadcn primitives | `@geiger/ui/*` (shared suite library) | `import { Button } from "@geiger/ui/button"` |
| Permissions catalog | `geiger-rbac.config.js` | `trust.<section>.view`, later `trust.<resource>.<action>` |
| Supabase clients | `lib/supabase/client.js` (browser), `lib/supabase/server.js` (server) | `createClient()`, `createServerSupabase()` |
| Shared project + membership | `lib/supabase/projects.js` | `listAccessibleProjects(client, userId)` |
| SQL (when persisted) | `supabase/migrations/<version>_<name>.sql` | `trust.<table>`, idempotent + self-contained DDL |
| Migrations | `@geiger/orm` (`pnpm db:push`) | timestamped `@up`/`@down` SQL, ledgered in `trust.geiger_migrations` — see `MIGRATION_CONVENTIONS.md` |
| Re-runnable data | `supabase/seeds/**.sql` | idempotent inserts, `pnpm db:seed`, never ledgered |
| Environment | `.env.local` (from `.env.example`) | `NEXT_PUBLIC_SUPABASE_URL`/`_ANON_KEY` (runtime), `STRING_URI` (migrations, server-only) |

Screen files use snake_case names; React components are PascalCase; permission
keys are dot-namespaced (`trust.overview.view`, `trust.domain.update`). All imports
use the `@/` root alias.

## Screens & navigation

- A screen is a `"use client"` component exporting a named `*Screen` (and a
  matching default). It renders inside a width wrapper — `MainScreenWrapper` for
  primary list/overview screens, `SecondaryScreenWrapper` for narrower
  detail/settings screens.
- **Wire it through the registry, never by ad-hoc routing.** Every workspace URL
  is `/project/:projectId/<path>` and resolves through `resolveScreen()` in
  `lib/workspace/screens.mjs`:
  1. add the section to `SECTIONS` and `SECTION_TITLES` (this also creates its
     `trust.<section>.view` permission),
  2. add its URL pattern(s) to `SCREENS` (`:name` segments become `params`),
  3. map the screen key to the component in `components/internal/screens/registry.jsx`,
  4. add the leaf to `workspaceNav` in `sidebar_nav.jsx`.
- **The sidebar lists only screens that exist.** No "coming soon" entries, no
  placeholder screens. Planned work is described on the Overview, not in the nav.
- Unknown URLs resolve to `null` and render not-found — never silently fall back
  to the overview.
- **Per-entity features are editor sections, not top-level screens.** A domain's
  checks, DMARC senders or alerts live as sections of the domain detail, reached
  from the list, not as their own registry entries.
- A list screen opens its detail through a nested registry pattern
  (`domains/:domainId`) so a refresh or deep link stays on it.

## Data layer

Screens are **data-layer-first**: the feature's `queries.js` is the single
source of truth for rows. **Do not seed screen state from a static in-file
array** and **do not keep mock row data in a component file**.

- **Reads** live in `features/<feature>/queries.js`. A query takes the Supabase
  client as its first argument (`listDomains(client, projectId)`), so the same
  function serves a Server Component (`await createServerSupabase()`) and a
  client screen (`createClient()`) and can be unit-tested with a fixture client.
- **Writes** live in `features/<feature>/actions.js` as Server Actions
  (`"use server"`), calling `createServerSupabase()` so RLS runs as the signed-in
  suite user. Never write from an API route when a Server Action will do.
- The registry passes the verified `project` and `user` to every screen as
  props; feature components receive data as props rather than reaching into
  contexts or clients themselves.
- Keep only **constants** in the feature's `utils.js` — status/type `*_MAP`
  lookups, `*_FILTER_OPTIONS`, formatters and `normalize*`/`toRow` mappers.
  These are config, not data.
- Derive everything else with `useMemo` over the fetched rows — filtered lists,
  KPI stats, grouped views — keyed on `(rows, search, filters)`.
- Mutations are **optimistic**: update local state immediately, persist through
  the Server Action, and `toast.error` + reconcile only if the write fails. Mint
  a real UUID up front (`crypto.randomUUID()`) for the optimistic row so it
  matches the inserted DB row.
- The DB is snake_case; the UI is camelCase — map at the query/action boundary.

## Persistence (Supabase)

See **`SUPABASE_CONVENTIONS.md`** for the full data-layer playbook (clients,
`normalize`/`toRow`, RLS, metadata bag) and **`MIGRATION_CONVENTIONS.md`** for
schema changes. The screen-side summary:

### Three clients, three paths

- **Browser:** `createClient()` from `@/lib/supabase/client` — the anon client
  on the parent suite's cookie session, defaulting to the `trust` schema, with
  `fetch` wrapped for the topbar activity line. It returns `null` when the
  Supabase env is missing; callers degrade to an empty state, never crash.
- **Server (Server Components, Server Actions):** `createServerSupabase()` from
  `@/lib/supabase/server` — same cookies, same schema, RLS enforced as the user.
  There is no service-role client in the foundation; add one only for a
  server-only job that genuinely needs it, never in a user request path.
- **Migrations (Node):** `@geiger/orm` connects over `STRING_URI` (direct
  Postgres, **server-only**, never `NEXT_PUBLIC_`). The Supabase project is
  **shared across the suite**, so this app keeps its ledger in its own schema.

### Query/action shape

- A `TABLE` const per file; a guard when the client is `null`.
- `normalize<Entity>(row)` maps snake → camel, **defaults every field**, and
  spreads the `metadata` bag last so promoted keys surface as first-class fields.
- `toRow(input)` maps camel → snake and **emits a column only when its key is
  present in `input`**, so one `update*` serves both a full save and a
  single-field inline edit.
- Shared suite tables (`public.projects`, `public.organization_users`) are read
  with `client.schema("public")` and are **never written** by this app.
- **Errors are not empty results.** A failed read throws (or returns an error the
  screen renders as `ErrorState`); it must never turn into an empty list or,
  worse, into granted access.

## Permissions (RBAC)

UI gating hides nav and controls; data is secured by RLS and by Server Actions
re-checking the actor.

- The catalog lives in `geiger-rbac.config.js` (`@geiger/rbac`). The foundation
  is **read-only**: one `trust.<section>.view` key per section, granted to every
  inherited role. Write keys (`trust.domain.update`, `trust.alert.manage`…) arrive with
  the tables they protect.
- The inherited role comes from `public.organization_users.role` for the
  project's organization (never user metadata); an organization-less project is
  open only to its creator. See `lib/workspace/access.mjs`.
- `useRbac().can(key)` from `context/rbac-context.jsx` returns **false** while
  the session or projects load, on any error, and without a project. Screens are
  denied by default, never reachable by default.
- To add a gated surface: add the section/permission, then check it where the
  nav/control renders and again in the Server Action.

## UI conventions

- **Components:** the shared suite library (`@geiger/ui/*`) and **Lucide** icons.
  There is no local `components/ui/`. Build screens out of the shared kit
  (`@geiger/ui/screen-kit`) before writing bespoke layout — `ScreenHeader`,
  `StatsBar`/`StatGrid`, `SectionCard`, `Toolbar` + `SearchInput`, `DataTable`,
  `StatusPill`, `EmptyState`, `SettingsList`/`SettingRow`, `Field`.
- **Screen frame:** `MainScreenWrapper` → `ScreenHeader` (title + description over
  a bottom divider, primary action on the right; **no** icon chip or badge) →
  `StatsBar` → `Toolbar` → `DataTable`.
- **Loading:** `LogoLoading` (no `name`, sized to the space) for route, screen,
  section and dialog loaders; `Loader2` only on buttons and inline spots.
- **Dialogs:** shadcn `Dialog` with `DialogHeader`/`DialogTitle`/`DialogDescription`,
  a `grid gap-4` of `Field`-wrapped controls, then `DialogFooter` with a ghost
  Cancel + a `bg-primary` primary action.
- **Feedback:** Sonner `toast` (`toast.success`/`toast.error`); the Toaster is
  global — don't mount another.
- **State:** every list has loading, empty, and filtered-empty states.
- **Colors — semantic tokens only, never hardcode hex:** `bg-background`,
  `bg-surface-subtle|card|hover|active|strong`, `text-foreground`,
  `text-muted-foreground`, `text-text-secondary`, `text-text-tertiary`,
  `border-border`, `border-border-strong`, `bg-primary` + `text-primary-foreground`.
  Destructive: `text-red-600 dark:text-red-400`. Trend up/down:
  `text-emerald-600 dark:text-emerald-400` / `text-red-600 dark:text-red-400`.
- **Honest copy:** show real data or an empty state. No invented numbers, no
  sample charts. Say "monitors", "checks" and "alerts" — never "certifies",
  "guarantees", "protects" or "compliant".

## New-screen checklist

0. **Ask before you build.** Before writing code, ask the user about every detail
   you can't infer: the entity and its **fields/types**, the **status set** and
   colors, **filters/sort/search**, the **KPIs**, **detail sections**,
   **create-dialog** fields and defaults, **row actions**, the **permission keys**
   and the **persistence shape** (table columns, storage, RLS). Confirm the
   scope, then build in one pass.
1. Feature folder `features/<feature>/` with `queries.js`, `actions.js`,
   `utils.js` and `components/<name>_screen.jsx` (`"use client"`, `*Screen`
   export, wrapped in `MainScreenWrapper`/`SecondaryScreenWrapper`).
2. Register it: `SECTIONS`/`SECTION_TITLES`/`SCREENS` in
   `lib/workspace/screens.mjs`, the `screens` map in `registry.jsx`, the leaf in
   `sidebar_nav.jsx`.
3. Reads through `queries.js`, writes through `actions.js`; lookups/formatters in
   `utils.js`; derive lists/stats with `useMemo`; mutate optimistically +
   persist + `toast`.
4. Build the UI from the shared kit; three list states; semantic tokens only.
5. Add permission keys to `geiger-rbac.config.js` and check them in the nav,
   the control and the Server Action.
6. `pnpm lint` and `pnpm test` clean.
