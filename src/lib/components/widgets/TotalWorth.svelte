<script lang="ts">
    import { exchangeRates, fetchExchangeRates } from '$lib/stores/exchangeRates';
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { Currency } from '$lib/types';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { Coins } from 'lucide-svelte';
    import { onMount } from 'svelte';
    import { t } from '$lib/i18n';

    let totalWorth = $state(0);
    const isAllAccountsSelected = $derived(!$activeAccount);

    onMount(async () => {
        await fetchExchangeRates();
    });

    $effect(() => {
        if ($accounts && $exchangeRates) calculateTotalWorth();
    });

    $effect(() => {
        if ($baseCurrency && $accounts && $exchangeRates) calculateTotalWorth();
    });

    const calculateTotalWorth = () => {
        totalWorth = $accounts.reduce((total, account) => {
            const balance = account.balance || 0;
            if (account.currency === $baseCurrency) return total + balance;
            if ($baseCurrency === Currency.EUR) return total + (balance / $exchangeRates[account.currency]);
            if (account.currency === Currency.EUR) return total + (balance * $exchangeRates[$baseCurrency]);
            return total + (balance / $exchangeRates[account.currency] * $exchangeRates[$baseCurrency]);
        }, 0);
    };

    const toggleAllAccounts = () => {
        if ($activeAccount) {
            activeAccount.set(undefined);
        } else if ($accounts.length > 0) {
            activeAccount.set($accounts[0]);
        }
    };
</script>

<div class="flex flex-col transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="card-header">
        <div class="flex items-center gap-2">
            <Coins class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
            <p class={widgetTitleStyle}>{t('dashboard.totalWorth')}</p>
        </div>
    </div>

    <div
        class="flex flex-row p-4 m-2 cursor-pointer rounded-lg transition-colors"
        style="{isAllAccountsSelected
            ? 'background-color: oklch(var(--surface-hover));'
            : 'background-color: transparent;'}"
        role="button"
        tabindex="0"
        aria-pressed={isAllAccountsSelected}
        onclick={toggleAllAccounts}
        onkeydown={(e) => e.key === 'Enter' && toggleAllAccounts()}
        onmouseenter={(e) => { if (!isAllAccountsSelected) (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'; }}
        onmouseleave={(e) => { if (!isAllAccountsSelected) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
    >
        <div class="flex flex-col w-full gap-1">
            <div class="flex items-center justify-between">
                <p class="kpi-value text-2xl">
                    {@html formatAmount(totalWorth, currencySymbolsMap[$baseCurrency])}
                </p>

                {#if isAllAccountsSelected}
                    <span class="badge-neutral">{t('totalWorth.allAccounts')}</span>
                {/if}
            </div>

            <p class="text-xs" style="color: oklch(var(--muted-foreground));">
                {isAllAccountsSelected ? t('totalWorth.clickSelectAccount') : t('totalWorth.clickViewAllAccounts')}
            </p>
        </div>
    </div>
</div>
