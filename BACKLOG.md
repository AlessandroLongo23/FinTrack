# FinTrack — Master Backlog

> Living backlog for FinTrack. Work through items across multiple sessions.
> Status: 🔴 Not started | 🟡 In progress | 🟢 Done | ⏸ Blocked

---

## Priority Order
1. TypeScript Migration ✅
2. Design System ✅
3. Nav & Layout Refactor 🟡
4. UI Polish & Quick Wins 🟡
5. Internationalisation (i18n) 🟡
6. Category Visual Identity
7. Balance Graph Enhancements
8. Subscriptions Page
9. House Page
10. Shared / Joined Accounts

---

## 1. TypeScript Migration 🟢

**Goal:** Full TS adoption for better DX and type safety for all future features.

### Steps
- [x] Install TypeScript, update `svelte.config.js`, create `tsconfig.json` with `"strict": true`
- [x] Generate Supabase types from live schema → manually authored `src/lib/types/supabase.ts`
- [x] Define shared domain types in `src/lib/types/`: `Account`, `Transaction`, `Budget`, `Category`, `Subscription`
- [x] Migrate `src/lib/stores/*.js` → `.ts` (type store values with domain types)
- [x] Migrate `src/lib/utils/*.svelte.js` → `.svelte.ts` (type function params + return values)
- [x] Migrate `src/lib/components/**/*.svelte` → add `lang="ts"` to script blocks, type `$props()`
- [x] Migrate route files: `+page.svelte`, `+layout.svelte`, `+page.server.js` → `.ts`
- [x] Migrate `hooks.server.js` → `hooks.server.ts`
- [x] Fix all type errors — 0 errors on `svelte-check` (11 a11y warnings only)

### Notes
- Do in this order: types → stores → utils → components → pages/routes
- Svelte 5 rune-based stores (`.svelte.js`) need special attention: `$state<T>()`, `$derived<T>()`

---

## 2. Design System 🟢

**Goal:** Establish a single source of truth for all visual tokens — color, typography, spacing, radius, shadows, motion — so every page and component is consistent and non-generic.

### Integration Steps
- [x] Create `brand_assets/` directory with reference image + raw token file
- [x] Rewrite `src/app.css` — oklch CSS variables for all tokens (light + dark), full `@layer components` semantic class library
- [x] Update `tailwind.config.js` — all colors mapped to CSS vars with alpha modifier support
- [x] Remove all hardcoded default Tailwind colors (`indigo-500`, `blue-*`, etc.) from all components and pages
- [x] Add custom easing/motion values to Tailwind config
- [x] Update `src/lib/stores/appearance.ts` — `widgetStyle`, `widgetTitleStyle`
- [x] Remove deprecated `--primary-500/600/700` blue vars from `src/styles/style.css`
- [x] Document finalized tokens in `brand_assets/design-tokens.md`
- [x] Rewrite all layout components (Header, LeftBar, NavigationButton, +layout.svelte)
- [x] Rewrite all widget components (KpiCard, TotalWorth, Account, AccountList, SmallTransactionList, TransactionItem, Budget, BudgetList, ProgressBar)
- [x] Rewrite Modal, ActivityModal, ThemeToggle, NotificationPopup, LoginModal, RegisterModal
- [x] Rewrite all private pages (dashboard, transactions, budgets, categories, settings, shared)

---

## 3. Nav & Layout Refactor 🟡

**Goal:** Free up horizontal space on all pages, make the header leaner, and move account management to a navbar dropdown.

### Steps
- [x] **Header:** moved date/time to absolute horizontal center of the navbar; Clock + CalendarDays icons added; page title removed
- [x] **AccountList widget:** removed from all pages except `/private/dashboard`
- [x] **TotalWorth widget:** removed from all pages except `/private/dashboard`
- [x] **Account switcher dropdown:** added to navbar (left side, next to page title)
  - Shows all accounts with color dot, name, balance
  - Active account is highlighted
  - "Add New Account" button at the bottom of the dropdown
  - Works in collapsed sidebar mode too
- [x] **Search bar:** removed from `Header.svelte` (was dead UI — no store hookup)
- [ ] Update all private page layouts to use the freed space

