<script>
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.js';
    import { transactions } from '$lib/stores/transactions.js';
    import { ChevronLeft, ChevronRight, List, Clock } from 'lucide-svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts.js';
    import { currencies } from '$lib/stores/currency.js';
    import { monthNames, weekDays } from '$lib/data.svelte.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    import { searchStore } from '$lib/stores/search.svelte.js';
    import { divideByDate } from '$lib/utils.svelte.js';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte.js';
    import { onMount } from 'svelte';
    
    import TransactionItem from '$lib/components/widgets/TransactionItem.svelte';
    import TransferItem from '$lib/components/widgets/TransferItem.svelte';
    import Searchbar from '$lib/components/widgets/Searchbar.svelte';

    let processedTransactions = $state({});
    let timeFilteredTransactions = $state({});
    let timeFrameFilter = $state(null);
    
    let isLoaded = $state(false);
    let yearIndex = $state(0);
    let monthIndex = $state(0);

    // Process transactions only when transactions store changes
    $effect.root(() => {
        if ($transactions && $transactions.length > 0) {
            processedTransactions = divideByDate($transactions);
            if (isLoaded && !timeFrameFilter) {
                timeFilteredTransactions = processedTransactions;
            }
        } else {
            processedTransactions = {};
            timeFilteredTransactions = {};
        }
    });

    // Only handle selected time frame changes
    $effect.root(() => {
        timeFrameFilter = $selectedTimeFrame;
        
        if (timeFrameFilter && $transactions) {
            // Filter transactions by the selected time frame
            const filteredTxs = $transactions.filter(tx => {
                const txDate = new Date(tx.date);
                return txDate >= timeFrameFilter.start && txDate <= timeFrameFilter.end;
            });
            
            // Process the filtered transactions
            timeFilteredTransactions = divideByDate(filteredTxs);
            
            // Auto-navigate to the filtered time period if available
            if (Object.keys(timeFilteredTransactions).length > 0) {
                const selectedYear = timeFrameFilter.start.getFullYear().toString();
                const selectedMonth = timeFrameFilter.start.getMonth().toString();
                
                // Find the year index
                const filteredYears = Object.keys(timeFilteredTransactions);
                yearIndex = filteredYears.indexOf(selectedYear);
                if (yearIndex === -1) {
                    yearIndex = filteredYears.length - 1;
                }
                
                // Find the month index if year exists
                const year = filteredYears[yearIndex];
                if (year && timeFilteredTransactions[year]) {
                    const months = Object.keys(timeFilteredTransactions[year]);
                    monthIndex = months.indexOf(selectedMonth);
                    if (monthIndex === -1) {
                        monthIndex = months.length - 1;
                    }
                }
            }
        } else if (!timeFrameFilter && isLoaded) {
            // Only update on timeFrameFilter change, not when timeFilteredTransactions changes
            timeFilteredTransactions = processedTransactions;
        }
    });
    
    let filteredTransactions = $derived.by(() => {
        // Start with either time-filtered transactions or all processed transactions
        const transactionsToFilter = timeFrameFilter ? timeFilteredTransactions : processedTransactions;
        
        if (!searchStore.query) {
            return transactionsToFilter;
        }

        const filtered = {};
        const query = searchStore.query.toLowerCase();
        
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
    
    const clearTimeFrameFilter = () => {
        selectedTimeFrame.set(null);
    };
    
    let yearName = $derived(Object.keys(filteredTransactions || {}).at(yearIndex) ?? '');
    let monthName = $derived(yearName ? Object.keys(filteredTransactions[yearName]).at(monthIndex): '');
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
        {#if timeFrameFilter}
            <div class="flex items-center">
                <div class="flex items-center gap-2 px-3 py-1.5 rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                    <Clock class="w-4 h-4" />
                    <span class="text-sm font-medium">Time period: {timeFrameFilter.label}</span>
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
                    
                    <p class="w-full font-medium text-lg text-center dark:text-zinc-50 text-zinc-900">{monthName !== '' && monthNames[monthName] ? monthNames[monthName].full : ''} {yearName}</p> 
                    
                    <button onclick={nextMonth} class="{isThereNextMonth ? '' : 'pointer-events-none opacity-0'} p-1.5 transition-all duration-100 ease-in-out dark:text-zinc-50 text-zinc-950 dark:hover:bg-zinc-900 hover:bg-zinc-200 dark:active:bg-zinc-850 active:bg-zinc-300 rounded-lg" aria-label='next month'>
                        <ChevronRight/>
                    </button>
                </div>

                <!-- Card View (Original) -->
                <div class="flex flex-col gap-4">
                    {#if filteredTransactions[yearName]?.[monthName]}
                        {#each Object.keys(filteredTransactions[yearName][monthName]).sort((a, b) => b - a) as day}
                            {@const weekDay = weekDays[filteredTransactions[yearName][monthName][day][0].date.getDay()].abbr}
                            {@const dateString = `${weekDay} ${day}${day == 1 ? 'st' : day == 2 ? 'nd' : day == 3 ? 'rd' : 'th'}`}
                            {@const dayTotal = filteredTransactions[yearName][monthName][day].reduce((total, t) => {
                                total += t.income ? parseFloat(t.amount) : -parseFloat(t.amount);
                                return total
                            }, 0)}

                            <div class="flex flex-col items-start gap-2">
                                <div class="flex flex-row justify-between items-center w-full px-2 text-xs text-zinc-500">
                                    <p>{dateString}</p>
                                    <p>{dayTotal > 0 ? '+' : ''}{@html formatAmount(dayTotal, $activeAccount ? currencies[$activeAccount.currency] : 'EUR')}</p>
                                </div>
                                
                                <div class="flex flex-col items-start w-full gap-1">
                                    {#each filteredTransactions[yearName][monthName][day] as transaction}
                                        {#if transaction.category_name === 'Transfers' && (transaction.subcategory_name === 'Incoming' || transaction.subcategory_name === 'Outgoing')}
                                            <TransferItem {transaction} />
                                        {:else}
                                            <TransactionItem {transaction} expanded={false} />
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
                        {searchStore.query ? 'No matching transactions' : timeFrameFilter ? 'No transactions in this time period' : 'No transactions'}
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