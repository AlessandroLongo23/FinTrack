# Dashboard Cross-Filtering & Unspent Slice — Design

**Date:** 2026-06-22
**Status:** Approved (pending spec review)

## Problem

On the Dashboard, the Wallet spending chart, the Transactions list, and the Categories
pie are only loosely connected:

- Clicking a chart point sets a shared `selectedTimeFrame` store. The **Transactions
  list** reacts to it; the **Categories pie ignores it** and always shows all-time data.
- There is no way to read the Categories breakdown for a single clicked period.
- Filtering the Transactions list to a whole month is redundant with the list's own
  month navigator — clicking a monthly point should *navigate*, not filter.
- The Categories pie cannot show how much income went *unspent*.

## Goals

1. A click on the spending chart filters **both** the Transactions list and the
   Categories pie to the clicked period.
2. When the clicked point is in **Monthly** view, the Transactions list **navigates** to
   that month (via its existing month picker) instead of applying a time-period filter.
   The Categories pie still **filters** to that month.
3. The Categories widget gains a toggle that adds a gray **"Unspent"** slice
   (`income − spent`), recomputing slice percentages against income.

Non-goals: changing the balance chart's semantics, category drill-down into the
transaction list (category → list filtering is out of scope here), or persisting filter
state across reloads.

## Confirmed decisions

- **Unspent slice scope:** Expenses view only. Hidden when overspent (`unspent ≤ 0`).
- **Percentage basis when Unspent is on:** recompute every slice against income; the pie
  sums to 100% of income ("where did my income go").
- **Categories period chip:** yes — show a period label + clear (×) in the Categories
  header, mirroring the Transactions list chip.

## Core mechanism: granularity-aware shared filter

There is one source of truth, the `selectedTimeFrame` store
(`src/lib/stores/filters.svelte.ts`). Extend `SelectedTimeFrame` with a `granularity`
field so widgets can react differently to a monthly click without introducing a second
store.

```ts
// src/lib/types/index.ts — SelectedTimeFrame (currently ~lines 281–287)
export interface SelectedTimeFrame {
    start?: Date | string;
    end?: Date | string;
    label?: string;
    index?: number | null;
    date?: Date;
    granularity?: GraphInterval; // 'Daily' | 'Weekly' | 'Monthly'
}
```

`selectedTimeFrame` is always populated on a click (the pie needs `start`/`end` for every
granularity). Only the Transactions list branches on `granularity === Monthly`.

| Widget | Daily / Weekly click | Monthly click |
|--------|----------------------|---------------|
| Transactions list | Filter to day/week + show "Time period" chip (existing) | **Navigate** to that month; no chip, no filter |
| Categories pie | Filter to day/week | Filter to that month |

### Why this approach

- **Rejected — second "navigate target" store:** doubles the wiring and creates two
  sources of truth that must be kept consistent.
- **Rejected — always filter, even monthly:** contradicts goal 2 and duplicates the
  month navigator.
- **Chosen — one field on the existing store:** reuses the store the chart already
  populates and the clear/highlight logic the chart already owns. One optional field.

## Component changes

### 1. `SpendingGraph.svelte` (and `BalanceGraph.svelte`)

In `handleTimeFrameSelection`, stamp the granularity when building the frame:

```ts
const timeFrame: SelectedTimeFrame = {
    start: startDate,
    end: endDate,
    label: formatDateLabel(selectedDate, graphState.selectedInterval, true),
    granularity: graphState.selectedInterval,
};
```

`BalanceGraph.svelte` shares `selectedTimeFrame`, so it stamps `granularity` the same way
to keep the Transactions list's navigate-vs-filter behavior consistent regardless of which
chart is active.

### 2. `PieChart.svelte` — respect the time frame

Today the pie groups all transactions. Insert a `scopedTxns` derived that applies the
currency-normalization the pie already does, then filters by `selectedTimeFrame` whenever
`start`/`end` are set — for **all** granularities:

