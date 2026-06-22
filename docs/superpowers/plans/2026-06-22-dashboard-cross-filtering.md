# Dashboard Cross-Filtering & Unspent Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make a click on the dashboard spending chart filter both the Transactions list and the Categories pie to the clicked period (monthly clicks navigate the list instead of filtering), and add a gray "Unspent" slice toggle to the Categories pie.

**Architecture:** One source of truth — the existing `selectedTimeFrame` store — gains a `granularity` field stamped by the chart on click. The Categories pie starts respecting `selectedTimeFrame` for all granularities; the Transactions list treats a *monthly* frame as a navigation target (its month picker) rather than a filter. The Unspent slice is a synthetic gray `CategoryGroup` appended to the expenses view, which makes the existing percentage math recompute against income.

**Tech Stack:** SvelteKit 2 + Svelte 5 runes (`$state`/`$derived`/`$effect`), Chart.js, a custom i18n module (`$lib/i18n`) typed against `TranslationSchema`.

**No unit-test harness exists** in this repo (no vitest/playwright, no `*.test.ts`; `package.json` only has `dev`/`build`/`check`/`lint`). Per the project's conventions (no tests) and YAGNI, this plan verifies each task with `npm run check` (svelte-check: TypeScript + Svelte) and `npm run lint` (eslint), plus a final manual/screenshot verification task using the project's screenshot workflow. Adding a test runner is out of scope.

> **Note for the executor:** `npm run check` may report pre-existing warnings/errors elsewhere in the codebase. After each task, confirm there are **no new** errors referencing the file(s) you touched.

---

### Task 1: Add `granularity` to `SelectedTimeFrame` and stamp it from both graphs

**Files:**
- Modify: `src/lib/types/index.ts:281-287` (`SelectedTimeFrame`)
- Modify: `src/lib/components/widgets/SpendingGraph.svelte:250-254`
- Modify: `src/lib/components/widgets/BalanceGraph.svelte:126-130`

- [ ] **Step 1: Add the `granularity` field to the type**

In `src/lib/types/index.ts`, replace:

```ts
export interface SelectedTimeFrame {
	start?: Date | string;
	end?: Date | string;
	label?: string;
	index?: number | null;
	date?: Date;
}
```

with:

```ts
export interface SelectedTimeFrame {
	start?: Date | string;
	end?: Date | string;
	label?: string;
	index?: number | null;
	date?: Date;
	/** Bucket size of the chart click that produced this frame. */
	granularity?: GraphInterval;
}
```

(`GraphInterval` is already declared earlier in this same file at ~line 162, so it is in scope.)

- [ ] **Step 2: Stamp granularity in SpendingGraph**

In `src/lib/components/widgets/SpendingGraph.svelte`, replace:

```ts
            const timeFrame: SelectedTimeFrame = {
                start: startDate,
                end: endDate,
                label: formatDateLabel(selectedDate, graphState.selectedInterval, true),
            };
```

with:

```ts
            const timeFrame: SelectedTimeFrame = {
                start: startDate,
                end: endDate,
                label: formatDateLabel(selectedDate, graphState.selectedInterval, true),
                granularity: graphState.selectedInterval,
            };
```

(`graphState` and `GraphInterval` are already imported in this file.)

- [ ] **Step 3: Stamp granularity in BalanceGraph**

In `src/lib/components/widgets/BalanceGraph.svelte`, replace:

```ts
            const timeFrame: SelectedTimeFrame = {
                start: startDate,
                end: endDate,
                label: formatDateLabel(selectedDate, graphState.selectedInterval, true),
            };
```

with:

```ts
            const timeFrame: SelectedTimeFrame = {
                start: startDate,
                end: endDate,
                label: formatDateLabel(selectedDate, graphState.selectedInterval, true),
                granularity: graphState.selectedInterval,
            };
```

(`graphState` and `GraphInterval` are already imported in this file.)

- [ ] **Step 4: Verify types**

