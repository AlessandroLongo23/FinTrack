# FinTrack — Master Backlog

> Living backlog for FinTrack. Work through items across multiple sessions.
> Status: 🔴 Not started | 🟡 In progress | 🟢 Done | ⏸ Blocked

---

## Priority Order
1. TypeScript Migration
2. Design System
3. Nav & Layout Refactor
4. Category Icons
5. Subscriptions Page
6. House Page
7. Shared / Joined Accounts

---

## 1. TypeScript Migration 🔴

**Goal:** Full TS adoption for better DX and type safety for all future features.

### Steps
- [ ] Install TypeScript, update `svelte.config.js`, create `tsconfig.json` with `"strict": true`
- [ ] Generate Supabase types from live schema: `supabase gen types typescript --local > src/lib/types/supabase.ts`
- [ ] Define shared domain types in `src/lib/types/`: `Account`, `Transaction`, `Budget`, `Category`, `Subscription`
- [ ] Migrate `src/lib/stores/*.js` → `.ts` (type store values with domain types)
- [ ] Migrate `src/lib/utils/*.svelte.js` → `.svelte.ts` (type function params + return values)
- [ ] Migrate `src/lib/components/**/*.svelte` → add `lang="ts"` to script blocks, type `$props()`
- [ ] Migrate route files: `+page.svelte`, `+layout.svelte`, `+page.server.js` → `.ts`
- [ ] Migrate `hooks.server.js` → `hooks.server.ts`
- [ ] Fix all type errors; no `any` unless truly unavoidable

### Notes
- Do in this order: types → stores → utils → components → pages/routes
- Svelte 5 rune-based stores (`.svelte.js`) need special attention: `$state<T>()`, `$derived<T>()`

---

## 2. Design System 🔴

**Goal:** Establish a single source of truth for all visual tokens — color, typography, spacing, radius, shadows, motion — so every page and component is consistent and non-generic.

### Workflow (user-driven)
1. Gather visual inspiration from Dribbble / design references
2. Extract a design system via Nano Banana → produces token file + reference image
3. Bring both assets back to Claude to integrate into the codebase

### Integration Steps (to do once assets arrive)
- [ ] Create `brand_assets/` directory with reference image + raw token file
- [ ] Audit current `src/app.css` CSS variables vs new tokens; update all HSL values
- [ ] Update `tailwind.config.js` theme extension to reflect new palette
- [ ] Remove all hardcoded default Tailwind colors (`indigo-500`, `blue-*`, etc.) from components:
  - `NavigationButton.svelte` (active accent color)
  - `TotalWorth.svelte` (badge colors)
  - `NotificationPopup.svelte` (status colors)
  - Any others found during audit
- [ ] Add custom easing/spring values to Tailwind config (`transitionTimingFunction`)
- [ ] Update `src/lib/stores/appearance.js` — `widgetStyle`, `widgetTitleStyle`, color palette array
- [ ] Remove deprecated `--primary-500/600/700` blue vars from `src/styles/style.css`
- [ ] Document finalized tokens in `brand_assets/tokens.md` for future reference

### Files
- `src/app.css`
- `tailwind.config.js`
- `src/styles/style.css`
- `src/lib/stores/appearance.js`
- `src/lib/components/layout/NavigationButton.svelte`
- `src/lib/components/widgets/TotalWorth.svelte`
- `src/lib/components/widgets/NotificationPopup.svelte`
- `brand_assets/` (new directory)

---

## 3. Nav & Layout Refactor 🔴

**Goal:** Free up horizontal space on all pages, make the header leaner, and move account management to a navbar dropdown.

### Steps
- [ ] **Header:** move date/time display to horizontal center of the navbar
- [ ] **Header:** reduce top/bottom padding to make navbar thinner (~40–44px height target)
- [ ] **AccountList widget:** remove from all pages except `/private/dashboard`
- [ ] **TotalWorth widget:** remove from all pages except `/private/dashboard`
- [ ] **Account switcher dropdown:** add to navbar (right of center, left of user avatar)
  - Shows all accounts with color dot, name, balance
  - Active account is highlighted
  - "Add New Account" button at the bottom of the dropdown
  - Works in collapsed sidebar mode too
- [ ] Update all private page layouts to use the freed space

### Files
- `src/lib/components/layout/Header.svelte`
- `src/routes/private/+layout.svelte`
- `src/routes/private/transactions/+page.svelte`
- `src/routes/private/categories/+page.svelte`
- `src/routes/private/budgets/+page.svelte`
- `src/routes/private/settings/+page.svelte`

---

## 3. Category Icons 🔴

**Goal:** Give each category a visual icon (emoji or line icon) alongside its color, making categories more expressive and scannable.

### Icon Packs
- **Fluent Emoji** — colorful expressive emoji-style icons (fluentemoji.com)
- **Solar Icons** — clean monoline SVG icons (solar-icons.vercel.app)
- Toggle in **Settings** to switch between packs globally
- Future: part of a broader "themes" system (colors + UI style + icon pack)

### Steps
- [ ] Add `icon` field (string identifier) to `categories` table in Supabase
- [ ] Define a default icon map for common category names (Food, Rent, Travel, Shopping, etc.)
- [ ] Update category create/edit UI to include icon picker (searchable, shows preview)
- [ ] Add icon pack toggle to `/private/settings` under Preferences
- [ ] Store user icon pack preference in preferences store / DB
- [ ] Display icon everywhere categories appear:
  - Category list (`CategoriesList.svelte`)
  - Pie chart legend
  - Transaction rows (`SmallTransactionList`, `BigTransactionList`)
  - Category card on the Categories page
- [ ] Auto-assign default icons on first load for existing categories that have none

### Files
- `src/lib/stores/categories.js`
- `src/lib/utils/categories.svelte.js`
- `src/lib/components/widgets/CategoriesList.svelte`
- `src/lib/components/widgets/SmallTransactionList.svelte`
- `src/lib/components/widgets/BigTransactionList.svelte`
- `src/lib/components/widgets/PieChart.svelte`
- `src/routes/private/settings/+page.svelte`
- Supabase: `categories` table migration

---

## 4. Subscriptions Page 🔴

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

## 5. House Page 🔴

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

## 6. Shared / Joined Accounts 🔴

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