### Files
- `src/lib/components/layout/Header.svelte`
- `src/routes/private/+layout.svelte`
- `src/routes/private/transactions/+page.svelte`
- `src/routes/private/categories/+page.svelte`
- `src/routes/private/budgets/+page.svelte`
- `src/routes/private/settings/+page.svelte`

---

## 4. UI Polish & Quick Wins 🟡

**Goal:** Tighten up small inconsistencies across the UI — remove dead UI, fix dark mode, and improve component-level polish without touching core architecture.

### Steps
- [x] **Remove navbar search bar** — deleted the placeholder search input from `Header.svelte` (no store hookup, pure visual dead code)
- [x] **Dark mode audit** — review all pages and widgets in dark mode; fix inconsistent widget backgrounds, text contrast, border colors, and chart line colors
- [ ] **Categories page layout** — increase the `CategoryTransactionList` column width (currently equal thirds); make transaction rows consistent in style with `SmallTransactionList` / `BigTransactionList`; enforce design token usage throughout
- [x] **Account name color in transaction rows** — when all accounts are selected (`!$activeAccount`), render the account name/badge in the account's own color (`hex_color` from `$accounts` store) so the source account is immediately scannable
- [x] **Widget header toggle styling** — audit all interval pickers and view toggles across widgets; reduce padding/font-size/height; standardize to a single pill/segment-control pattern

### Files
- `src/lib/components/layout/Header.svelte`
- `src/lib/components/widgets/TransactionItem.svelte`
- `src/lib/components/widgets/CategoryTransactionList.svelte`
- `src/routes/private/categories/+page.svelte`
- All widget components with header toggles (BalanceGraph, SpendingGraph, etc.)

---

## 5. Internationalisation (i18n) 🟡

**Goal:** Full multi-language support across all pages and components.

### Languages
English (en), Italian (it), Spanish (es), French (fr), Danish (da)

### Already Done
- [x] `src/lib/i18n/` — translation files per locale (en, it, es, fr, da) with a full `TranslationSchema`
- [x] `src/lib/stores/locale.svelte.ts` — `LocaleStore` with localStorage persistence
- [x] `src/lib/components/LanguageSelector.svelte` — language picker with flag icons, added to `Header.svelte`
- [x] `LeftBar.svelte` — nav item labels use `t()` keys
- [x] `src/lib/stores/currency.ts` — `baseCurrency` store with localStorage persistence; settings page has default currency picker + enabled/disabled currency management UI

### Remaining Steps
- [ ] Audit all private pages and widgets — replace hardcoded strings with `t()` calls
- [ ] Add missing translation keys to `TranslationSchema` as new strings are covered
- [ ] Verify all 5 locales have complete, accurate translations (no missing keys)
- [ ] Settings page: language selector in the Preferences section (expose `localeStore.set()` via UI)

### Files
- `src/lib/i18n/` (all locale files)
- `src/lib/components/LanguageSelector.svelte`
- All private page and widget components

---

## 6. Category Visual Identity 🔴

**Goal:** Give every category a consistent, expressive visual identity — a curated Solar icon and an OKLCH color where only hue varies between categories, keeping chroma fixed for perceptual uniformity.

### Color System
- All category colors use OKLCH with **fixed lightness and chroma** — only hue differs
- Recommended base: `oklch(0.65 0.15 <hue>)` — adjust after visual testing
- Ensures no category looks brighter, more saturated, or washed-out compared to another
- Store as full oklch string in DB (e.g. `oklch(0.65 0.15 142)`)

### Icon Pack: Solar Icons
- Use the **Solar** icon pack (Bold style) — clean monoline SVGs, distinct from Lucide which is used for interface chrome
- Install: `unplugin-icons` or import SVGs directly from the `@iconify-json/solar` dataset
- Store icon name as a Solar icon identifier string (e.g. `"bowl-spoon-bold"`)

