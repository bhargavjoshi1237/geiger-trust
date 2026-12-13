# Crafting Guide — Building High-Quality Workspace Screens

This is the playbook for taking a screen from "basic table" to a polished,
fully-interactive surface that feels native to the Geiger suite. The
**overview** feature is the reference in this repo; for fuller list/detail
patterns, open the equivalent screens in geiger-events and geiger-forms (the
suite's most complete workspaces) and copy the pattern:

- Shared primitives: `@geiger/ui/screen-kit` (`ScreenHeader`, `DataTable`, `LoadingArea`…),
  `components/internal/shared/screen_wrappers.jsx`
- Reference screen: `features/overview/components/overview_screen.jsx`
- Feature helpers and copy: `features/overview/utils.js`
- Registry and nav: `lib/workspace/screens.mjs`, `components/internal/screens/registry.jsx`,
  `components/internal/sidebar/sidebar_nav.jsx`
- Permissions: `geiger-rbac.config.js`

Read `MODULE_CONVENTIONS.md` first — this guide layers craft and UX on top of
those structural rules; it does not replace them.

---

## 0. The quality bar

A screen is "done" when **every interaction a user expects already works** and it
looks like the rest of the suite. Concretely:

- Nothing is read-only that a user would reasonably want to change — create,
  edit, duplicate, delete, filter, and search all work, persisting through the
  feature's queries and Server Actions (no static in-file data).
- Every list has loading, empty, and "no results for these filters" states.
- Every action gives feedback (`toast`) and updates the UI optimistically.
- Colours are semantic tokens only — never hardcoded hex.
- Dropdowns/popovers/dialogs visibly stand out from the surface behind them.
- Reuse the shared kit and shadcn primitives before writing new layout.
- `pnpm lint` is clean before you call it done.

Scale effort to the request, but for anything described as "proper", "complete",
"interactable", or "fancy", deliver the full set above — don't ship a stub.

**Honesty is part of the bar.** Geiger Trust reports on customers' domain and
email security. Never show invented numbers, sample charts or placeholder rows.
Copy says the product *monitors, checks and alerts*; never that it certifies,
guarantees, protects or makes anyone compliant. Results are point-in-time checks. A
feature that is not built is not in the sidebar.

---

## 1. Workflow (how we work)

1. **Ask before you build a module.** A new screen carries decisions you can't
   read off the reference — entity fields and types, the status set and colors,
   filters/search/sort, the KPIs, detail sections, create-dialog fields and
   defaults, row actions, permission keys, and the persistence shape (table
   columns, storage, RLS). **Ask the user about all of these up front**, in one
   batched round, before writing code.
2. **Explore before touching anything.** Read the target screen *and* the
   reference so new code matches existing naming, file layout, and idioms.
3. **Plan briefly, then implement.** State a short ordered plan, then build it in
   one pass per file. Don't over-ask on trivia; pick the obvious option and note it.
4. **Edit in small, exact diffs.** Match the surrounding code's comment style
   (concise single-line comments). Remove an import the moment it's unused.
5. **Lint after each meaningful change** (`pnpm lint`) and keep `pnpm test` green.
6. **Don't run a build** unless the change is a significant UI modification and
   you're confident a separate build is needed to verify it (per `CLAUDE.md`).
7. **Respect user/linter edits.** If a file changed under you, re-read it and
   build on top — don't revert intentional tweaks.

---

## 2. Data & state pattern

Screens are **data-layer-first**: the feature's `queries.js` owns the reads and
`actions.js` owns the writes. **Never seed state from a static in-file array or
keep mock row data in a component.**

- **Fetch, don't seed.** Server Components call the query and pass rows down as
  props; a client screen starts empty with a `loading` flag and calls the query
  with `createClient()` in a mount effect. Render the `LogoLoading` loader first,
  then rows, an error state, or an `EmptyState`.
- **Derive, don't duplicate.** Compute `filtered`, KPI `stats`, and grouped views
  with `useMemo` keyed on `(data, search, filters)`.
- **Mutations are optimistic + persisted.** Update local state, mint a real UUID
  (`crypto.randomUUID()`) and pass it to the Server Action so the optimistic and
  inserted rows match, then `toast`. On `{ ok: false }`, `toast.error` and roll
  back or re-fetch.
- **Lift detail edits.** A list opens its detail through a nested registry path
  (`domains/:domainId`); keep list and detail in sync through callbacks, not
  duplicate fetches.
- **Data access goes through the feature, not the screen.** No Supabase call in a
  component; map snake_case ↔ camelCase inside `queries.js`/`actions.js`.

## 3. Constants & lookups

Keep value/label/colour lookups as plain data in the feature's `utils.js` (config,
not row data) and let components own JSX:

- Status maps (`DOMAIN_STATUS_MAP`) carry `{ label, variant, dotClass }` and feed
  `StatusPill` / `Badge`.
- Filter option lists (`STATUS_FILTER_OPTIONS`) are arrays of `{ value, label }`
  with an all-statuses sentinel first.
- Formatters (money, dates, counts) live beside the lookups and are imported, not
  re-implemented per screen. Dates are shown with their timezone.

---

## 4. UI craft

### 4.1 Colour & elevation hierarchy (the #1 polish lever)

