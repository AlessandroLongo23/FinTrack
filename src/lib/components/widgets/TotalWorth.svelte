<script>
    import { exchangeRates, fetchExchangeRates } from '$lib/stores/exchangeRates.svelte.js';
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
    import { currencies } from '$lib/stores/currency.svelte.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    import { accounts } from '$lib/stores/accounts.svelte.js';
    import { Coins } from 'lucide-svelte';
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
            }
            
            if (baseCurrency === 'EUR') {
                const rate = $exchangeRates[account.currency];
                return total + (balance / rate);
            }
            
            if (account.currency === 'EUR') {
                const rate = $exchangeRates[baseCurrency];
                return total + (balance * rate);
            }
            
            const rateFromEUR = $exchangeRates[baseCurrency];
            const rateToEUR = $exchangeRates[account.currency];
            return total + (balance / rateToEUR * rateFromEUR);
        }, 0);
    };
</script>

<div class="flex flex-col transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row justify-between items-center p-3 border-b">
        <div class="flex flex-row items-center gap-2 ps-2">
            <Coins class="size-5 text-zinc-900 dark:text-zinc-100" />
            <p class="{widgetTitleStyle}">Total Worth</p>
        </div>
        
        <select
            bind:value={baseCurrency}
            class="px-4 py-2 text-sm rounded-md cursor-pointer select-none bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
        >
            {#each Object.keys(currencies) as currency}
                <option value={currency}>{currency}</option>
            {/each}
        </select>
    </div>

    <div class="flex flex-row p-4">
        <p class="text-2xl font-bold dark:text-zinc-50 text-zinc-900">
            {@html formatAmount(totalWorth, currencies[baseCurrency])}
        </p>
    </div>
</div> 