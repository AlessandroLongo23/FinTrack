<script>
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.js';
    import { transactions } from '$lib/stores/transactions.js';
    import { ChevronLeft, ChevronRight, List } from 'lucide-svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts.js';
    import { currencies } from '$lib/stores/currency.js';
    import { monthNames, weekDays } from '$lib/data.svelte.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    import { searchStore } from '$lib/stores/search.svelte.js';
    import { divideByDate } from '$lib/utils.svelte.js';
    import { onMount } from 'svelte';
    
    import TransactionItem from '$lib/components/widgets/TransactionItem.svelte';
    import TransferItem from '$lib/components/widgets/TransferItem.svelte';
    import Searchbar from '$lib/components/widgets/Searchbar.svelte';

    let processedTransactions = $state({});
    let filteredTransactions = $derived.by(() => {
        if (!searchStore.query) {
            return processedTransactions;
        }

        const filtered = {};
        const query = searchStore.query.toLowerCase();
        
        for (const year in processedTransactions) {
            filtered[year] = {};
            for (const month in processedTransactions[year]) {
                filtered[year][month] = {};
                for (const day in processedTransactions[year][month]) {
                    const matchingTransactions = processedTransactions[year][month][day].filter(transaction => 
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
    
    let isLoaded = $state(false);
    let yearIndex = $state(0);
    let monthIndex = $state(0);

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
            
            if (hasTransactions) {
                yearIndex = years.length - 1;
                monthIndex = Object.keys(filteredTransactions[years[yearIndex]] || {}).length - 1;
            }
        }
        
        isLoaded = true;
    });

    $effect(() => {
        if ($transactions) {
            processedTransactions = divideByDate($transactions);
        } else if ($transactions.length > 0) {
            processedTransactions = [];
        }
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

    <div class="flex flex-col gap-8 w-full h-full p-4 overflow-scroll scroll-hidden">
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
                        {searchStore.query ? 'No matching transactions' : 'No transactions'}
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