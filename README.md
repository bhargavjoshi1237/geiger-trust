# Geiger Trust

A **Domain & Email Trust monitor** for small businesses and the agencies that
manage their domains, built as an app in the Geiger Studio suite. It is planned
to check SPF, DKIM, DMARC and related records every day, read DMARC aggregate
reports, watch domains passively, and explain in plain English what to fix.
Geiger Trust **monitors, checks and alerts**; it does not certify, guarantee or
protect anything, and its results are point-in-time checks, not an audit.

This repository is the **foundation**: the suite shell, the inherited Geiger
session, shared project and team access, read-only permissions and an honest
Overview. No monitoring features exist yet. See
[research/README.md](research/README.md) for the market case.

## What the foundation does

- Public page at `/` that says what Geiger Trust is for and lists the planned
  modules as planned.
- Workspace at `/project` inside the suite shell (`Topbar`, `Sidebar`,
  `SuiteHeader`, notification bell and account menu from `@geiger/ui` and
  `@geiger/notify`), with light/dark theming and the Geiger favicon and logo.
- **Shared session, no own login.** The app reads the Supabase session cookie
  set by geiger-dash. Signed-out users are sent to Dash `/login?next=trust`;
  project management links to Dash `/org`. These parent anchors always use the
  root domain, never this app's base path.
- **Org and project context.** `/project` opens the remembered project if it is
  still accessible, else the first accessible one. Projects come from
  `public.projects`, filtered by verified `public.organization_users`
  membership (an organization-less project is open only to its creator).
- **Read-only RBAC** through `@geiger/rbac`: the inherited role comes from
  organization membership, never user metadata. Loading, errors and missing
  data deny access.
- **Overview** with the real project, session and inherited role, the
  foundation status and the planned modules. No fabricated data or charts.

## What it does not do yet

No domains, DNS lookups, DMARC report mailbox, checks, alerts, digests or
reports. No product tables or migrations, no writes of any kind, no service-role
key, no scanning of any kind.

## Planned modules

**v1 (Domain & Email Trust monitor):** domain list with DNS TXT ownership proof ·
SPF/DKIM/DMARC/BIMI/MTA-STS checks · DMARC aggregate report ingestion · guided
path from `p=none` to `p=reject` · passive domain checks (TLS and domain expiry,
DNS change watch, dangling records, security headers, look-alike domains) ·
plain-English fix guides · alerts and weekly digest · agency multi-domain view ·
client/board report.

**Later:** Google Workspace / Microsoft 365 access review · security basics
pack · public trust page.

Checks stay **passive**: public DNS lookups and reports mailed to a hosted
address. No software agent, no port or vulnerability scanning.

## Stack

- Next.js 16.3.8 (App Router), React 19.2.4, Node.js 22+
- Tailwind CSS 4, shadcn/ui primitives and Lucide icons through `@geiger/ui`
- Supabase (`@supabase/ssr`, `@supabase/supabase-js`) on the suite-shared project
- pnpm (`nodeLinker: hoisted`)

### `@geiger` packages

Pinned to commit SHAs in `package.json`:

| Package | Purpose |
|---|---|
| `@geiger/ui` | Suite tokens, shell (Topbar, Sidebar, SuiteHeader, Footer), screen-kit, `LogoLoading` |
| `@geiger/rbac` | Permission catalog and evaluator (`geiger-rbac.config.js`) |
| `@geiger/orm` | Migration CLI for the `trust` schema (`geiger-orm.config.mjs`, server-only `STRING_URI`) |
| `@geiger/notify` | Suite notification bell |

## Base path

Production builds are served under **`/trust`**, matching the Dash rewrite.
`GEIGER_BASE_PATH` overrides it at build time (set it to an empty string for a
root deployment). Development runs at the root. `next/link` and the router
apply the prefix; URLs handed straight to the DOM (logo, favicon) use
`productHref()`; parent `/login` and `/org` links use `dashHref()` and stay at
the root domain.

## Run locally

```sh
pnpm install
cp .env.example .env.local   # use the same Supabase settings as geiger-dash
pnpm dev --port 3012
```

Sign in through geiger-dash first, on the same hostname (`localhost` on both
ports) so the browser shares the session cookie. Set `NEXT_PUBLIC_DASH_URL` to
Dash's origin (for example `http://localhost:3001`) when it runs on another
port; leave it empty for same-origin production hosting.

## Scripts

| Script | What it does |
|---|---|
| `pnpm dev` | Next dev server |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` | ESLint (`eslint-config-next`) |
| `pnpm test` | Node test runner over `tests/**/*.test.mjs` (session, access, projects, workspace, base path, overview) |
| `pnpm db:new -- <name>` | Scaffold a migration in `supabase/migrations` |
| `pnpm db:status` | Show applied and pending migrations |
| `pnpm db:push` | Apply pending migrations to the `trust` schema |
| `pnpm db:rollback` | Undo the last push (local development) |
| `pnpm db:seed` | Run re-runnable seeds |

The foundation has no migrations. Read `MIGRATION_CONVENTIONS.md` before adding
the first one.

## Project layout

```
app/                    routes: public page, /project workspace, loading/error/not-found
components/             suite shell: providers, account menu, sidebar, topbar, workspace states, registry
context/                session, project, RBAC and workspace-nav providers
features/<feature>/     queries.js, actions.js, utils.js, components/ (one `overview` feature today)
lib/supabase/           browser/server clients, session subscription, shared-project read
lib/workspace/          screen registry, URL/cookie helpers, inherited access
research/               market summary
tests/                  node --test suites
```

Conventions for new work: `AGENTS.md`/`CLAUDE.md`, `MODULE_CONVENTIONS.md`,
`SUPABASE_CONVENTIONS.md`, `MIGRATION_CONVENTIONS.md` and `crafting.md`.

## Next steps

1. **Supabase:** create the `trust` schema with the first migration and expose
   it to PostgREST (append `trust` to the authenticator's `pgrst.db_schemas`,
   then reload). Add membership-scoped RLS with every table.
2. **Vercel:** create the project (production `GEIGER_BASE_PATH` default
   `/trust`) with the same public Supabase env and cookie domain as Dash.
3. **Dash rewrite:** add `/trust` and `/trust/:path*` to `productRouteRewrites`
   in geiger-dash `lib/product-routes.mjs`; this also makes `/login?next=trust`
   return here.
4. **Dash catalog:** add the Geiger Trust entry (product list, badges, project
   product picker) in Dash, and the `trust` app to `@geiger/notify`'s
   `SUITE_APPS`.
5. **Changelog:** add `.github/workflows/changelog.yml` calling Dash's reusable
   `changelog-service.yml`, and set the `CHANGELOG_INGEST_SECRET` repo secret.
6. **Before launch:** a public security page and `security.txt` with a
   disclosure policy, read-only scopes, and a sub-processor list — a product
   that reports on security has to hold itself to a higher bar.
7. **First module:** domain list with DNS TXT ownership proof, following
   `MODULE_CONVENTIONS.md` (ask the scope questions first).