### Default Icon + Color Map (Solar Bold icon names)
| Category | Solar Icon | Hue |
|---|---|---|
| Food & Dining | `bowl-spoon-bold` | 38 |
| Groceries | `cart-large-2-bold` | 90 |
| Transport | `car-bold` | 200 |
| Housing / Rent | `home-2-bold` | 240 |
| Utilities | `electricity-bold` | 55 |
| Health | `heart-pulse-bold` | 355 |
| Shopping | `bag-3-bold` | 280 |
| Entertainment | `clapperboard-play-bold` | 310 |
| Travel | `planet-bold` | 185 |
| Education | `book-bold` | 220 |
| Personal Care | `mirror-bold` | 320 |
| Subscriptions | `refresh-circle-bold` | 170 |
| Transfers | `transfer-horizontal-bold` | 0 |
| Other | `widget-5-bold` | 0 |

### Steps
- [ ] Install Solar icon pack (`@iconify-json/solar` + `unplugin-icons` or direct SVG imports)
- [ ] Add `icon` field (Solar icon name string) to `categories` table in Supabase
- [ ] Update `color` field to store full oklch string; migration script to convert existing hex colors
- [ ] Define default icon + oklch color map for all standard categories
- [ ] Auto-assign defaults on first load for categories missing icon or color
- [ ] Update category create/edit UI: icon picker (searchable Solar icon names + preview) + hue slider (chroma/lightness locked)
- [ ] Display icon everywhere categories appear:
  - Category list
  - Pie chart legend
  - Transaction rows (`SmallTransactionList`, `BigTransactionList`, `CategoryTransactionList`)
  - Category card on the Categories page
- [ ] Settings: icon style toggle (Solar Bold vs Solar Outline) — store preference in DB

### Files
- `src/lib/stores/categories.ts`
- `src/lib/utils/categories.svelte.ts`
- `src/lib/components/widgets/PieChart.svelte`
- `src/lib/components/widgets/SmallTransactionList.svelte`
- `src/lib/components/widgets/BigTransactionList.svelte`
- `src/lib/components/widgets/CategoryTransactionList.svelte`
- `src/routes/private/settings/+page.svelte`
- Supabase: `categories` table migration

---

## 7. Balance Graph Enhancements 🔴

**Goal:** Make the wallet and spending graphs more informative by adding a projected trend line with confidence band and average reference lines.

### a. Projected Balance Trend (BalanceGraph)
- **Algorithm:** Linear regression on monthly balance snapshots → project 3 months forward
  - Fit a line to the last N months of end-of-month balances
  - Compute residuals (actual − predicted); use their std dev to build a ±1σ prediction band that widens with forecast horizon
  - Alternative if seasonality is detected: Holt's double exponential smoothing (level + trend)
- **Rendering:**
  - Dashed line extending from the last real data point for 3 projected months
  - Semi-transparent shaded band between upper and lower confidence bounds
  - Projection only visible in **Monthly** interval mode (daily/weekly data is too noisy)
  - Clearly labeled "Projected" in the legend or as a chart annotation
- **Implementation:** Entirely client-side — no new DB reads; uses the existing `balanceData` array

### b. Average Income / Expense Reference Lines (SpendingGraph)
- Calculate mean income and mean expense across all months currently visible
- Render as two horizontal dashed reference lines:
  - Green dashed line = average income
  - Red dashed line = average expense
- Add "Avg. Income" / "Avg. Expense" entries to the chart legend
- Implementation: add two constant-value Chart.js datasets or use the chartjs-plugin-annotation

### Files
- `src/lib/components/widgets/BalanceGraph.svelte`
- `src/lib/components/widgets/SpendingGraph.svelte`

---

## 8. Subscriptions Page 🔴

**Goal:** Track all recurring expenses with flexible recurrence intervals and a normalized monthly cost view.

### Data Model (`subscriptions` table)
```
id, user_id, account_id, name, amount, currency,
recurrence_type  (daily | weekly | monthly | yearly | custom),
recurrence_every (int — e.g. 2 for "every 2 weeks"),
next_due_date, category_id, color, icon,
is_paused (bool), created_at
```

### Monthly Cost Normalization
| Recurrence | Formula |
|---|---|
| Monthly | amount × 1 |
| Yearly | amount ÷ 12 |
| Weekly | amount × 4.33 |
| Every N days | amount × (30 / N) |
| Every N weeks | amount × (30 / (N × 7)) |
| Every N months | amount ÷ N |

### Page Layout
- **Next due widget:** upcoming subscription name, date, amount + countdown
- **Monthly total widget:** sum of all normalized monthly costs (active subscriptions only)
- **Subscription list:** sorted by `next_due_date`; columns: name, amount, recurrence label, account, due date; actions: edit, pause/resume, delete
- Filter: all / active / paused

