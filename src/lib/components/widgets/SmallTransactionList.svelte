<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { transactions } from '$lib/stores/transactions';
    import { ChevronLeft, ChevronRight, List, Clock } from 'lucide-svelte';
    import { activeAccount } from '$lib/stores/accounts';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { monthNames, weekDays } from '$lib/data.svelte';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { searchStore } from '$lib/stores/search.svelte';
    import { divideByDate } from '$lib/utils.svelte';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';
    import { onMount } from 'svelte';
    import { Currency, type DateGroupedTransactions } from '$lib/types';

    import TransactionItem from '$lib/components/widgets/TransactionItem.svelte';
    import TransferItem from '$lib/components/widgets/TransferItem.svelte';
    import Searchbar from '$lib/components/widgets/Searchbar.svelte';

    let processedTransactions: DateGroupedTransactions = $state({});
    let timeFilteredTransactions: DateGroupedTransactions = $state({});

    let isLoaded: boolean = $state(false);
    let yearIndex: number = $state(0);
    let monthIndex: number = $state(0);

    let filteredTransactions = $derived.by((): DateGroupedTransactions => {
        const hasTimeFrame: boolean =
            $selectedTimeFrame?.start != null && $selectedTimeFrame?.end != null;
        const transactionsToFilter: DateGroupedTransactions = hasTimeFrame
            ? timeFilteredTransactions
            : processedTransactions;

        if (!searchStore.query) {
            return transactionsToFilter;
        }

        const filtered: DateGroupedTransactions = {};
        const query: string = searchStore.query.toLowerCase();

        for (const year in transactionsToFilter) {
            filtered[year] = {};
            for (const month in transactionsToFilter[year]) {
                filtered[year][month] = {};
                for (const day in transactionsToFilter[year][month]) {
                    const matchingTransactions = transactionsToFilter[year][month][day].filter(transaction =>
                        transaction.title?.toLowerCase().includes(query) ||
                        transaction.category_name?.toLowerCase().includes(query) ||
                        transaction.subcategory_name?.toLowerCase().includes(query) ||
                        transaction.amount.toString().includes(query)
                    );

                    if (matchingTransactions.length > 0) {
                        filtered[year][month][day] = matchingTransactions;
                    }
                }

                if (Object.keys(filtered[year][month]).length === 0) {
                    delete filtered[year][month];
                }
            }

            if (Object.keys(filtered[year]).length === 0) {
                delete filtered[year];
            }
        }

        return filtered;
    });

    let yearName = $derived(Object.keys(filteredTransactions || {}).at(yearIndex) ?? '');
    let monthName = $derived(yearName ? (Object.keys(filteredTransactions[yearName]).at(monthIndex) ?? '') : '');
    let years = $derived(Object.keys(filteredTransactions || {}));
    let isFirstYear = $derived(yearIndex === 0);
    let isFirstMonth = $derived(monthIndex === 0);
    let isLastYear = $derived(yearIndex === years.length - 1);
    let isLastMonth = $derived(monthIndex === (yearName ? Object.keys(filteredTransactions[yearName] || {}).length - 1 : 0));
    let isTherePrevMonth = $derived(!(isFirstYear && isFirstMonth));
    let isThereNextMonth = $derived(!(isLastYear && isLastMonth));
    let hasTransactions = $derived(years.length > 0);

    onMount(() => {
        if ($transactions) {
            processedTransactions = divideByDate($transactions);
            timeFilteredTransactions = processedTransactions;
            
            if (hasTransactions) {
                yearIndex = years.length - 1;
                monthIndex = Object.keys(filteredTransactions[years[yearIndex]] || {}).length - 1;
            }
        }
        
        isLoaded = true;
    });

    $effect(() => {
        processedTransactions = {};
        if ($transactions) {
            processedTransactions = divideByDate($transactions);

            if (hasTransactions) {
                yearIndex = years.length - 1;
                monthIndex = Object.keys(filteredTransactions[years[yearIndex]] || {}).length - 1;
            }
        }
    });

    $effect(() => {
        const tf = $selectedTimeFrame;
        if (tf?.start != null && tf?.end != null && $transactions) {
            const start: Date = new Date(tf.start);
            const end: Date = new Date(tf.end);
            const filteredTxs = $transactions.filter((tx) => {
                const txDate: Date = new Date(tx.date);
                return txDate >= start && txDate <= end;
            });

            timeFilteredTransactions = divideByDate(filteredTxs);
        }
    });

    const clearTimeFrameFilter = () => {
        selectedTimeFrame.set(null);
    };

    const prevMonth = () => {
        if (isFirstYear && isFirstMonth) 
            return;

        if (isFirstMonth) {
            yearIndex--;
            monthIndex = Object.keys(filteredTransactions[years[yearIndex]] || {}).length - 1;
        } else {
            monthIndex--;
        }
    }

    const nextMonth = () => {
        if (isLastYear && isLastMonth) 
            return;

        if (isLastMonth) {
            yearIndex++;
            monthIndex = 0;
        } else {
            monthIndex++;
        }
    }
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row items-center justify-between p-3 border-b">
        <div class="flex flex-row items-center gap-2 ps-2">
            <List class="w-5 h-5 {widgetTitleStyle}" />
            <p class="{widgetTitleStyle}">Transactions</p>
        </div>

        <Searchbar />
    </div>

    <div class="flex flex-col gap-4 w-full h-full p-4 overflow-scroll scroll-hidden">
        {#if $selectedTimeFrame}
            <div class="flex items-center">
                <div class="flex items-center gap-2 px-3 py-1.5 rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                    <Clock class="w-4 h-4" />
                    <span class="text-sm font-medium">Time period: {$selectedTimeFrame.label}</span>
                    <button 
                        onclick={clearTimeFrameFilter}
                        class="hover:text-blue-900 dark:hover:text-blue-100 transition-colors"
                        aria-label="Clear time frame filter"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                    </button>
                </div>
            </div>
        {/if}

        {#if isLoaded}
            {#if hasTransactions}
                <div class="flex flex-row w-full justify-between items-center">
                    <button onclick={prevMonth} class="{isTherePrevMonth ? '' : 'pointer-events-none opacity-0'} p-1.5 transition-all duration-100 ease-in-out dark:text-zinc-50 text-zinc-950 dark:hover:bg-zinc-900 hover:bg-zinc-200 dark:active:bg-zinc-850 active:bg-zinc-300 rounded-lg" aria-label='previous month'>
                        <ChevronLeft/>
                    </button>
                    
                    <p class="w-full font-medium text-lg text-center dark:text-zinc-50 text-zinc-900">{monthName !== '' && monthNames[Number(monthName)] ? monthNames[Number(monthName)].full : ''} {yearName}</p> 
                    
                    <button onclick={nextMonth} class="{isThereNextMonth ? '' : 'pointer-events-none opacity-0'} p-1.5 transition-all duration-100 ease-in-out dark:text-zinc-50 text-zinc-950 dark:hover:bg-zinc-900 hover:bg-zinc-200 dark:active:bg-zinc-850 active:bg-zinc-300 rounded-lg" aria-label='next month'>
                        <ChevronRight/>
                    </button>
                </div>

                <!-- Card View (Original) -->
                <div class="flex flex-col gap-4">
                    {#if filteredTransactions[yearName]?.[monthName]}
                        {#each Object.keys(filteredTransactions[yearName][monthName]).sort((a, b) => Number(b) - Number(a)) as day}
                            {@const weekDay = weekDays[new Date(filteredTransactions[yearName][monthName][day][0].date).getDay()].abbr}
                            {@const dayNum = Number(day)}
                            {@const dateString = `${weekDay} ${day}${dayNum === 1 ? 'st' : dayNum === 2 ? 'nd' : dayNum === 3 ? 'rd' : 'th'}`}
                            {@const dayTotal = filteredTransactions[yearName][monthName][day].reduce((total: number, t) => {
                                total += t.income ? t.amount : -t.amount;
                                return total;
                            }, 0)}

                            <div class="flex flex-col items-start gap-2">
                                <div class="flex flex-row justify-between items-center w-full px-2 text-xs text-zinc-500">
                                    <p>{dateString}</p>
                                    <p>{dayTotal > 0 ? '+' : ''}{@html formatAmount(dayTotal, $activeAccount ? currencySymbolsMap[$activeAccount.currency as Currency] : currencySymbolsMap[Currency.EUR])}</p>
                                </div>
                                
                                <div class="flex flex-col items-start w-full gap-1">
                                    {#each filteredTransactions[yearName][monthName][day] as transaction}
                                        {#if transaction.category_name === 'Transfers' && (transaction.subcategory_name === 'Incoming' || transaction.subcategory_name === 'Outgoing')}
                                            <TransferItem {transaction} />
                                        {:else}
                                            <TransactionItem {transaction} />
                                        {/if}
                                    {/each}
                                </div>
                            </div>
                        {/each}
                    {/if}
                </div>
            {:else}
                <div class="flex items-center justify-center h-full">
                    <p class="text-zinc-500">
                        {searchStore.query ? 'No matching transactions' : $selectedTimeFrame ? 'No transactions in this time period' : 'No transactions'}
                    </p>
                </div>
            {/if}
        {/if}
    </div>
</div>

<style>
    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
    
    .scroll-hidden {
        -ms-overflow-style: none;
        scrollbar-width: none;
    }
</style> 