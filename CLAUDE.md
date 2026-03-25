# CLAUDE.md — FinTrack Developer Guide

## Project Overview
FinTrack is a personal finance tracking web app. Users connect multiple bank accounts, log transactions, track budgets, and analyze spending by category. The Shared feature (in progress) is inspired by Splitwise — it allows couples or friend groups to manage joint expenses and settle debts.

**Pages:**
| Page | Status | Purpose |
|------|--------|---------|
| Dashboard | ✅ | Overview: total worth, accounts, spending graph, category pie, recent transactions |
| Transactions | ✅ | Full table with search, filter, sort, delete |
| Categories | ✅ | Spending breakdown by category with graph and transaction list |
| Budgets | ✅ | Set spending budgets, track progress, drag-to-reorder |
| Settings | ✅ | Profile, preferences, account management |
| Shared | 🔶 | Splitwise-like shared expenses for couples/groups — placeholder |
| Subscriptions | ❌ | Recurring transactions tracker — not yet built |
| Invest | ❌ | Investment portfolio tracking — not yet built |
| Newsfeed | ❌ | Financial news — not yet built |

---

## Tech Stack
- **Framework:** SvelteKit 2 + Svelte 5 (runes: `$state`, `$derived`, `$effect`, `$props`)
- **Backend:** Supabase — PostgreSQL, Auth (cookie-based SSR), real-time subscriptions
- **Styling:** Tailwind CSS 3 + Bits UI (headless) + custom CSS variables (HSL theming)
- **Charts:** Chart.js + D3
- **Icons:** Lucide Svelte
- **Drag & Drop:** svelte-dnd-action
- **Deployment:** Vercel (`@sveltejs/adapter-vercel`) + `@vercel/analytics`
- **Typography:** Inter (self-hosted in `/static/fonts/`)

---

## Architecture Overview
```
src/
├── routes/
│   ├── +page.svelte          # Landing page
│   ├── auth/                 # Login, callback, signout
│   └── private/              # Auth-guarded routes (dashboard, transactions, etc.)
│       └── +layout.svelte    # Wraps all private pages with Header + LeftBar
├── lib/
│   ├── components/
│   │   ├── layout/           # Header, LeftBar, NavigationButton
│   │   ├── widgets/          # Dashboard cards, charts, lists, modals
│   │   └── home/             # Landing page sections
│   ├── stores/               # Reactive state (accounts, transactions, budgets, etc.)
│   ├── utils/                # CRUD operations (Supabase calls)
│   └── supabase.ts           # Supabase client init
└── hooks.server.ts           # Auth guard — redirects /private/* if not authenticated
```

---

## Developer Conventions

**Adding a new page:**
1. Create `src/routes/private/<page>/+page.svelte`
2. Add a nav entry in `src/lib/components/layout/LeftBar.svelte`

**Stores:**
- Use Svelte 5 runes pattern (`.svelte.ts` extension)
- Include a real-time Supabase subscription for any table-backed store
- Filter by `activeAccount` where data is account-scoped

**CRUD operations:**
- Live in `src/lib/utils/` as `.svelte.ts` files
- Always wrap in `try/catch`; use `notificationPopup` store for user feedback
- Update the local store optimistically or rely on real-time subscription to reflect changes

**Modals:**
- Use the generic `Modal.svelte` wrapper (`src/lib/components/Modal.svelte`)
- Props: `isOpen`, `onClose`, slot content

**State sharing:**
- Prefer stores over prop-drilling for cross-component state
- UI-only state (hover, open/close) can stay local with `$state`

---

## Design Rules

### Always Do First
- **Invoke the `frontend-design` skill** before writing any frontend code, every session.
- **Invoke the `design-system` skill** when auditing components, generating new ones, or enforcing token/a11y rules.
- Check `brand_assets/` for logos, colors, or style guides before designing anything.
- **`/brand-illustration [description]`** — use when a component or page needs a brand illustration or character. Calls the kie.ai Nano Banana 2 API, saves PNG to `static/illustrations/`, and returns the SvelteKit path (`/illustrations/filename.png`) for use in component code. Requires `KIE_AI_API_KEY` env var and `brand_assets/illustration-style.md`.

### Anti-Generic Guardrails
- **Colors:** Never use default Tailwind palette (indigo-500, blue-600, etc.). Use CSS variable-based custom colors.
- **Shadows:** Use layered, color-tinted shadows with low opacity — never flat `shadow-md`.
- **Typography:** Pair display/serif headings with clean sans body. Tight tracking (`-0.03em`) on large headings, generous line-height (`1.7`) on body.
- **Animations:** Only animate `transform` and `opacity`. Never `transition-all`. Use spring-style easing.
- **Interactive states:** Every clickable element needs hover, focus-visible, and active states.
- **Spacing:** Use consistent intentional spacing — not random Tailwind steps.
- **Depth:** Use a layering system (base → elevated → floating), not all at the same z-plane.

### Screenshot Workflow (for UI review)
- Start dev server: `npm run dev` (runs at `http://localhost:5173` by default)
- Always screenshot from localhost, never `file:///`
- After screenshotting, compare against reference and fix mismatches — at least 2 rounds

### Hard Rules
- Do not use `transition-all`
- Do not use default Tailwind blue/indigo as primary color
- Icons: Lucide Svelte only — do not introduce other icon libraries
