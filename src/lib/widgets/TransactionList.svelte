<script>
    import TransactionItem from '$lib/components/TransactionItem.svelte'
    import { ChevronLeft, ChevronRight } from 'lucide-svelte'
    import { categories, monthNames, weekDays } from '$lib/data.svelte.js'
    import { accounts, accountIndex, editing } from '$lib/stores.svelte.js'
    import { divideByDate } from '$lib/utils.svelte.js'
    import { onMount } from 'svelte';

    const props = $props();

    const transactions = $derived(divideByDate($accounts[$accountIndex].transactions))

    // let yearIndex = $state(Object.keys(transactions).length - 1);
    // let monthIndex = $state(Object.keys(transactions[Object.keys(transactions)[Object.keys(transactions).length - 1]]).length - 1);

    let yearIndex = $state();
    let monthIndex = $state();

    let yearName = $state();
    let monthName = $state();

    let hasLoaded = $state(false);

    let isTherePrevMonth = $state(false);
    let isThereNextMonth = $state(false);

    onMount(() => {
        yearIndex = Object.keys(transactions).length - 1;
        monthIndex = Object.keys(transactions[Object.keys(transactions)[Object.keys(transactions).length - 1]]).length - 1;
    
        yearName = Object.keys(transactions)[yearIndex];
        monthName = Object.keys(transactions[yearName])[monthIndex];

        hasLoaded = true;
    })

    // when account is changed
    $effect(() => {
        yearIndex = Object.keys(transactions).length - 1;
        monthIndex = Object.keys(transactions[Object.keys(transactions)[Object.keys(transactions).length - 1]]).length - 1;
    })

    // when prev/next month is clicked and when account is changed
    $effect(() => {
        yearName = Object.keys(transactions)[yearIndex];
        monthName = Object.keys(transactions[yearName])[monthIndex];
    })

    // when prev/next month is clicked and when account is changed
    $effect(() => {
        if (yearIndex == 0 && monthIndex == 0)
            isTherePrevMonth =  false;
        else
            isTherePrevMonth = true;

        if (yearIndex == Object.keys(transactions).length - 1 && monthIndex == Object.keys(transactions[yearName]).length - 1)
            isThereNextMonth = false;
        else
            isThereNextMonth = true;
    })

    const prevMonth = () => {
        if (yearIndex == 0 && monthIndex == 0)
            return;

        if (monthIndex == 0) {
            yearIndex--;
            monthIndex = Object.keys(transactions[Object.keys(transactions).length - 1]).length - 1;
        } else {
            monthIndex--;
        }
    }

    const nextMonth = () => {
        if (yearIndex == Object.keys(transactions).length - 1 && monthIndex == Object.keys(transactions[yearName]).length - 1)
            return;

        if (monthIndex == Object.keys(transactions[yearName]).length - 1) {
            yearIndex++;
            monthIndex = 0;
        } else {
            monthIndex++;
        }
    }
</script>

<div class="flex flex-col {props.width} {props.height} p-2 transition-all duration-500 ease-in-out">
    <p class="text-zinc-50 text-lg transition-all duration-500 ease-in-out {$editing ? 'mb-2' : '-mb-6 opacity-0'}">Transaction list</p>

    <div class="
        flex flex-col gap-8 rounded-lg w-full h-full px-4 py-8 overflow-scroll scroll-hidden animate-appear shadow-md
        bg-zinc-100 dark:bg-zinc-925 border border-zinc-200 dark:border-zinc-900 shadow-zinc-200 dark:shadow-black    
    ">
        {#if hasLoaded}
            <div class="flex flex-col gap-1 w-full items-center">
                <p class="w-full text-sm text-center dark:text-zinc-50 text-zinc-900">{yearName}</p>
                
                <div class="flex flex-row w-full justify-between items-center">
                    <button onclick={nextMonth} class="{isThereNextMonth ? '' : 'pointer-events-none opacity-0'} p-1.5 transition-all duration-100 ease-in-out dark:text-zinc-50 text-zinc-950 dark:hover:bg-zinc-900 hover:bg-zinc-200 dark:active:bg-zinc-850 active:bg-zinc-300 rounded-lg" aria-label='next month'>
                        <ChevronLeft/>
                    </button>
                    
                    <p class="w-full font-medium text-lg text-center dark:text-zinc-50 text-zinc-900">{monthNames[monthName].full}</p> 
                    
                    <button onclick={prevMonth} class="{isTherePrevMonth ? '' : 'pointer-events-none opacity-0'} p-1.5 transition-all duration-100 ease-in-out dark:text-zinc-50 text-zinc-950 dark:hover:bg-zinc-900 hover:bg-zinc-200 dark:active:bg-zinc-850 active:bg-zinc-300 rounded-lg" aria-label='previous month'>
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
                            let type = categories.find(c => c.name == t.category).type
                            total += type == 'income' ? t.amount : -t.amount
                            return total
                        }, 0)}

                        <div class="flex flex-col items-start gap-2">
                            <div class="flex flex-row justify-between items-center w-full px-2 text-xs text-zinc-500">
                                <p>{dateString}</p>
                                <p>{dayTotal > 0 ? '+' : ''}{dayTotal} DKK</p>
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