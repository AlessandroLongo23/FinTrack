<script>
    import { loadTransactions } from '$lib/stores/transactions.svelte.js';
    import { transactions } from '$lib/stores/transactions.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.svelte.js';
    import { widgetStyle } from '$lib/stores/appearance.svelte.js';
    import { monthNames, weekDays } from '$lib/data.svelte.js';
    import { ChevronLeft, ChevronRight } from 'lucide-svelte';
    import { divideByDate } from '$lib/utils.svelte.js';
    import { onMount } from 'svelte';
    
    import TransactionItem from '$lib/components/widgets/TransactionItem.svelte';
    
    let yearIndex = $state(0);
    let monthIndex = $state(0);
    // let years = $state([]);
    let isLoaded = $state(false);

    let yearName = $state('');
    let monthName = $state('');

    let isFirstYear = $state(false);
    let isFirstMonth = $state(false);
    let isLastYear = $state(false);
    let isLastMonth = $state(false);

    let isTherePrevMonth = $state(false);
    let isThereNextMonth = $state(false);
    let hasTransactions = $state(false);

    let processedTransactions = $state([]);

    onMount(() => {
        processedTransactions = divideByDate($transactions);
        years = Object.keys(processedTransactions);
            
        hasTransactions = years.length > 0;
        
        if (hasTransactions) {
            yearIndex = years.length - 1;
            yearName = years[yearIndex];

            monthIndex = Object.keys(processedTransactions[years[yearIndex]]).length - 1;
            monthName = Object.keys(processedTransactions[yearName])[monthIndex];
        
            isFirstYear = yearIndex === 0;
            isLastYear = yearIndex === years.length - 1;
            isFirstMonth = monthIndex === 0;
            isLastMonth = monthIndex === Object.keys(processedTransactions[yearName]).length - 1;
        }
        
        isLoaded = true;
    })  

    $effect(() => {
        processedTransactions = divideByDate($transactions);
    })

    let years = $derived(Object.keys(processedTransactions));

    $effect(() => {
        isTherePrevMonth = !(isFirstYear && isFirstMonth);
        isThereNextMonth = !(isLastYear && isLastMonth);
    })

    const prevMonth = () => {
        if (isFirstYear && isFirstMonth) 
            return;

        if (isFirstMonth) {
            yearIndex--;
            yearName = years[yearIndex];

            monthIndex = Object.keys(processedTransactions[years[yearIndex]]).length - 1;
            monthName = Object.keys(processedTransactions[yearName])[monthIndex];   
        } else {
            monthIndex--;
            monthName = Object.keys(processedTransactions[yearName])[monthIndex];
        }

        isFirstMonth = monthIndex === 0;
        isLastMonth = monthIndex === Object.keys(processedTransactions[yearName]).length - 1;

        isFirstYear = yearIndex === 0;
        isLastYear = yearIndex === years.length - 1;
    }

    const nextMonth = () => {
        if (isLastYear && isLastMonth) 
            return;

        if (isLastMonth) {
            yearIndex++;
            yearName = years[yearIndex];

            monthIndex = 0;
            monthName = Object.keys(processedTransactions[yearName])[monthIndex];
        } else {
            monthIndex++;
            monthName = Object.keys(processedTransactions[yearName])[monthIndex];
        }

        isFirstMonth = monthIndex === 0;
        isLastMonth = monthIndex === Object.keys(processedTransactions[yearName]).length - 1;

        isFirstYear = yearIndex === 0;
        isLastYear = yearIndex === years.length - 1;
    }
</script>

<div class="flex flex-col h-full p-2 transition-all duration-500 ease-in-out">
    <p class="text-xl font-semibold text-zinc-900 dark:text-zinc-50 ms-2 mb-2">Transaction List</p>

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
                                total += t.amount;
                                return total
                            }, 0)}

                            <div class="flex flex-col items-start gap-2">
                                <div class="flex flex-row justify-between items-center w-full px-2 text-xs text-zinc-500">
                                    <p>{dateString}</p>
                                    <p>{dayTotal > 0 ? '+' : ''}{dayTotal.toFixed(2)} €</p>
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