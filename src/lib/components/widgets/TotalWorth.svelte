<script lang="ts">
    import { exchangeRates, fetchExchangeRates } from '$lib/stores/exchangeRates';
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { Currency } from '$lib/types';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { Coins } from 'lucide-svelte';
    import { onMount } from 'svelte';

    let totalWorth = $state(0);
    let isAllAccountsSelected = $derived($activeAccount === null);

    onMount(async () => {
        await fetchExchangeRates();
    });

    $effect(() => {
        if ($accounts && $exchangeRates) {
            calculateTotalWorth();
        }
    });

    $effect(() => {
        // Recalculate when base currency changes
        if ($baseCurrency && $accounts && $exchangeRates) {
            calculateTotalWorth();
        }
    });

    const calculateTotalWorth = () => {
        totalWorth = $accounts.reduce((total, account) => {
            const balance = account.balance || 0;
            
            if (account.currency === $baseCurrency) {
                return total + balance;
            }
            
            if ($baseCurrency === Currency.EUR) {
                const rate = $exchangeRates[account.currency];
                return total + (balance / rate);
            }
            
            if (account.currency === Currency.EUR) {
                const rate = $exchangeRates[$baseCurrency];
                return total + (balance * rate);
            }
            
            const rateFromEUR = $exchangeRates[$baseCurrency];
            const rateToEUR = $exchangeRates[account.currency];
            return total + (balance / rateToEUR * rateFromEUR);
        }, 0);
    };

    const toggleAllAccounts = () => {
        if ($activeAccount) {
            // Deselect active account to show all transactions
            activeAccount.set(undefined);
        } else if ($accounts.length > 0) {
            // If in all accounts view, select the first account
            activeAccount.set($accounts[0]);
        }
    };
</script>

<div class="flex flex-col transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row justify-between items-center p-3 border-b">
        <div class="flex flex-row items-center gap-2 ps-2">
            <Coins class="size-5 text-zinc-900 dark:text-zinc-100" />
            <p class="{widgetTitleStyle}">Total Worth</p>
        </div>
        
        <select
            bind:value={$baseCurrency}
            class="px-4 py-2 text-sm rounded-md cursor-pointer select-none bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
        >
            {#each Object.keys(currencySymbolsMap) as currency}
                <option value={currency}>{currency}</option>
            {/each}
        </select>
    </div>

    <div 
        class="flex flex-row p-4 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 {isAllAccountsSelected ? 'bg-zinc-100 dark:bg-zinc-800' : ''} transition-colors duration-200 rounded-lg m-2"
        role="button"
        tabindex="0"
        onclick={toggleAllAccounts}
        onkeydown={(e) => e.key === 'Enter' && toggleAllAccounts()}
    >
        <div class="flex flex-col w-full">
            <div class="flex flex-row items-center justify-between">
                <p class="text-2xl font-bold dark:text-zinc-50 text-zinc-900">
                    {@html formatAmount(totalWorth, currencySymbolsMap[$baseCurrency])}
                </p>
                
                {#if isAllAccountsSelected}
                    <span class="text-xs font-medium bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded-md">
                        All Accounts
                    </span>
                {/if}
            </div>
            
            <p class="text-xs text-zinc-500 mt-1">
                {#if isAllAccountsSelected}
                    Click to select an account
                {:else}
                    Click to view all accounts
                {/if}
            </p>
        </div>
    </div>
</div> 