The suite ships light and dark themes. Establish depth with semantic tokens,
lightest-needed surface per layer:

- **Canvas / shell:** `bg-background`.
- **Cards / panels / table shells:** `bg-surface-subtle` (`StatsBar`,
  `SectionCard`, `DataTable` all use it).
- **Fields & inner controls** (`Input`, `SearchInput`, `SelectTrigger`):
  `bg-surface-card`, a touch above the panel.
- **Hover / active rows & menu items:** `bg-surface-hover` / `bg-surface-active`.
- **Dropdowns / menus:** `border-border bg-surface-subtle` so they read as a
  distinct floating surface.

Text: `text-foreground`, `text-muted-foreground`, `text-text-secondary`,
`text-text-tertiary`. Borders: `border-border`, `border-border-strong`. Trends use
`text-emerald-600 dark:text-emerald-400` (up) / `text-red-600 dark:text-red-400`
(down); status badges use tailwind colours at `/10` bg + `/20` border. **Never
hardcode hex.**

### 4.2 Reuse before you build

Before writing anything visual, reach for the shared kit (`@geiger/ui/screen-kit`):

- **Frame:** `ScreenHeader` (title + description + right-aligned actions),
  `MainScreenWrapper` / `SecondaryScreenWrapper`.
- **KPIs:** `StatsBar` (single divider-separated card with animated
  `RollingNumber` values) or `StatGrid`/`StatTile`. Each stat:
  `{ label, value, delta?, trend?, footer? }`. Only real numbers.
- **Sections:** `SectionCard` (titled, optional action, bordered header).
- **Toolbar:** `Toolbar` + `SearchInput` + filter dropdowns.
- **Lists:** `DataTable` (columns: `{ key, header, align?, className?, render }`,
  with `getRowKey` and `onRowClick`), `StatusPill`, `EmptyState`.
- **Settings:** `SettingsList` + `SettingRow`.
- **Forms:** `Field` (label + hint wrapper) around shadcn `Input`/`Select`.
- **Loading:** `LogoLoading` / `LoadingArea` (no `name`), sized to the space.

If a primitive is *almost* right, extend `@geiger/ui` rather than forking layout
into a screen.

### 4.3 Screen anatomy (list view)

- `MainScreenWrapper` root with `ScreenHeader` (title, description, primary
  Create action that opens a `Dialog`).
- `StatsBar` of `useMemo`-derived KPIs.
- `Toolbar`: filters on the left, `SearchInput` on the right. Compute `filtered`
  with a single `useMemo` over (search, filters).
- `DataTable` with a `columns` array; rich cells via `render`, and a row-actions
  `ActionMenu` that keeps its clicks from triggering `onRowClick`.
- Three states: loading, data, and filtered-empty (`EmptyState` with create +
  clear-filters) / empty (no rows yet).
- Row click opens the entity at its nested path → render the detail editor.

### 4.4 Detail surface (the interactive editor)

- A back affordance returns to the list.
- Per-entity concerns are **sections** of the detail, deep-linked in the URL,
  not separate registered screens.
- Sections edit a draft; Save persists only the changed keys and reflects back to
  the list via lifted callbacks. Leaving with unsaved edits asks first.

### 4.5 Interaction recipes

**Create dialog** — controlled `Dialog`, a `draft` object in state, a curried
updater, validate on submit (`toast.error` + early return on missing required
fields), call the Server Action, reset the draft, close:

```jsx
const [draft, setDraft] = useState(EMPTY_DRAFT);
const set = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));
```

**Row actions menu** — `ActionMenu` from `@geiger/ui/action-menu` with Edit /
Duplicate / View items, a `{ separator: true }`, then `{ destructive: true }`
Delete.

**Status rendering** — never inline a colour; render
`<StatusPill status={…} map={DOMAIN_STATUS_MAP} />` and add new statuses to the map.

### 4.6 Feedback, states, a11y

- Toasts via Sonner (`toast.success`/`toast.error`) from the screen; the Toaster
  is global.
- Every list/async surface shows empty and loading states. Buttons that mutate
  disable and show a `Loader2` spinner while pending.
- Icon-only buttons get `aria-label`; decorative icons are `aria-hidden`.

---

## 5. New / upgraded screen checklist

1. **Feature:** `features/<feature>/` with `queries.js`, `actions.js`, `utils.js`
   and `components/<name>_screen.jsx` (`"use client"`, `*Screen` export, wrapped
   in `MainScreenWrapper`/`SecondaryScreenWrapper`).
2. **Wiring:** registry pattern in `lib/workspace/screens.mjs`, component in
   `registry.jsx`, leaf in `sidebar_nav.jsx`. Per-entity features become detail
   sections, not new screens.
3. **Data:** reads through `queries.js`, writes through Server Actions; lookups
   and formatters in `utils.js`; derive with `useMemo`; mutate optimistically +
   persist + `toast`.
4. **UI:** shared kit — header, stats, toolbar, table — with three list states
   and semantic colour tokens only.
5. **Permissions:** add the keys to `geiger-rbac.config.js` and check them in the
   nav, the control and the Server Action (RLS secures the data).
6. **Lint and tests clean**, then tell the user what (if anything) they need to
   do next (a migration to push, a schema to expose).

Follow this and the result will look and feel like the rest of the suite —
which is the bar for this codebase.