Run: `npm run check`
Expected: no new errors referencing `SelectedTimeFrame`, `SpendingGraph.svelte`, or `BalanceGraph.svelte`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/types/index.ts src/lib/components/widgets/SpendingGraph.svelte src/lib/components/widgets/BalanceGraph.svelte
git commit -m "feat(dashboard): add granularity to SelectedTimeFrame and stamp from charts"
```

---

### Task 2: Make the Categories pie respect `selectedTimeFrame`

**Files:**
- Modify: `src/lib/components/widgets/PieChart.svelte:1-46`

- [ ] **Step 1: Import the filter store**

In `src/lib/components/widgets/PieChart.svelte`, add this import alongside the other `$lib/stores` imports near the top of the `<script>` block (e.g. right after the `transactions` import on line 4):

```ts
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';
```

- [ ] **Step 2: Insert a `scopedTxns` derived and feed it into grouping**

Replace the existing `transactionGroups` derived (currently lines 37-46):

```ts
    // When in All Accounts mode, convert each transaction's amount to baseCurrency before grouping
    let transactionGroups = $derived.by(() => {
        const txs = !$activeAccount
            ? $transactions.map(t => {
                const acct = $accounts.find(a => a.id === t.account_id);
                if (!acct || acct.currency === $baseCurrency) return t;
                return { ...t, amount: toBase(Number(t.amount), acct.currency) };
            })
            : $transactions;
        return groupTransactionsByCategory(txs);
    });
```

with:

```ts
    // When in All Accounts mode, convert each transaction's amount to baseCurrency, then
    // narrow to the clicked period (any granularity) before grouping.
    let scopedTxns = $derived.by(() => {
        const base = !$activeAccount
            ? $transactions.map(t => {
                const acct = $accounts.find(a => a.id === t.account_id);
                if (!acct || acct.currency === $baseCurrency) return t;
                return { ...t, amount: toBase(Number(t.amount), acct.currency) };
            })
            : $transactions;

        const tf = $selectedTimeFrame;
        if (tf?.start != null && tf?.end != null) {
            const start = new Date(tf.start);
            const end   = new Date(tf.end);
            return base.filter(t => {
                const d = new Date(t.date);
                return d >= start && d <= end;
            });
        }
        return base;
    });

    let transactionGroups = $derived(groupTransactionsByCategory(scopedTxns));
```

- [ ] **Step 3: Verify types and lint**

Run: `npm run check && npm run lint`
Expected: no new errors referencing `PieChart.svelte`.

- [ ] **Step 4: Manual smoke check**

Run: `npm run dev`, open `http://localhost:5173`, log in, go to the dashboard.
Click a **daily** point on the Wallet chart (switch the chart to `Daily` first). Confirm the Categories pie changes to reflect only that day. Click "Clear time filter" on the chart; confirm the pie returns to all-time.

- [ ] **Step 5: Commit**

```bash
git add src/lib/components/widgets/PieChart.svelte
git commit -m "feat(dashboard): filter category pie by selected time frame"
```

---

### Task 3: Add the "Unspent" toggle (expenses-only gray slice)

**Files:**
- Modify: `src/lib/i18n/types.ts` (categories block, ~line 198)
- Modify: `src/lib/i18n/en.ts`, `it.ts`, `es.ts`, `fr.ts`, `da.ts` (categories block, line ~183-184)
- Modify: `src/lib/components/widgets/PieChart.svelte` (imports, `currentData`, header)

- [ ] **Step 1: Add the `unspent` key to the i18n schema**

In `src/lib/i18n/types.ts`, inside the `categories` block, replace:

```ts
        noCategories: string;
        spending: string;
```

with:

```ts
        noCategories: string;
        spending: string;
        unspent: string;
```

- [ ] **Step 2: Add the `unspent` translation to all five locale files**

In `src/lib/i18n/en.ts`, replace:

```ts
        noCategories:     'No categories found',
        spending:         'Spending',
```

with:

```ts
        noCategories:     'No categories found',
        spending:         'Spending',
        unspent:          'Unspent',
```

In `src/lib/i18n/it.ts`, replace:

```ts
        noCategories:     'Nessuna categoria trovata',
        spending:         'Spese',
```

with:

```ts
        noCategories:     'Nessuna categoria trovata',
        spending:         'Spese',
        unspent:          'Non speso',
```

In `src/lib/i18n/es.ts`, replace:

```ts
        noCategories:     'No se encontraron categorías',
        spending:         'Gastos',
```

with:

```ts
        noCategories:     'No se encontraron categorías',
        spending:         'Gastos',
        unspent:          'No gastado',
```

In `src/lib/i18n/fr.ts`, replace:

```ts
        noCategories:     'Aucune catégorie trouvée',
        spending:         'Dépenses',
```

with:

```ts
        noCategories:     'Aucune catégorie trouvée',
        spending:         'Dépenses',
        unspent:          'Non dépensé',
```

In `src/lib/i18n/da.ts`, replace:

```ts
        noCategories:     'Ingen kategorier fundet',
        spending:         'Forbrug',
```

with:

```ts
        noCategories:     'Ingen kategorier fundet',
        spending:         'Forbrug',
        unspent:          'Ubrugt',
```

