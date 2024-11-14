<script>
    import TransactionItem from '$lib/components/TransactionItem.svelte'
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
    <p class="text-white text-lg transition-all duration-500 ease-in-out {$editing ? 'mb-2' : '-mb-6 opacity-0'}">Transaction list</p>

    <div class="flex flex-col gap-8 rounded-xl w-full h-full bg-neutral-900/75 px-4 py-8 overflow-scroll scroll-hidden animate-appear">
        {#if hasLoaded}
            <div class="flex flex-col gap-2 w-full items-center">
                <p class="w-full text-center text-white">{yearName}</p>
                <div class="flex flex-row w-full justify-between items-center">
                    <button onclick={nextMonth} class="{isThereNextMonth ? '' : 'pointer-events-none opacity-0'} px-3 py-1 transition-all duration-100 ease-in-out text-white hover:bg-neutral-700/60 active:bg-neutral-700 rounded-lg" aria-label='next month'>
                        <i class="fa fa-solid fa-chevron-left"></i>
                    </button>
                    
                    <p class="w-full text-center text-2xl text-white">{monthNames[monthName].full}</p> 
                    
                    <button onclick={prevMonth} class="{isTherePrevMonth ? '' : 'pointer-events-none opacity-0'} px-3 py-1 transition-all duration-100 ease-in-out text-white hover:bg-neutral-700/60 active:bg-neutral-700 rounded-lg" aria-label='previous month'>
                        <i class="fa fa-solid fa-chevron-right"></i>
                    </button>
                </div>
            </div>

            <div class="flex flex-col gap-8">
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
                            <div class="flex flex-row justify-between items-center w-full px-2">
                                <p class="text-lg text-white">{dateString}</p>
                                {#if transactions[yearName][monthName][day].length > 1}
                                    <!-- <p class="text-sm text-white">{dayTotal > 0 ? '+' : ''}{dayTotal} DKK</p> -->
                                    <p class="text-xs {dayTotal < 0 ? 'text-red-300' : dayTotal == 0 ? 'text-white' : 'text-green-300'}">{dayTotal > 0 ? '+' : ''}{dayTotal} DKK</p>
                                {/if}
                            </div>
                            
                            {#each transactions[yearName][monthName][day] as transaction}
                                <TransactionItem transaction={transaction}/>
                            {/each}
                        </div>
                    {/each}
                {/if}
            </div>
        {/if}
    </div>
</div>