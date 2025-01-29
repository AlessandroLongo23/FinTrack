<script>
    import { widgetStyle } from '$lib/stores/appearance.svelte.js';
    import { monthNames, weekDays } from '$lib/data.svelte.js';
    import { ChevronLeft, ChevronRight } from 'lucide-svelte';
    import { divideByDate } from '$lib/utils.svelte.js';
    import { editing } from '$lib/stores.svelte.js';
    import { supabase } from '$lib/supabase.js';
    import { onMount } from 'svelte';
    
    import TransactionItem from '$lib/components/widgets/TransactionItem.svelte';
    
    const { width, height, user } = $props();

    let transactions = $state([]);

    let yearIndex = $state(0);
    let monthIndex = $state(0);
    let years = $state([]);
    let isLoaded = $state(false);

    let yearName = $derived(isLoaded ? years[yearIndex] : '');
    let monthName = $derived(isLoaded ? Object.keys(transactions[yearName])[monthIndex] : '');
    let isFirstYear = $derived(isLoaded ? yearIndex === 0 : false);
    let isFirstMonth = $derived(isLoaded ? monthIndex === 0 : false);
    let isLastYear = $derived(isLoaded ? yearIndex === years.length - 1 : false);
    let isLastMonth = $derived(isLoaded ? monthIndex === Object.keys(transactions[yearName]).length - 1 : false);

    let isTherePrevMonth = $state(false);
    let isThereNextMonth = $state(false);
    
    onMount(async() => {
        const { data: accountsData, error: accountError } = await supabase
            .from('accounts')
            .select('*')
            .eq('user_id', user.id);

        if (accountError) 
            throw accountError;

        let account = accountsData[0];

        const { data: transactionsData, error: transactionError } = await supabase
            .from('transactions')
            .select('*')
            .eq('account_id', account.id);

        if (transactionError) 
            throw transactionError;
        
        transactions = divideByDate(transactionsData);

        years = Object.keys(transactions);
        
                yearIndex = years.length - 1;
        monthIndex = Object.keys(transactions[years[yearIndex]]).length - 1;
        
                isLoaded = true;
    })

    $effect(() => {
        isTherePrevMonth = !(isFirstYear && isFirstMonth);
        isThereNextMonth = !(isLastYear && isLastMonth);
    })

    const prevMonth = () => {
        if (isFirstYear && isFirstMonth) 
            return;

        if (isFirstMonth) {
            yearIndex--;
            monthIndex = Object.keys(transactions[years[yearIndex]]).length - 1;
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

<div class="flex flex-col {width} {height} p-2 transition-all duration-500 ease-in-out">

    <p class="text-zinc-50 text-lg transition-all duration-500 ease-in-out {$editing ? 'mb-2' : '-mb-6 opacity-0'}">Transaction list</p>

    <div class="flex flex-col gap-8 rounded-lg w-full h-full px-4 py-8 overflow-scroll scroll-hidden animate-appear {widgetStyle}">
        {#if isLoaded}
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
                {#if transactions[yearName][monthName]}
                    {#each Object.keys(transactions[yearName][monthName]).sort((a, b) => b - a) as day}
                        {@const weekDay = weekDays[transactions[yearName][monthName][day][0].date.getDay()].abbr}
                        {@const dateString = `${weekDay} ${day}${day == 1 ? 'st' : day == 2 ? 'nd' : day == 3 ? 'rd' : 'th'}`}
                        {@const dayTotal = transactions[yearName][monthName][day].reduce((total, t) => {
                            total += t.amount;
                            return total
                        }, 0)}

                        <div class="flex flex-col items-start gap-2">
                            <div class="flex flex-row justify-between items-center w-full px-2 text-xs text-zinc-500">
                                <p>{dateString}</p>
                                <p>{dayTotal > 0 ? '+' : ''}{dayTotal.toFixed(2)} €</p>
                            </div>
                            
                            <div class="flex flex-col items-start w-full">
                                {#each transactions[yearName][monthName][day] as transaction}
                                    <TransactionItem transaction={transaction}/>
                                {/each}
                            </div>
                        </div>
                    {/each}
                {/if}
            </div>
        {/if}
    </div>
</div>