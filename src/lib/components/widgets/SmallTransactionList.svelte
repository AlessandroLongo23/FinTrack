<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { transactions } from '$lib/stores/transactions';
    import { ChevronLeft, ChevronRight, List, Clock, X } from 'lucide-svelte';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { exchangeRates } from '$lib/stores/exchangeRates';
    import { monthNames, weekDays } from '$lib/data.svelte';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { searchStore } from '$lib/stores/search.svelte';
    import { divideByDate } from '$lib/utils.svelte';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';
    import { categories } from '$lib/stores/categories';
    import { onMount, untrack } from 'svelte';
    import { Currency, GraphInterval, type DateGroupedTransactions } from '$lib/types';

    import TransactionItem from '$lib/components/widgets/TransactionItem.svelte';
    import { t } from '$lib/i18n';
    import Searchbar from '$lib/components/widgets/Searchbar.svelte';
    import MonthPicker from '$lib/components/widgets/MonthPicker.svelte';

    let processedTransactions: DateGroupedTransactions = $state({});
    let timeFilteredTransactions: DateGroupedTransactions = $state({});
    let isLoaded: boolean = $state(false);
    let yearIndex: number = $state(0);
    let monthIndex: number = $state(0);
    let isMonthNav = $derived($selectedTimeFrame?.granularity === GraphInterval.Monthly);

    let filteredTransactions = $derived.by((): DateGroupedTransactions => {
        const hasTimeFrame = $selectedTimeFrame?.start != null && $selectedTimeFrame?.end != null && !isMonthNav;
        const base = hasTimeFrame ? timeFilteredTransactions : processedTransactions;
        if (!searchStore.query) return base;

        const query = searchStore.queryLower;
        const filtered: DateGroupedTransactions = {};
        for (const year in base) {
            filtered[year] = {};
            for (const month in base[year]) {
                filtered[year][month] = {};
                for (const day in base[year][month]) {
                    const matching = base[year][month][day].filter(t => {
                        const cat = $categories.find(c => c.id === t.category_id);
                        return (
                            t.title?.toLowerCase().includes(query) ||
                            cat?.name?.toLowerCase().includes(query)
                        );
                    });
                    if (matching.length > 0) filtered[year][month][day] = matching;
                }
                if (Object.keys(filtered[year][month]).length === 0) delete filtered[year][month];
            }
            if (Object.keys(filtered[year]).length === 0) delete filtered[year];
        }
        return filtered;
    });

    let years       = $derived(Object.keys(filteredTransactions || {}));
    let yearName    = $derived(years.at(yearIndex) ?? '');
    let monthName   = $derived(yearName ? (Object.keys(filteredTransactions[yearName]).at(monthIndex) ?? '') : '');
    let isFirstYear  = $derived(yearIndex === 0);
    let isFirstMonth = $derived(monthIndex === 0);
    let isLastYear   = $derived(yearIndex === years.length - 1);
    let isLastMonth  = $derived(monthIndex === (yearName ? Object.keys(filteredTransactions[yearName] || {}).length - 1 : 0));
    let isTherePrevMonth = $derived(!(isFirstYear && isFirstMonth));
    let isThereNextMonth = $derived(!(isLastYear && isLastMonth));
    let hasTransactions  = $derived(years.length > 0);

    const goToLatest = () => {
        if (hasTransactions) {
            yearIndex = years.length - 1;
            monthIndex = Object.keys(filteredTransactions[years[yearIndex]] || {}).length - 1;
        }
    };

    onMount(() => {
        if ($transactions) {
            processedTransactions = divideByDate($transactions);
            timeFilteredTransactions = processedTransactions;
            goToLatest();
        }
        isLoaded = true;
    });

    $effect(() => {
        processedTransactions = {};
        if ($transactions) {
            processedTransactions = divideByDate($transactions);
            // Don't snap to the latest month while a monthly chart click is driving navigation.
            untrack(() => { if (!isMonthNav) goToLatest(); });
        }
    });

    $effect(() => {
        searchStore.query; // track query changes
        untrack(() => { if (!isMonthNav) goToLatest(); });
    });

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

    $effect(() => {
        const tf = $selectedTimeFrame;
        if (tf?.granularity === GraphInterval.Monthly && tf.start != null) {
            const start = new Date(tf.start);
            untrack(() => navigateToDate(start));
        }
    });

    function navigateToDate(d: Date): void {
        // monthIndex is a position into the (search-filtered) month keys, so navigating
        // while a query is active would drift once the search is cleared — skip it.
        if (searchStore.query) return;
        const y = String(d.getFullYear());
        const m = String(d.getMonth()); // divideByDate keys months 0–11
        const yi = years.indexOf(y);
        if (yi === -1) return;
        const mi = Object.keys(filteredTransactions[y] || {}).indexOf(m);
        if (mi === -1) return; // month has no transactions — no-op
        yearIndex = yi;
        monthIndex = mi;
    }

    const clearTimeFrameFilter = () => selectedTimeFrame.set(null);

    function toBase(amount: number, currency: string): number {
        if (currency === $baseCurrency) return amount;
        if ($baseCurrency === Currency.EUR) return amount / $exchangeRates[currency];
        if (currency === Currency.EUR) return amount * $exchangeRates[$baseCurrency];
        return amount / $exchangeRates[currency] * $exchangeRates[$baseCurrency];
    }

    const prevMonth = () => {
        if (isFirstYear && isFirstMonth) return;
        if (isFirstMonth) { yearIndex--; monthIndex = Object.keys(filteredTransactions[years[yearIndex]] || {}).length - 1; }
        else monthIndex--;
    };

    const nextMonth = () => {
        if (isLastYear && isLastMonth) return;
        if (isLastMonth) { yearIndex++; monthIndex = 0; }
        else monthIndex++;
    };
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <!-- Card header: title + search — always visible -->
    <div class="card-header">
        <div class="flex items-center gap-2">
            <List class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
            <p class={widgetTitleStyle}>{t('transactions.title')}</p>
        </div>
        <Searchbar />
    </div>

    <!-- Pinned navigation bar — stays above the scroll area -->
    {#if isLoaded && (hasTransactions || ($selectedTimeFrame && !isMonthNav))}
        <div class="nav-bar">
            {#if $selectedTimeFrame && !isMonthNav}
                <div class="flex items-center">
                    <div class="badge-neutral flex items-center gap-2">
                        <Clock class="size-3.5" aria-hidden="true" />
                        <span>{t('common.timePeriod')} {$selectedTimeFrame.label}</span>
                        <button
                            onclick={clearTimeFrameFilter}
                            class="ml-0.5 hover:opacity-75 transition-opacity"
                            aria-label={t('common.clearFilter')}
                        >
                            <X class="size-3" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            {/if}

            {#if hasTransactions}
                <div class="flex items-center w-full">
                    <button
                        onclick={prevMonth}
                        class="btn-icon {isTherePrevMonth ? '' : 'pointer-events-none opacity-0'}"
                        aria-label={t('common.previousMonth')}
                    >
                        <ChevronLeft class="size-5" aria-hidden="true" />
                    </button>

                    <MonthPicker
                        {years}
                        {filteredTransactions}
                        yearIndex={yearIndex}
                        monthIndex={monthIndex}
                        onSelect={(yi, mi) => { yearIndex = yi; monthIndex = mi; }}
                    />

                    <button
                        onclick={nextMonth}
                        class="btn-icon {isThereNextMonth ? '' : 'pointer-events-none opacity-0'}"
                        aria-label={t('common.nextMonth')}
                    >
                        <ChevronRight class="size-5" aria-hidden="true" />
                    </button>
                </div>
            {/if}
        </div>
    {/if}

    <!-- Scrollable transaction list -->
    <div class="flex flex-col gap-4 w-full h-full p-4 overflow-scroll scroll-hidden">
        {#if isLoaded}
            {#if hasTransactions}
                {#if filteredTransactions[yearName]?.[monthName]}
                    {#each Object.keys(filteredTransactions[yearName][monthName]).sort((a, b) => Number(b) - Number(a)) as day}
                        {@const weekDay = weekDays[new Date(filteredTransactions[yearName][monthName][day][0].date).getDay()].abbr}
                        {@const dayNum = Number(day)}
                        {@const dateString = `${weekDay} ${day}${dayNum === 1 ? 'st' : dayNum === 2 ? 'nd' : dayNum === 3 ? 'rd' : 'th'}`}
                        {@const dayTotal = filteredTransactions[yearName][monthName][day].reduce((total: number, t) => {
                            const raw = t.income ? t.amount : -t.amount;
                            if ($activeAccount) return total + raw;
                            const acct = $accounts.find(a => a.id === t.account_id);
                            return total + toBase(raw, acct?.currency ?? $baseCurrency);
                        }, 0)}
                        {@const daySymbol = currencySymbolsMap[($activeAccount?.currency as Currency) ?? ($baseCurrency as Currency)]}

                        <div class="flex flex-col items-start gap-1.5">
                            <div class="flex justify-between items-center w-full px-2 text-xs" style="color: oklch(var(--muted-foreground));">
                                <p>{dateString}</p>
                                <p>{dayTotal > 0 ? '+' : ''}{@html formatAmount(dayTotal, daySymbol)}</p>
                            </div>

                            <div class="flex flex-col items-start w-full gap-0.5">
                                {#each filteredTransactions[yearName][monthName][day] as transaction}
                                    <TransactionItem {transaction} />
                                {/each}
                            </div>
                        </div>
                    {/each}
                {/if}
            {:else}
                <div class="flex items-center justify-center h-full">
                    <p class="text-sm" style="color: oklch(var(--muted-foreground));">
                        {searchStore.query ? t('transactions.noMatchingTransactions') : $selectedTimeFrame ? t('transactions.noTransactionsInPeriod') : t('transactions.noTransactions')}
                    </p>
                </div>
            {/if}
        {/if}
    </div>
</div>

<style>
    .nav-bar {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        padding: 0.5rem 1rem;
        border-bottom: 1px solid oklch(var(--border));
        flex-shrink: 0;
    }
</style>