### Auto-Create Flow
1. On login (or layout mount): check for subscriptions where `next_due_date <= today` and `is_paused = false`
2. Show notification prompt: *"Your Netflix subscription (€6.99) is due — create transaction?"*
3. On confirm → create transaction, advance `next_due_date` by recurrence interval
4. On dismiss → snooze (do not advance date)

### Steps
- [ ] Supabase: create `subscriptions` table + migration
- [ ] `src/lib/stores/subscriptions.ts` with real-time subscription
- [ ] `src/lib/utils/subscriptions.svelte.ts` (CRUD + monthly cost normalization)
- [ ] Build `/private/subscriptions/+page.svelte` with above layout
- [ ] Build subscription create/edit modal (reuse `Modal.svelte`)
- [ ] Implement due-date check on layout mount
- [ ] Add nav entry in `LeftBar.svelte`

---

## 9. House Page 🔴

**Goal:** A dedicated view for all household expenses — bills, utilities, recurring costs.

### Approach: Hybrid
- Filters existing transactions by a top-level **"House"** category
  - Subcategories: Electricity, Gas, Water, Internet, Rent, Insurance, Maintenance, etc.
- Also surfaces recurring house bills from the Subscriptions system (subscriptions tagged with a House category)

### Page Layout
- **Monthly bills breakdown:** per-subcategory bar/table, current month vs last month
- **Upcoming house bills:** pulled from subscriptions store, filtered to House category
- **Yearly total:** sum of all House transactions in the current year
- **Transaction list:** filtered to House category, sortable

### Steps
- [ ] Ensure "House" top-level category exists (auto-create or prompt on first visit)
- [ ] Create `/private/house/+page.svelte`
- [ ] Build monthly breakdown widget
- [ ] Build upcoming bills widget (reads from subscriptions store)
- [ ] Build yearly total widget
- [ ] Reuse `CategoryTransactionList.svelte` filtered to House category
- [ ] Add nav entry in `LeftBar.svelte`

---

## 10. Shared / Joined Accounts 🔴

**Goal:** Replace the empty `/private/shared` page with a proper shared account system integrated into the existing account switcher.

### Account Sub-types (chosen at creation, toggleable in settings)
| Sub-type | Description |
|---|---|
| **Family / Joint** | Pure shared tracking — no settlement needed |
| **Group / Trip** | Full settle-up flow (Splitwise-inspired) |

### Invitation
- **By email:** recipient gets an invite email; on accept, account appears in their list
- **By shareable link:** token-based join URL, anyone with it can join
- Pending invites visible in account settings

### Permissions
- All members are fully equal — anyone can add, edit, delete transactions

### Settlement (Group / Trip mode only)
- Each transaction records `paid_by: user_id`
- Balance view: net amount each member owes / is owed
- "Settle Up" → creates a transfer transaction between two members, zeroing the debt

### Steps
- [ ] Remove `/private/shared/` route and nav entry in `LeftBar.svelte`
- [ ] Supabase: create `account_members` table; add `sub_type` field to `accounts`
- [ ] Invitation system: email invite + shareable token link
- [ ] Add `paid_by` field to `transactions` (nullable)
- [ ] Extend account create modal: add "Shared Account" option with sub-type selector
- [ ] UI differentiation when shared account is active (member avatars in header, balance tab)
- [ ] Build balance / settle-up view (Group mode only)
- [ ] Members management UI in account settings (invite, remove, leave)

---

## Future / Unscoped
- **Invest page** — portfolio tracking
- **Newsfeed page** — financial news feed
- **Resources page** — educational content
- **Themes system** — color palettes + UI styles + icon pack, user-selectable
- **Keyboard shortcuts customization** — Let users remap shortcuts from the Settings page
  - Current hardcoded shortcuts: `Ctrl+N` → open Add Transaction modal
  - UI: a "Keyboard Shortcuts" section in Settings showing each action, its current binding, and a click-to-rebind input
  - Persist per-user in `localStorage` (or Supabase `preferences` once that table exists)
  - Shortcut dispatcher should read from the store so all listeners pick up changes without reload
