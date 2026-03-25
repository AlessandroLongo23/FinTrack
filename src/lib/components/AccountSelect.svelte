<script lang="ts">
    import { accounts as accountsStore } from '$lib/stores/accounts';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { normalizeColor } from '$lib/utils/color';
    import { ChevronDown } from 'lucide-svelte';
    import { fade } from 'svelte/transition';
    import { Currency } from '$lib/types';
    import type { Account } from '$lib/types';

    let {
        selectedAccountId = $bindable(''),
        availableAccounts,
        onchange,
    }: {
        selectedAccountId: string;
        availableAccounts?: Account[];
        onchange?: () => void;
    } = $props();

    let showDropdown = $state(false);

    let accountList  = $derived(availableAccounts ?? $accountsStore);
    let selectedAccount = $derived(
        accountList.find(a => a.id === selectedAccountId) ??
        $accountsStore.find(a => a.id === selectedAccountId)
    );
</script>

<div class="relative">
    <button
        type="button"
        onclick={() => showDropdown = !showDropdown}
        onblur={() => setTimeout(() => showDropdown = false, 150)}
        class="input-base flex items-center gap-2 text-left w-full cursor-pointer"
    >
        {#if selectedAccount}
            {@const c = normalizeColor(selectedAccount.hex_color)}
            <span class="size-2.5 rounded-full shrink-0" style="background: {c};"></span>
            <span class="flex-1 truncate text-sm" style="color: oklch(var(--foreground));">{selectedAccount.name}</span>
            <span class="text-xs shrink-0" style="color: oklch(var(--muted-foreground));">{currencySymbolsMap[selectedAccount.currency as Currency]}</span>
        {:else}
            <span class="flex-1 text-sm" style="color: oklch(var(--muted-foreground));">Select account</span>
        {/if}
        <ChevronDown class="size-4 shrink-0 transition-transform duration-150 {showDropdown ? 'rotate-180' : ''}"
            style="color: oklch(var(--muted-foreground));" />
    </button>

    {#if showDropdown}
        <div class="card absolute top-full left-0 right-0 mt-1 max-h-52 overflow-y-auto"
            style="z-index: var(--z-dropdown); box-shadow: var(--shadow-lg);"
            transition:fade={{ duration: 100 }}>
            {#each accountList as account (account.id)}
                {@const c = normalizeColor(account.hex_color)}
                <button type="button"
                    onclick={() => { selectedAccountId = account.id; showDropdown = false; onchange?.(); }}
                    class="data-row w-full px-3 py-2.5 text-left flex items-center gap-2.5"
                    style="{selectedAccountId === account.id ? `background: color-mix(in oklch, ${c} 8%, oklch(var(--surface-hover)));` : ''}">
                    <span class="size-2.5 rounded-full shrink-0" style="background: {c};"></span>
                    <span class="flex-1 truncate text-sm" style="color: oklch(var(--foreground));">{account.name}</span>
                    <span class="text-xs" style="color: oklch(var(--muted-foreground));">{currencySymbolsMap[account.currency as Currency]}</span>
                </button>
            {/each}
        </div>
    {/if}
</div>
