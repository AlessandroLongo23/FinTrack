<script lang="ts">
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { switchActiveAccountData } from '$lib/stores/accountData';
    import { addAccount } from '$lib/utils/accounts.svelte';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { exchangeRates, fetchExchangeRates } from '$lib/stores/exchangeRates';
    import { colors } from '$lib/stores/appearance';
    import { ChevronDown, Plus, X, Layers } from 'lucide-svelte';
    import { fly } from 'svelte/transition';
    import { Currency } from '$lib/types';
    import type { Account, User } from '$lib/types';
    import { onMount } from 'svelte';

    import ColorPicker from '$lib/components/ColorPicker.svelte';
    import Modal from '$lib/components/Modal.svelte';

    let { user }: { user: User | null } = $props();

    let isOpen = $state(false);
    let isModalOpen = $state(false);
    let wrapperEl: HTMLElement | undefined = $state(undefined);
    let totalWorth = $state(0);

    const isAllSelected = $derived(!$activeAccount);

    let newAccount = $state({ name: '', type: 'Bank', hex_color: colors[0].hex, currency: Currency.EUR });

    onMount(async () => { await fetchExchangeRates(); });

    $effect(() => {
        if ($accounts && $exchangeRates && $baseCurrency) {
            totalWorth = $accounts.reduce((total, account) => {
                const balance = account.balance || 0;
                if (account.currency === $baseCurrency) return total + balance;
                if ($baseCurrency === Currency.EUR) return total + (balance / $exchangeRates[account.currency]);
                if (account.currency === Currency.EUR) return total + (balance * $exchangeRates[$baseCurrency]);
                return total + (balance / $exchangeRates[account.currency] * $exchangeRates[$baseCurrency]);
            }, 0);
        }
    });

    // Format: symbol + space + digits grouped with narrow no-break space (U+202F)
    function formatBalance(amount: number, symbol: string): string {
        const [intPart, decPart] = amount.toFixed(2).split('.');
        const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
        return `${symbol}\u00A0${grouped}.${decPart}`;
    }

    const toggle = () => { isOpen = !isOpen; };
    const close  = () => { isOpen = false; };

    function selectAccount(account: Account) {
        activeAccount.set(account);
        switchActiveAccountData(account.id);
        close();
    }

    function selectAll() {
        activeAccount.set(undefined);
        close();
    }

    function openAddModal() {
        close();
        isModalOpen = true;
    }

    const closeModal = () => {
        isModalOpen = false;
        newAccount = { name: '', type: 'Bank', hex_color: colors[0].hex, currency: Currency.EUR };
    };

    const handleColorSelect = (hex_color: string) => { newAccount.hex_color = hex_color; };

    async function handleAddAccount() {
        if (!user) return;
        await addAccount(newAccount, user);
        closeModal();
    }

    $effect(() => {
        if (!isOpen) return;
        function handleOutside(e: MouseEvent) {
            if (wrapperEl && !wrapperEl.contains(e.target as Node)) close();
        }
        document.addEventListener('click', handleOutside);
        return () => document.removeEventListener('click', handleOutside);
    });
</script>

