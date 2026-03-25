<script lang="ts">
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { switchActiveAccountData } from '$lib/stores/accountData';
    import { addAccount } from '$lib/utils/accounts.svelte';
    import { currencySymbolsMap, currenciesNameMap, currencyFlagCodesMap, baseCurrency, defaultCurrency, enabledCurrencies } from '$lib/stores/currency';
    import { exchangeRates, fetchExchangeRates } from '$lib/stores/exchangeRates';
    import { colors } from '$lib/stores/appearance';
    import { ChevronDown, Plus, X, Layers } from 'lucide-svelte';
    import { fly } from 'svelte/transition';
    import { Currency } from '$lib/types';
    import type { Account, User } from '$lib/types';
    import { onMount } from 'svelte';

    import ColorPicker from '$lib/components/ColorPicker.svelte';
    import Modal from '$lib/components/Modal.svelte';
    import { t } from '$lib/i18n';

    function flagUrl(currency: Currency): string {
        return `https://flagcdn.com/w160/${currencyFlagCodesMap[currency]}.png`;
    }

    let { user }: { user: User | null } = $props();

    let isOpen = $state(false);
    let isCurrencyOpen = $state(false);
    let isModalOpen = $state(false);
    let wrapperEl: HTMLElement | undefined = $state(undefined);
    let currencyWrapperEl: HTMLElement | undefined = $state(undefined);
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

    const toggleCurrency = () => { isCurrencyOpen = !isCurrencyOpen; };
    const closeCurrency  = () => { isCurrencyOpen = false; };

    function selectCurrency(currency: Currency) {
        baseCurrency.set(currency);
        closeCurrency();
    }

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

    $effect(() => {
        if (!isCurrencyOpen) return;
        function handleOutside(e: MouseEvent) {
            if (currencyWrapperEl && !currencyWrapperEl.contains(e.target as Node)) closeCurrency();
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
            aria-label={t('accounts.switchAccount')}
        >
            {#if isAllSelected}
                <Layers class="size-3.5 flex-shrink-0" style="color: oklch(var(--muted-foreground));" aria-hidden="true" />
                <span>{t('accounts.allAccounts')}</span>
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
                aria-label={t('accounts.selectAccount')}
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
                            <span class="block font-semibold" style="color: oklch(var(--foreground));">{t('accounts.allAccounts')}</span>
                            <span class="text-xs" style="color: oklch(var(--muted-foreground));">{t('accounts.sumOfAllBalances')}</span>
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
                        <p class="px-3 py-2.5 text-sm" style="color: oklch(var(--muted-foreground));">{t('accounts.noAccounts')}</p>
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
                        <span>{t('accounts.addNewAccount')}</span>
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

            <!-- Custom currency dropdown -->
            <div class="relative" bind:this={currencyWrapperEl}>
                <!-- Trigger -->
                <button
                    onclick={toggleCurrency}
                    class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer"
                    style="background-color: {isCurrencyOpen ? 'oklch(var(--surface-hover))' : 'transparent'}; color: oklch(var(--foreground));"
                    onmouseenter={(e) => { if (!isCurrencyOpen) (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'; }}
                    onmouseleave={(e) => { if (!isCurrencyOpen) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                    aria-haspopup="listbox"
                    aria-expanded={isCurrencyOpen}
                    aria-label={t('accounts.selectDisplayCurrency')}
                >
                    <img src={flagUrl($baseCurrency as Currency)} alt={$baseCurrency} class="w-5 h-auto flex-shrink-0 rounded-sm" />
                    <span>{$baseCurrency}</span>
                    <ChevronDown
                        class="size-3.5 {isCurrencyOpen ? 'rotate-180' : 'rotate-0'} transition-transform duration-200"
                        style="color: oklch(var(--muted-foreground));"
                        aria-hidden="true"
                    />
                </button>

                <!-- Dropdown panel -->
                {#if isCurrencyOpen}
                    <div
                        transition:fly={{ y: -6, duration: 150, opacity: 0 }}
                        role="listbox"
                        aria-label={t('accounts.selectDisplayCurrency')}
                        class="absolute top-full left-0 mt-2 w-72 card overflow-hidden"
                        style="box-shadow: var(--shadow-lg); z-index: var(--z-dropdown, 100);"
                    >
                        <div class="p-1.5 flex flex-col gap-0.5">
                            {#each $enabledCurrencies as currency}
                                {@const isSelected = currency === $baseCurrency}
                                {@const isDefault = currency === $defaultCurrency}
                                {@const rateEUR_this = currency === Currency.EUR ? 1 : ($exchangeRates[currency as Currency] ?? 0)}
                                {@const rateEUR_display = $baseCurrency === Currency.EUR ? 1 : ($exchangeRates[$baseCurrency] ?? 1)}
                                {@const rate = isSelected ? null : rateEUR_this / rateEUR_display}
                                <button
                                    onclick={() => selectCurrency(currency as Currency)}
                                    role="option"
                                    aria-selected={isSelected}
                                    class="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-left text-sm cursor-pointer"
                                    style="background-color: {isSelected ? 'oklch(var(--brand) / 0.07)' : 'transparent'};"
                                    onmouseenter={(e) => {
                                        (e.currentTarget as HTMLElement).style.backgroundColor = isSelected
                                            ? 'oklch(var(--brand) / 0.11)'
                                            : 'oklch(var(--surface-hover))';
                                    }}
                                    onmouseleave={(e) => {
                                        (e.currentTarget as HTMLElement).style.backgroundColor = isSelected
                                            ? 'oklch(var(--brand) / 0.07)'
                                            : 'transparent';
                                    }}
                                >
                                    <!-- Flag -->
                                    <img src={flagUrl(currency as Currency)} alt={currency} class="w-5 h-auto flex-shrink-0 rounded-sm" />

                                    <!-- Name + code -->
                                    <span class="flex-1 min-w-0">
                                        <span
                                            class="block font-semibold"
                                            style="color: {isSelected ? 'oklch(var(--brand))' : 'oklch(var(--foreground))'};"
                                        >{currency}</span>
                                        <span class="block text-xs truncate" style="color: oklch(var(--muted-foreground));">
                                            {currenciesNameMap[currency as Currency]}
                                        </span>
                                    </span>

                                    <!-- Default badge + exchange rate -->
                                    <span class="flex flex-col items-end gap-0.5 flex-shrink-0">
                                        {#if isDefault}
                                            <span
                                                class="text-xs font-medium px-1.5 py-0.5 rounded"
                                                style="background-color: oklch(var(--brand) / 0.1); color: oklch(var(--brand));"
                                            >{t('accounts.defaultBadge')}</span>
                                        {/if}
                                        {#if rate !== null}
                                            <span class="text-right">
                                                <span class="block text-xs font-semibold tabular-nums" style="color: oklch(var(--foreground));">
                                                    {currencySymbolsMap[currency as Currency]}{rate.toFixed(2)}
                                                </span>
                                                <span class="block text-xs" style="color: oklch(var(--muted-foreground));">{t('accounts.per')} {currencySymbolsMap[$baseCurrency as Currency]}1</span>
                                            </span>
                                        {/if}
                                    </span>
                                </button>
                            {/each}
                        </div>
                    </div>
                {/if}
            </div>
        </div>
    {/if}

</div>

<!-- Add Account modal -->
<Modal isOpen={isModalOpen} onClose={closeModal} title={t('accounts.addNewAccountTitle')}>
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <p class="section-title">{t('accounts.addNewAccountTitle')}</p>
            <button onclick={closeModal} class="btn-icon" aria-label={t('common.closeModal')}>
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <div class="card-body flex flex-col gap-5">
            <div class="form-group">
                <label for="switcher-account-name" class="label-base">{t('common.name')}</label>
                <input
                    type="text"
                    id="switcher-account-name"
                    bind:value={newAccount.name}
                    class="input-base"
                    placeholder={t('accounts.accountNamePlaceholder')}
                />
            </div>

            <div class="flex gap-4">
                <div class="form-group flex-1">
                    <label for="switcher-account-type" class="label-base">{t('common.type')}</label>
                    <select id="switcher-account-type" bind:value={newAccount.type} class="input-base cursor-pointer">
                        <option value="Bank">{t('common.bank')}</option>
                        <option value="Mobile">{t('common.mobile')}</option>
                    </select>
                </div>

                <div class="form-group flex-1">
                    <label for="switcher-account-currency" class="label-base">{t('common.currency')}</label>
                    <select id="switcher-account-currency" bind:value={newAccount.currency} class="input-base cursor-pointer">
                        <option value="EUR">EUR</option>
                        <option value="DKK">DKK</option>
                    </select>
                </div>

                <div class="form-group items-center">
                    <span class="label-base">{t('common.color')}</span>
                    <ColorPicker selectedColor={newAccount.hex_color} onColorSelect={handleColorSelect} />
                </div>
            </div>

            <button
                onclick={handleAddAccount}
                disabled={!newAccount.name || !newAccount.type || !newAccount.hex_color}
                class="btn-brand w-full justify-center py-2.5"
            >
                {t('accounts.addAccount')}
            </button>
        </div>
    </div>
</Modal>
