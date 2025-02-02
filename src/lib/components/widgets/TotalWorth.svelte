<script>
    import { exchangeRates, fetchExchangeRates } from '$lib/stores/exchangeRates.svelte.js';
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
    import { currencySymbols } from '$lib/stores/currency.svelte.js';
    import { accounts } from '$lib/stores/accounts.svelte.js';
    import { onMount } from 'svelte';

    let totalWorth = $state(0);
    let baseCurrency = $state('EUR');

    onMount(async () => {
        await fetchExchangeRates();
    });

    $effect(() => {
        if ($accounts && $exchangeRates) {
            calculateTotalWorth();
        }
    });

    const calculateTotalWorth = () => {
        totalWorth = $accounts.reduce((total, account) => {
            const balance = account.balance || 0;
            if (account.currency === baseCurrency) {
                return total + balance;
            } else {
                const rate = $exchangeRates[account.currency];
                return total + (balance / rate);
            }
        }, 0);
    };
</script>

<div class="flex flex-col transition-all duration-500 ease-in-out gap-2">
    <p class="{widgetTitleStyle}">Total Worth</p>
    
    <div class="flex flex-col rounded-lg p-6 animate-appear {widgetStyle}">
        <div class="flex flex-row justify-between items-center">
            <p class="text-2xl font-bold dark:text-zinc-50 text-zinc-900">
                {totalWorth.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })} {currencySymbols[baseCurrency]}
            </p>
            
            <select
                bind:value={baseCurrency}
                class="px-3 py-1.5 text-sm rounded-md cursor-pointer select-none bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
            >
                {#each Object.keys(currencySymbols) as currency}
                    <option value={currency}>{currency}</option>
                {/each}
            </select>
        </div>
    </div>
</div> 