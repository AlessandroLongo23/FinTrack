<script>
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
    import { transactions } from '$lib/stores/transactions.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.svelte.js';
    import { currencies } from '$lib/stores/currency.svelte.js';
    import { monthNames, weekDays } from '$lib/data.svelte.js';
    import { ChevronLeft, ChevronRight } from 'lucide-svelte';
    import { divideByDate } from '$lib/utils.svelte.js';
    import { onMount } from 'svelte';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    
    import TransactionItem from '$lib/components/widgets/TransactionItem.svelte';
    
    let processedTransactions = $state({});
    let isLoaded = $state(false);
    let yearIndex = $state(0);
    let monthIndex = $state(0);

    let yearName = $derived(Object.keys(processedTransactions)[yearIndex]);
    let monthName = $derived(Object.keys(processedTransactions[yearName])[monthIndex]);
    let years = $derived(Object.keys(processedTransactions));
    let isFirstYear = $derived(yearIndex === 0);
    let isFirstMonth = $derived(monthIndex === 0);
    let isLastYear = $derived(yearIndex === years.length - 1);
    let isLastMonth = $derived(monthIndex === Object.keys(processedTransactions[yearName]).length - 1);
    let isTherePrevMonth = $derived(!(isFirstYear && isFirstMonth));
    let isThereNextMonth = $derived(!(isLastYear && isLastMonth));
    let hasTransactions = $derived(years.length > 0);

    onMount(() => {
        processedTransactions = divideByDate($transactions);
            
        if (hasTransactions) {
            yearIndex = years.length - 1;
            monthIndex = Object.keys(processedTransactions[years[yearIndex]]).length - 1;
        }
        
        isLoaded = true;
    })  

    $effect(() => {
        processedTransactions = divideByDate($transactions);
    })

    $effect(() => {
        if (hasTransactions) {
            yearIndex = years.length - 1;
            monthIndex = Object.keys(processedTransactions[years[yearIndex]]).length - 1;
        }
    })

    const prevMonth = () => {
        if (isFirstYear && isFirstMonth) 
            return;

        if (isFirstMonth) {
            yearIndex--;
            monthIndex = Object.keys(processedTransactions[years[yearIndex]]).length - 1;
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

<div class="flex flex-col h-full ransition-all duration-500 ease-in-out">
    <p class="{widgetTitleStyle}">Transaction List</p>

    <div class="flex flex-col gap-8 rounded-lg w-full h-full px-4 py-8 overflow-scroll scroll-hidden animate-appear {widgetStyle}">
        {#if isLoaded}
            {#if hasTransactions}
                <div class="flex flex-col gap-1 w-full items-center">
                    <p class="w-full text-sm text-center text-zinc-500">{yearName}</p>
                    
                    <div class="flex flex-row w-full justify-between items-center">
                        <button onclick={prevMonth} class="{isTherePrevMonth ? '' : 'pointer-events-none opacity-0'} p-1.5 transition-all duration-100 ease-in-out dark:text-zinc-50 text-zinc-950 dark:hover:bg-zinc-900 hover:bg-zinc-200 dark:active:bg-zinc-850 active:bg-zinc-300 rounded-lg" aria-label='previous month'>
                            <ChevronLeft/>
                        </button>
                        
                        <p class="w-full font-medium text-lg text-center dark:text-zinc-50 text-zinc-900">{monthNames[monthName].full}</p> 
                        
                        <button onclick={nextMonth} class="{isThereNextMonth ? '' : 'pointer-events-none opacity-0'} p-1.5 transition-all duration-100 ease-in-out dark:text-zinc-50 text-zinc-950 dark:hover:bg-zinc-900 hover:bg-zinc-200 dark:active:bg-zinc-850 active:bg-zinc-300 rounded-lg" aria-label='next month'>
                            <ChevronRight/>
                        </button>
                    </div>
                </div>

                <div class="flex flex-col gap-4">
                    {#if processedTransactions[yearName][monthName]}
                        {#each Object.keys(processedTransactions[yearName][monthName]).sort((a, b) => b - a) as day}
                            {@const weekDay = weekDays[processedTransactions[yearName][monthName][day][0].date.getDay()].abbr}
                            {@const dateString = `${weekDay} ${day}${day == 1 ? 'st' : day == 2 ? 'nd' : day == 3 ? 'rd' : 'th'}`}
                            {@const dayTotal = processedTransactions[yearName][monthName][day].reduce((total, t) => {
                                total += t.income ? parseFloat(t.amount) : -parseFloat(t.amount);
                                return total
                            }, 0)}

                            <div class="flex flex-col items-start gap-2">
                                <div class="flex flex-row justify-between items-center w-full px-2 text-xs text-zinc-500">
                                    <p>{dateString}</p>
                                    <p>{dayTotal > 0 ? '+' : ''}{@html formatAmount(dayTotal, currencies[$activeAccount.currency])}</p>
                                </div>
                                
                                <div class="flex flex-col items-start w-full">
                                    {#each processedTransactions[yearName][monthName][day] as transaction}
                                        <TransactionItem transaction={transaction}/>
                                    {/each}
                                </div>
                            </div>
                        {/each}
                    {/if}
                </div>
            {:else}
                <div class="flex items-center justify-center h-full">
                    <p class="text-zinc-500">No transactions</p>
                </div>
            {/if}
        {/if}
    </div>
</div>