<!-- Outer flex row: switcher + optional currency picker -->
<div class="flex items-center gap-2">

    <!-- Dropdown anchor -->
    <div class="relative" bind:this={wrapperEl}>

        <!-- Trigger button -->
        <button
            onclick={toggle}
            class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer"
            style="background-color: {isOpen ? 'oklch(var(--surface-hover))' : 'transparent'}; color: oklch(var(--foreground));"
            onmouseenter={(e) => { if (!isOpen) (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'; }}
            onmouseleave={(e) => { if (!isOpen) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-label="Switch account"
        >
            {#if isAllSelected}
                <Layers class="size-3.5 flex-shrink-0" style="color: oklch(var(--muted-foreground));" aria-hidden="true" />
                <span>All Accounts</span>
            {:else if $activeAccount}
                <span class="size-2.5 rounded-full flex-shrink-0" style="background-color: {$activeAccount.hex_color};" aria-hidden="true"></span>
                <span>{$activeAccount.name}</span>
            {:else}
                <span class="size-2.5 rounded-full flex-shrink-0 bg-border" aria-hidden="true"></span>
                <span style="color: oklch(var(--muted-foreground));">No account</span>
            {/if}
            <ChevronDown
                class="size-3.5 {isOpen ? 'rotate-180' : 'rotate-0'} transition-transform duration-200"
                style="color: oklch(var(--muted-foreground));"
                aria-hidden="true"
            />
        </button>

        <!-- Dropdown panel -->
        {#if isOpen}
            <div
                transition:fly={{ y: -6, duration: 150, opacity: 0 }}
                role="listbox"
                aria-label="Select account"
                class="absolute top-full left-0 mt-2 w-72 card overflow-hidden"
                style="box-shadow: var(--shadow-lg); z-index: var(--z-dropdown, 100);"
            >
                <!-- All Accounts row -->
                <div class="p-1.5 pb-0">
                    <div
                        onclick={selectAll}
                        onkeydown={(e) => e.key === 'Enter' && selectAll()}
                        role="option"
                        tabindex="0"
                        aria-selected={isAllSelected}
                        class="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm cursor-pointer"
                        style="background-color: {isAllSelected ? 'oklch(var(--brand) / 0.07)' : 'transparent'};"
                        onmouseenter={(e) => {
                            (e.currentTarget as HTMLElement).style.backgroundColor = isAllSelected
                                ? 'oklch(var(--brand) / 0.11)'
                                : 'oklch(var(--surface-hover))';
                        }}
                        onmouseleave={(e) => {
                            (e.currentTarget as HTMLElement).style.backgroundColor = isAllSelected
                                ? 'oklch(var(--brand) / 0.07)'
                                : 'transparent';
                        }}
                    >
                        <Layers
                            class="size-3.5 flex-shrink-0"
                            style="color: {isAllSelected ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground))'};"
                            aria-hidden="true"
                        />
                        <span class="flex-1 min-w-0">
                            <span class="block font-semibold" style="color: oklch(var(--foreground));">All Accounts</span>
                            <span class="text-xs" style="color: oklch(var(--muted-foreground));">Sum of all balances</span>
                        </span>
                        <span class="text-sm font-bold tabular-nums flex-shrink-0" style="color: oklch(var(--foreground));">
                            {formatBalance(totalWorth, currencySymbolsMap[$baseCurrency as Currency])}
                        </span>
                    </div>
                </div>

                <!-- Divider -->
                <div class="divider mx-3 my-1.5"></div>

                <!-- Account rows -->
                <div class="px-1.5 pb-1.5 flex flex-col gap-0.5">
                    {#each $accounts as account (account.id)}
                        {@const isActive = account.id === $activeAccount?.id}
                        {@const symbol = currencySymbolsMap[account.currency as Currency]}
                        <button
                            onclick={() => selectAccount(account)}
                            role="option"
                            aria-selected={isActive}
                            class="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-left text-sm cursor-pointer"
                            style="background-color: {isActive ? account.hex_color + '18' : 'transparent'};"
                            onmouseenter={(e) => {
                                (e.currentTarget as HTMLElement).style.backgroundColor = isActive
                                    ? account.hex_color + '28'
                                    : 'oklch(var(--surface-hover))';
                            }}
                            onmouseleave={(e) => {
                                (e.currentTarget as HTMLElement).style.backgroundColor = isActive
                                    ? account.hex_color + '18'
                                    : 'transparent';
                            }}
                        >
                            <span
                                class="size-2.5 rounded-full flex-shrink-0"
                                style="background-color: {account.hex_color};"
                                aria-hidden="true"
                            ></span>
                            <span class="flex-1 min-w-0">
                                <span class="block font-medium truncate" style="color: oklch(var(--foreground));">{account.name}</span>
                                <span class="text-xs" style="color: oklch(var(--muted-foreground));">{account.type}</span>
                            </span>
                            <span
                                class="text-sm font-semibold tabular-nums flex-shrink-0"
                                style="color: {isActive ? account.hex_color : 'oklch(var(--foreground))'};"
                            >
                                {formatBalance(account.balance, symbol)}
                            </span>
                        </button>
                    {/each}

                    {#if $accounts.length === 0}
                        <p class="px-3 py-2.5 text-sm" style="color: oklch(var(--muted-foreground));">No accounts yet</p>
                    {/if}
                </div>

                <!-- Divider + Add New -->
                <div class="divider mx-1.5"></div>
                <div class="p-1.5">
                    <button
                        onclick={openAddModal}
                        class="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm cursor-pointer"
                        style="color: oklch(var(--muted-foreground));"
                        onmouseenter={(e) => {
                            (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))';
                            (e.currentTarget as HTMLElement).style.color = 'oklch(var(--foreground))';
                        }}
                        onmouseleave={(e) => {
                            (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                            (e.currentTarget as HTMLElement).style.color = 'oklch(var(--muted-foreground))';
                        }}
                    >
                        <Plus class="size-4" aria-hidden="true" />
                        <span>Add New Account</span>
                    </button>
                </div>
            </div>
        {/if}
    </div>

    <!-- Currency picker — only visible in All Accounts mode -->
    {#if isAllSelected}
        <div
            class="flex items-center gap-1"
            transition:fly={{ x: -4, duration: 150, opacity: 0 }}
        >
            <div class="h-4 w-px flex-shrink-0" style="background-color: oklch(var(--border));"></div>
            <select
                bind:value={$baseCurrency}
                class="px-2 py-1.5 rounded-lg text-sm font-medium cursor-pointer border-0 outline-none"
                style="background-color: transparent; color: oklch(var(--foreground));"
                onmouseenter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'; }}
                onmouseleave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                aria-label="Display currency for all accounts"
            >
                {#each Object.keys(currencySymbolsMap) as currency}
                    <option value={currency}>{currency}</option>
                {/each}
            </select>
        </div>
    {/if}

</div>

<!-- Add Account modal -->
<Modal isOpen={isModalOpen} onClose={closeModal}>
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <p class="section-title">Add New Account</p>
            <button onclick={closeModal} class="btn-icon" aria-label="Close modal">
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <div class="card-body flex flex-col gap-5">
            <div class="form-group">
                <label for="switcher-account-name" class="label-base">Name</label>
                <input
                    type="text"
                    id="switcher-account-name"
                    bind:value={newAccount.name}
                    class="input-base"
                    placeholder="Account name"
                />
            </div>

            <div class="flex gap-4">
                <div class="form-group flex-1">
                    <label for="switcher-account-type" class="label-base">Type</label>
                    <select id="switcher-account-type" bind:value={newAccount.type} class="input-base cursor-pointer">
                        <option value="Bank">Bank</option>
                        <option value="Mobile">Mobile</option>
                    </select>
                </div>

                <div class="form-group flex-1">
                    <label for="switcher-account-currency" class="label-base">Currency</label>
                    <select id="switcher-account-currency" bind:value={newAccount.currency} class="input-base cursor-pointer">
                        <option value="EUR">EUR</option>
                        <option value="DKK">DKK</option>
                    </select>
                </div>

                <div class="form-group items-center">
                    <label class="label-base">Color</label>
                    <ColorPicker selectedColor={newAccount.hex_color} onColorSelect={handleColorSelect} />
                </div>
            </div>

            <button
                onclick={handleAddAccount}
                disabled={!newAccount.name || !newAccount.type || !newAccount.hex_color}
                class="btn-brand w-full justify-center py-2.5"
            >
                Add Account
            </button>
        </div>
    </div>
</Modal>