- [ ] **Step 3: Import `forStats` in PieChart**

In `src/lib/components/widgets/PieChart.svelte`, replace:

```ts
    import { groupTransactionsByCategory } from '$lib/utils.svelte';
```

with:

```ts
    import { groupTransactionsByCategory, forStats } from '$lib/utils.svelte';
```

- [ ] **Step 4: Add the `showUnspent` state**

In `src/lib/components/widgets/PieChart.svelte`, immediately after the `viewIndex` declaration (line 34 `let viewIndex: number = $state(1);`), add:

```ts
    let showUnspent: boolean = $state(false);
```

- [ ] **Step 5: Rewrite `currentData` to append the unspent slice**

Replace:

```ts
    let currentData = $derived(pieData[viewIndex]);
```

with:

```ts
    let currentData = $derived.by(() => {
        const data = [...pieData[viewIndex]];
        if (views[viewIndex] === 'expense' && showUnspent) {
            const income = forStats(scopedTxns)
                .filter(tx => tx.income)
                .reduce((sum, tx) => sum + Math.abs(Number(tx.amount)), 0);
            const spent = data.reduce((sum, d) => sum + Math.abs(d.total), 0);
            const unspent = income - spent;
            if (unspent > 0) {
                data.push({
                    name: t('categories.unspent'),
                    total: unspent,
                    hex_color: $themeStore === 'dark' ? '#52525b' : '#d4d4d4',
                    icon: undefined,
                    income: false,
                });
            }
        }
        return data;
    });
```

(The appended object matches the `CategoryGroup` shape `{ name, total, hex_color, icon?, income }`. Because it joins `currentData`, the existing legend/tooltip percentage math `Math.abs(total) / Σ Math.abs(currentData.total)` recomputes every slice against income. `$themeStore` is already imported.)

- [ ] **Step 6: Wrap the header's right side and add the Unspent pill**

In the same file, the card header currently ends the right side with the Income/Expense toggle group. Replace this block:

```svelte
        <div role="group" aria-label="Category view" class="flex items-center bg-surface-hover rounded-md p-0.5 gap-0.5">
            <button
                aria-pressed={viewIndex === 0}
```

with:

```svelte
        <div class="flex items-center gap-2">
            {#if viewIndex === 1}
                <button
                    type="button"
                    aria-pressed={showUnspent}
                    onclick={() => showUnspent = !showUnspent}
                    class="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-md cursor-pointer transition-colors duration-150
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                        {showUnspent
                            ? 'bg-surface-hover text-foreground'
                            : 'text-muted-foreground hover:text-foreground'}"
                >
                    <span class="size-2.5 rounded-full" style="background-color: {$themeStore === 'dark' ? '#52525b' : '#d4d4d4'};" aria-hidden="true"></span>
                    {t('categories.unspent')}
                </button>
            {/if}

            <div role="group" aria-label="Category view" class="flex items-center bg-surface-hover rounded-md p-0.5 gap-0.5">
            <button
                aria-pressed={viewIndex === 0}
```