```ts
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

All downstream derivations (`pieData`, `currentData`, legend, tooltip) flow from
`transactionGroups` unchanged.

### 3. `PieChart.svelte` — Unspent toggle

- New header pill (gray dot icon), labeled e.g. "Unspent", **visible only in the Expenses
  view** (`viewIndex === 1`), default **off** (`let showUnspent = $state(false)`).
- `currentData` becomes a `$derived.by` that appends a synthetic slice in expense view
  when the toggle is on and `unspent > 0`:

```ts
let currentData = $derived.by(() => {
    const data = [...pieData[viewIndex]].sort((a, b) => Math.abs(b.total) - Math.abs(a.total));
    if (views[viewIndex] === 'expense' && showUnspent) {
        const income = forStats(scopedTxns)
            .filter(t => t.income)
            .reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
        const spent = data.reduce((s, d) => s + Math.abs(d.total), 0);
        const unspent = income - spent;
        if (unspent > 0) {
            data.push({ name: t('categories.unspent'), total: unspent, hex_color: UNSPENT_GRAY, icon: null, income: false });
        }
    }
    return data;
});
```

Because the gray slice joins `currentData`, the existing percentage math
(`Math.abs(total) / Σ Math.abs(currentData.total)`) **automatically recomputes every slice
against income** — the chosen behavior. `UNSPENT_GRAY` is theme-aware (light: a zinc-300
gray, dark: a zinc-600 gray) so the wedge reads in both themes.

Note: amounts in `scopedTxns` are already base-currency-normalized in All-Accounts mode,
so the income sum matches the slice totals' scale.

### 4. `PieChart.svelte` — period chip

When `selectedTimeFrame` is set, render a small `Clock + label + ×` chip in the Categories
card header (same `badge-neutral` styling as the Transactions list). The × calls
`selectedTimeFrame.set(null)`.

### 5. `SmallTransactionList.svelte` — monthly navigates, not filters

- Compute `isMonthNav = $derived($selectedTimeFrame?.granularity === GraphInterval.Monthly)`.
- In the `filteredTransactions` derived, `hasTimeFrame` becomes
  `start != null && end != null && !isMonthNav` — so a monthly frame uses the full
  (navigated) dataset, not the filtered one.
- The "Time period" chip renders only when a frame is set **and** `!isMonthNav`.
- The existing time-filter `$effect` (computes `timeFilteredTransactions`) skips monthly
  frames.
- A new `$effect` navigates on monthly frames:

```ts
$effect(() => {
    const tf = $selectedTimeFrame;
    if (tf?.granularity === GraphInterval.Monthly && tf.start != null) {
        untrack(() => navigateToDate(new Date(tf.start)));
    }
});

function navigateToDate(d: Date) {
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

## Edge cases

- **Overspent period** (`income < spent`): no gray slice; the Unspent toggle still
  renders but adds nothing.
- **Empty month clicked:** pie filters to an empty set → existing "No results" state; the
  Transactions list `navigateToDate` no-ops (month key absent), so the list stays put.
- **Clear time filter:** `selectedTimeFrame.set(null)` resets the pie to all-time and the
  chart point highlight clears. A previously navigated month in the list simply remains —
  harmless, since navigation is independent of the filter.
- **Search active + monthly nav:** `filteredTransactions` is query-filtered, so a target
  month may be absent; `navigateToDate` no-ops. Acceptable.

## Testing / verification

- Daily click → list shows day chip + filtered rows; pie reflects that day.
- Weekly click → list shows week chip + filtered rows; pie reflects that week.
- Monthly click → list navigates to that month (no chip); pie reflects that month.
- Unspent toggle (expenses): gray slice appears sized to `income − spent`; slice %s sum
  to income; toggle hidden in income view; no slice when overspent.
- Period chip in Categories header clears the filter across all three widgets.
- All-Accounts mode: income sum and slices use base-currency-normalized amounts.
- Screenshot review at `http://localhost:5173` per the project screenshot workflow.

## Files touched

- `src/lib/types/index.ts` — add `granularity` to `SelectedTimeFrame`.
- `src/lib/components/widgets/SpendingGraph.svelte`
- `src/lib/components/widgets/BalanceGraph.svelte`
- `src/lib/components/widgets/PieChart.svelte`
- `src/lib/components/widgets/SmallTransactionList.svelte`
- i18n strings for "Unspent" (and reuse existing `common.timePeriod` / `common.clearFilter`).