Then find the closing of the original toggle group `</div>` (the one that closes `role="group"`, right before the header's outer `</div>` — currently line 222-223):

```svelte
            </button>
        </div>
    </div>
```

and replace it with an extra closing `</div>` for the new wrapper:

```svelte
            </button>
            </div>
        </div>
    </div>
```

> **Executor note:** the snippet above appears once at the end of the `card-header`. If the exact-match is ambiguous, locate the `<button ... onclick={() => viewIndex = 1}>` … `</button>` (the Expenses toggle, currently ending ~line 221), then ensure its parent `role="group"` div and the new `flex items-center gap-2` wrapper are both closed before `card-header` closes. The result: `card-header > [title div] + [wrapper div(gap-2) > (optional unspent pill) + (role=group toggle)]`.

- [ ] **Step 7: Verify types and lint**

Run: `npm run check && npm run lint`
Expected: no new errors referencing `PieChart.svelte` or any `i18n/*.ts` file. (A missing `unspent` key in any locale or in `types.ts` will surface here as a TypeScript error — fix until clean.)

- [ ] **Step 8: Manual check**

With `npm run dev` running: on the dashboard Categories widget in **Expenses** view, click the "Unspent" pill. Confirm a gray "Unspent" wedge appears, the legend lists it with its %, and percentages now read as share of income. Switch to **Income** view: the pill disappears and no gray slice shows. Switch back; toggle off.

- [ ] **Step 9: Commit**

```bash
git add src/lib/components/widgets/PieChart.svelte src/lib/i18n/types.ts src/lib/i18n/en.ts src/lib/i18n/it.ts src/lib/i18n/es.ts src/lib/i18n/fr.ts src/lib/i18n/da.ts
git commit -m "feat(dashboard): add unspent slice toggle to category pie"
```

---

### Task 4: Add a period chip to the Categories header

**Files:**
- Modify: `src/lib/components/widgets/PieChart.svelte` (imports, clear handler, header)

- [ ] **Step 1: Import `Clock` and `X` icons**

In `src/lib/components/widgets/PieChart.svelte`, replace:

```ts
    import { ChartPie, Triangle } from 'lucide-svelte';
```

with:

```ts
    import { ChartPie, Triangle, Clock, X } from 'lucide-svelte';
```

- [ ] **Step 2: Add a clear handler**

Immediately after the `showUnspent` state added in Task 3 Step 4, add:

```ts
    const clearTimeFrameFilter = () => selectedTimeFrame.set(null);
```

- [ ] **Step 3: Render the chip as the first child of the header's right-side wrapper**

In the header wrapper added in Task 3 Step 6 (`<div class="flex items-center gap-2">`), insert the chip immediately after the wrapper's opening tag and before the `{#if viewIndex === 1}` Unspent pill block:

```svelte
        <div class="flex items-center gap-2">
            {#if $selectedTimeFrame}
                <div class="badge-neutral flex items-center gap-2">
                    <Clock class="size-3.5" aria-hidden="true" />
                    <span>{$selectedTimeFrame.label}</span>
                    <button
                        onclick={clearTimeFrameFilter}
                        class="ml-0.5 hover:opacity-75 transition-opacity"
                        aria-label={t('common.clearFilter')}
                    >
                        <X class="size-3" aria-hidden="true" />
                    </button>
                </div>
            {/if}
            {#if viewIndex === 1}
```

(`badge-neutral` is a global utility defined in `src/app.css`; `selectedTimeFrame` was imported in Task 2; `common.clearFilter` already exists in i18n.)

- [ ] **Step 4: Verify types and lint**

Run: `npm run check && npm run lint`
Expected: no new errors referencing `PieChart.svelte`.

- [ ] **Step 5: Manual check**

With `npm run dev` running: click any chart point. Confirm a "period" chip (clock + label + ×) shows in the Categories header. Click its × — confirm the pie returns to all-time and the chart point deselects.

- [ ] **Step 6: Commit**

```bash
git add src/lib/components/widgets/PieChart.svelte
git commit -m "feat(dashboard): show period chip in category header"
```

---

### Task 5: Monthly chart clicks navigate the Transactions list instead of filtering

**Files:**
- Modify: `src/lib/components/widgets/SmallTransactionList.svelte`

- [ ] **Step 1: Import `GraphInterval`**

In `src/lib/components/widgets/SmallTransactionList.svelte`, replace:

```ts
    import { Currency, type DateGroupedTransactions } from '$lib/types';
```

with:

```ts
    import { Currency, GraphInterval, type DateGroupedTransactions } from '$lib/types';
```

- [ ] **Step 2: Add an `isMonthNav` derived**

Immediately after the state declarations (after line 26 `let monthIndex: number = $state(0);`), add:

```ts
    let isMonthNav = $derived($selectedTimeFrame?.granularity === GraphInterval.Monthly);
```

- [ ] **Step 3: Exclude monthly frames from filtering**

In the `filteredTransactions` derived, replace:

```ts
        const hasTimeFrame = $selectedTimeFrame?.start != null && $selectedTimeFrame?.end != null;
```

with:

```ts
        const hasTimeFrame = $selectedTimeFrame?.start != null && $selectedTimeFrame?.end != null && !isMonthNav;
```

- [ ] **Step 4: Guard the time-filter effect against monthly frames**

Replace:

```ts
    $effect(() => {
        const tf = $selectedTimeFrame;
        if (tf?.start != null && tf?.end != null && $transactions) {
            const start = new Date(tf.start);
            const end   = new Date(tf.end);
            timeFilteredTransactions = divideByDate($transactions.filter(tx => {
                const d = new Date(tx.date);
                return d >= start && d <= end;
            }));
        }
    });
```

with:

```ts
    $effect(() => {
        const tf = $selectedTimeFrame;
        if (tf?.start != null && tf?.end != null && !isMonthNav && $transactions) {
            const start = new Date(tf.start);
            const end   = new Date(tf.end);
            timeFilteredTransactions = divideByDate($transactions.filter(tx => {
                const d = new Date(tx.date);
                return d >= start && d <= end;
            }));
        }
    });
```

- [ ] **Step 5: Add the month-navigation effect and helper**

Immediately after the effect from Step 4, add:

```ts
    $effect(() => {
        const tf = $selectedTimeFrame;
        if (tf?.granularity === GraphInterval.Monthly && tf.start != null) {
            untrack(() => navigateToDate(new Date(tf.start!)));
        }
    });

    function navigateToDate(d: Date): void {
        const y = String(d.getFullYear());
        const m = String(d.getMonth()); // divideByDate keys months 0–11
        const yi = years.indexOf(y);
        if (yi === -1) return;
        const mi = Object.keys(filteredTransactions[y] || {}).indexOf(m);
        if (mi === -1) return; // month has no transactions — no-op
        yearIndex = yi;
        monthIndex = mi;
    }
```

(`untrack` is already imported on line 14; `years` and `filteredTransactions` are derived above in this component.)

- [ ] **Step 6: Hide the chip and adjust the nav-bar visibility for monthly frames**

Replace:

```svelte
    {#if isLoaded && (hasTransactions || $selectedTimeFrame)}
        <div class="nav-bar">
            {#if $selectedTimeFrame}
```

with:

```svelte
    {#if isLoaded && (hasTransactions || ($selectedTimeFrame && !isMonthNav))}
        <div class="nav-bar">
            {#if $selectedTimeFrame && !isMonthNav}
```

- [ ] **Step 7: Verify types and lint**

Run: `npm run check && npm run lint`
Expected: no new errors referencing `SmallTransactionList.svelte`.

- [ ] **Step 8: Manual check**

With `npm run dev` running, on the dashboard:
- Switch the Wallet chart to **Monthly** and click a month with transactions → the Transactions list **navigates** to that month (month picker updates) with **no** "Time period" chip, and the Categories pie filters to that month.
- Switch the chart to **Daily**/**Weekly** and click a point → the Transactions list shows the "Time period" chip and filters; the pie filters too.

- [ ] **Step 9: Commit**

```bash
git add src/lib/components/widgets/SmallTransactionList.svelte
git commit -m "feat(dashboard): navigate transaction list on monthly chart clicks"
```

---

### Task 6: Full manual verification across themes and accounts

**Files:** none (verification only)

- [ ] **Step 1: Run the app**

Run: `npm run dev` and open `http://localhost:5173` on the dashboard.

- [ ] **Step 2: Exercise every interaction and confirm**

- Daily click → list chip + filtered rows; pie reflects the day.
- Weekly click → list chip + filtered rows; pie reflects the week.
- Monthly click → list navigates (no chip); pie reflects the month.
- Unspent toggle (Expenses): gray wedge sized to `income − spent`; percentages sum to income; hidden in Income view; no wedge when overspent (try a period where expenses exceed income, e.g. a single high-spend day).
- Categories period chip clears the filter across all three widgets.
- Click an **empty** month (Monthly view): pie shows "No results", the list stays put (no crash).
- Toggle dark mode (theme switch in header): the gray Unspent wedge and pill dot remain visible/legible.
- Switch to a single account and back to **All Accounts**: the Unspent income figure and slice totals use base-currency-normalized amounts (sanity-check magnitudes).

- [ ] **Step 3: Screenshot review**

Per `CLAUDE.md`, screenshot the dashboard from `localhost` (filtered + unspent states), compare against the intended design, and fix any visual mismatches (spacing of the new header pill/chip, wedge color contrast). Do at least two rounds.

- [ ] **Step 4: Final type/lint gate**

Run: `npm run check && npm run lint`
Expected: no new errors across all touched files.

---

## Self-Review notes

- **Spec coverage:** Goal 1 (filter both widgets) → Tasks 1+2+5. Goal 2 (monthly navigates list, pie still filters) → Tasks 1+5 (list) and Task 2 (pie filters all granularities). Goal 3 (unspent toggle) → Task 3. Confirmed decision "period chip" → Task 4. All edge cases from the spec are exercised in Task 6 Step 2.
- **Type consistency:** `granularity?: GraphInterval` (Task 1) is read as `=== GraphInterval.Monthly` (Task 5) and stamped as `graphState.selectedInterval` (Task 1) — same enum. `scopedTxns` (Task 2) is consumed by `forStats(scopedTxns)` (Task 3). The synthetic slice matches `CategoryGroup` (`icon?: string`, so `icon: undefined`). `clearTimeFrameFilter`/`showUnspent`/`navigateToDate` names are used consistently within their files.
- **No placeholders:** every code step shows complete code; i18n added to all 5 locales + schema.
