<script lang="ts">
    import { transactions } from '$lib/stores/transactions';
    import { addTransaction } from '$lib/utils/transactions.svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { exchangeRates, fetchExchangeRates } from '$lib/stores/exchangeRates';
    import { Plus, X, Triangle, ArrowRightLeft } from 'lucide-svelte';
    import { categories } from '$lib/stores/categories';
    import CategorySelect from '$lib/components/CategorySelect.svelte';
    import AccountSelect from '$lib/components/AccountSelect.svelte';
    import { fade } from 'svelte/transition';
    import { onMount } from 'svelte';
    import { Currency } from '$lib/types';
    import type { Transaction, Category } from '$lib/types';
    import Modal from '$lib/components/Modal.svelte';
    import { copyTarget } from '$lib/stores/copyTransaction.svelte';
    import { activityModal } from '$lib/stores/activityModal.svelte';
    import { t } from '$lib/i18n';

    let triggerBtn: HTMLElement | undefined = $state();
    let titleInput: HTMLInputElement | undefined = $state();
    let isLoading: boolean = $state(false);
    let activeTab: string = $state('transaction');
    let isLoadingRates: boolean = $state(false);

    let suggestions: Transaction[] = $state([]);
    let showSuggestions: boolean = $state(false);

    let amount: number = $state(0);
    let amountRaw: string = $state('');
    let title: string = $state('');
    let date: string = $state(new Date().toISOString().split('T')[0]);
    let isIncome: boolean = $state(false);
    let excluded: boolean = $state(false);
    let selectedCategory: Category | null = $state(null);
    let selectedSubcategory: Category | null = $state(null);

    let category_id: string = $derived(selectedSubcategory?.id || selectedCategory?.id || '');

    let selectedTransactionAccount: string = $state($activeAccount?.id || '');
    let fromAccount: string = $state($activeAccount?.id || '');
    let toAccount: string = $state('');
    let transferAmount: number = $state(0);
    let transferRaw: string = $state('');
    let receivingAmount: number = $state(0);
    let receivingRaw: string = $state('');
    let transferDate: string = $state(new Date().toISOString().split('T')[0]);
    let transferNote: string = $state('');
    let availableAccounts = $derived($accounts.filter(a => a.id !== fromAccount));
    let isEditingReceivingAmount: boolean = $state(false);

    let fromCurrency: Currency = $derived(fromAccount ? $accounts.find(a => a.id === fromAccount)?.currency as Currency : Currency.EUR);
    let toCurrency: Currency   = $derived(toAccount   ? $accounts.find(a => a.id === toAccount)?.currency   as Currency : Currency.EUR);
    let differentCurrencies: boolean = $derived(fromCurrency && toCurrency && fromCurrency !== toCurrency);

    let transaction: Transaction = $derived({
        id: '',
        account_id: selectedTransactionAccount,
        amount,
        title,
        date,
        income: isIncome,
        excluded,
        category_id,
        hex_color: isIncome ? '#22c55e' : '#ef4444',
    });

    function restoreCategory(catId: string | null | undefined) {
        const cat = catId ? $categories.find(c => c.id === catId) : null;
        if (cat?.parent_id) {
            selectedCategory = $categories.find(c => c.id === cat.parent_id) || null;
            selectedSubcategory = cat;
        } else if (cat?.subcategory_name) {
            selectedCategory = $categories.find(c => c.name === cat.name && !c.subcategory_name && !c.parent_id) || null;
            selectedSubcategory = cat;
        } else {
            selectedCategory = cat || null;
            selectedSubcategory = null;
        }
    }

    const handleTitleInput = (e: Event) => {
        title = (e.target as HTMLInputElement).value;
        if (title.length >= 3) {
            const uniqueSuggestions = [...new Set($transactions.filter(t => t.title.toLowerCase().includes(title.toLowerCase())).map(t => t.title))];
            suggestions = uniqueSuggestions.map(t => $transactions.find(tx => tx.title === t)).filter(Boolean).slice(0, 5) as Transaction[];
            showSuggestions = suggestions.length > 0;
        } else {
            showSuggestions = false;
        }
    };

    const selectSuggestion = (suggestion: Transaction) => {
        title = suggestion.title;
        amount = suggestion.amount;
        amountRaw = String(suggestion.amount);
        isIncome = suggestion.income;
        restoreCategory(suggestion.category_id);
        showSuggestions = false;
    };

    const toggleModal = () => { activityModal.toggle(); resetForms(); };

    const resetForms = () => {
        showSuggestions = false;
        amount = 0; amountRaw = ''; title = ''; date = new Date().toISOString().split('T')[0];
        isIncome = false; excluded = false; selectedCategory = null; selectedSubcategory = null;
        selectedTransactionAccount = $activeAccount?.id || '';
        fromAccount = $activeAccount?.id || '';
        toAccount = ''; transferAmount = 0; transferRaw = ''; receivingAmount = 0; receivingRaw = '';
        transferDate = new Date().toISOString().split('T')[0];
        transferNote = ''; isEditingReceivingAmount = false;
    };

    const handleTransactionSubmit = async (e: Event) => {
        e.preventDefault();
        isLoading = true;
        await addTransaction(transaction);
        isLoading = false;
        activityModal.close();
        resetForms();
    };

    const handleTransferSubmit = async (e: Event) => {
        e.preventDefault();
        isLoading = true;
        const fromAccountName = $accounts.find(a => a.id === fromAccount)?.name;
        const toAccountName   = $accounts.find(a => a.id === toAccount)?.name;
        const outgoingTitle = transferNote ? `Transfer to ${toAccountName} - Note: ${transferNote}` : `Transfer to ${toAccountName}`;
        const incomingTitle = transferNote ? `Transfer from ${fromAccountName} - Note: ${transferNote}` : `Transfer from ${fromAccountName}`;
        const transfersCategoryId = $categories.find(c => c.name === 'Transfers')?.id || '';
        await addTransaction({ account_id: fromAccount, amount: transferAmount, title: outgoingTitle, date: transferDate, income: false, category_id: transfersCategoryId });
        await addTransaction({ account_id: toAccount, amount: differentCurrencies ? receivingAmount : transferAmount, title: incomingTitle, date: transferDate, income: true, category_id: transfersCategoryId });
        isLoading = false;
        activityModal.close();
        resetForms();
    };

    const sanitizeAmount = (raw: string): string => {
        let v = raw.replace(/[^\d.,]/g, '').replace(',', '.');
        const p = v.split('.');
        if (p.length > 2) v = p[0] + '.' + p.slice(1).join('');
        if (p[1]?.length > 2) v = p[0] + '.' + p[1].slice(0, 2);
        return v;
    };

    const handleAmountInput = (e: Event, setNum: (n: number) => void, setStr: (s: string) => void) => {
        const input = e.target as HTMLInputElement;
        const sanitized = sanitizeAmount(input.value);
        input.value = sanitized;
        setStr(sanitized);
        setNum(parseFloat(sanitized) || 0);
    };

    const convertCurrency = (amt: number, from: Currency, to: Currency): number => {
        if (!amt || from === to || !$exchangeRates || !Object.keys($exchangeRates).length) return amt;
        if (to === Currency.EUR)   return amt / $exchangeRates[from];
        if (from === Currency.EUR) return amt * $exchangeRates[to];
        return (amt / $exchangeRates[from]) * $exchangeRates[to];
    };

    const getExchangeRate = (from: Currency, to: Currency): number | null => {
        if (from === to) return 1;
        if (!$exchangeRates || !Object.keys($exchangeRates).length) return null;
        if (to === Currency.EUR)   return 1 / $exchangeRates[from];
        if (from === Currency.EUR) return $exchangeRates[to];
        return (1 / $exchangeRates[from]) * $exchangeRates[to];
    };

    $effect(() => { if (differentCurrencies && transferAmount && !isEditingReceivingAmount) { receivingAmount = convertCurrency(transferAmount, fromCurrency, toCurrency) || 0; receivingRaw = receivingAmount.toFixed(2); } });
    $effect(() => { if (differentCurrencies && receivingAmount && isEditingReceivingAmount)  { transferAmount  = convertCurrency(receivingAmount, toCurrency, fromCurrency) || 0; transferRaw = transferAmount.toFixed(2); } });

    $effect(() => {
        if (copyTarget.value) {
            const tx = copyTarget.value;
            resetForms();
            title = tx.title;
            amount = tx.amount;
            amountRaw = String(tx.amount);
            isIncome = tx.income;
            restoreCategory(tx.category_id);
            activeTab = 'transaction';
            activityModal.open();
            copyTarget.clear();
        }
    });

    $effect(() => {
        if (activityModal.isOpen && activeTab === 'transaction') {
            // Wait a tick for the DOM to render before focusing
            setTimeout(() => titleInput?.focus(), 50);
        }
    });

    onMount(async () => {
        if (!$exchangeRates || !Object.keys($exchangeRates).length) {
            isLoadingRates = true;
            await fetchExchangeRates();
            isLoadingRates = false;
        }

        const handleKeydown = (e: KeyboardEvent) => {
            if (e.ctrlKey && e.key === 'n' && !activityModal.isOpen) {
                e.preventDefault();
                activityModal.open();
            }
        };
        document.addEventListener('keydown', handleKeydown);
        return () => document.removeEventListener('keydown', handleKeydown);
    });
</script>

<!-- Trigger button — lives in the Header -->
<button bind:this={triggerBtn} onclick={toggleModal} class="hidden md:inline-flex btn-brand" aria-haspopup="dialog" aria-expanded={activityModal.isOpen}>
    <Plus class="size-4" aria-hidden="true" />
    <span>{t('activityModal.addTransaction')}</span>
</button>

<Modal isOpen={activityModal.isOpen} onClose={toggleModal} title={t('activityModal.newActivity')} triggerElement={triggerBtn}>
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-xl);">
        <!-- Header -->
        <div class="card-header">
            <p class="section-title">{t('activityModal.newActivity')}</p>
            <button onclick={toggleModal} class="btn-icon" aria-label={t('common.closeModal')}>
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <!-- Tab bar -->
        <div class="divider flex" role="tablist">
            <button
                id="tab-transaction"
                role="tab"
                aria-selected={activeTab === 'transaction'}
                aria-controls="tab-transaction"
                onclick={() => activeTab = 'transaction'}
                class="px-6 py-3 text-sm font-medium border-b-2 transition-colors"
                style="{activeTab === 'transaction'
                    ? 'border-color: oklch(var(--brand)); color: oklch(var(--brand));'
                    : 'border-color: transparent; color: oklch(var(--muted-foreground));'}"
            >
                {t('activityModal.transaction')}
            </button>
            <button
                id="tab-transfer"
                role="tab"
                aria-selected={activeTab === 'transfer'}
                aria-controls="tab-transfer"
                onclick={() => activeTab = 'transfer'}
                class="px-6 py-3 text-sm font-medium border-b-2 transition-colors"
                style="{activeTab === 'transfer'
                    ? 'border-color: oklch(var(--brand)); color: oklch(var(--brand));'
                    : 'border-color: transparent; color: oklch(var(--muted-foreground));'}"
            >
                {t('activityModal.transfer')}
            </button>
        </div>

        <!-- Transaction form -->
        {#if activeTab === 'transaction'}
            <div role="tabpanel" aria-labelledby="tab-transaction">
            <form onsubmit={handleTransactionSubmit} class="card-body flex flex-col gap-5">
                <!-- Title + Amount (70/30) -->
                <div class="flex gap-4">
                    <div class="form-group relative" style="flex: 7;">
                        <label for="activity-title" class="label-base">{t('common.title')}</label>
                        <input
                            bind:this={titleInput}
                            type="text"
                            id="activity-title"
                            placeholder={t('activityModal.enterTitle')}
                            value={title}
                            oninput={handleTitleInput}
                            required
                            class="input-base"
                            autocomplete="off"
                            role="combobox"
                            aria-expanded={showSuggestions}
                            aria-autocomplete="list"
                            aria-controls="activity-suggestions"
                            aria-haspopup="listbox"
                        />
                        {#if showSuggestions}
                            <div
                                id="activity-suggestions"
                                role="listbox"
                                aria-label="Transaction suggestions"
                                class="card absolute top-full left-0 right-0 mt-1 overflow-hidden"
                                style="z-index: var(--z-dropdown); box-shadow: var(--shadow-lg);"
                                transition:fade={{ duration: 100 }}
                            >
                                {#each suggestions as suggestion}
                                    {@const cat = $categories.find(c => c.id === suggestion.category_id)}
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected="false"
                                        onclick={() => selectSuggestion(suggestion)}
                                        class="data-row w-full px-3 py-2 text-left flex flex-col gap-0.5"
                                    >
                                        <span class="text-sm font-medium" style="color: oklch(var(--foreground));">{suggestion.title}</span>
                                        <div class="flex justify-between text-xs" style="color: oklch(var(--muted-foreground));">
                                            <span>{cat?.name}</span>
                                            <span class="{suggestion.income ? 'amount-income' : 'amount-expense'}">{suggestion.income ? '+' : '-'}{Math.abs(suggestion.amount).toFixed(2)} {currencySymbolsMap[($activeAccount?.currency ?? $accounts.find(a => a.id === selectedTransactionAccount)?.currency) as Currency]}</span>
                                        </div>
                                    </button>
                                {/each}
                            </div>
                        {/if}
                    </div>

                    <div class="form-group" style="flex: 3;">
                        <label for="activity-amount" class="label-base">{t('common.amount')}</label>
                        <div class="flex items-center gap-2">
                            <input type="text" id="activity-amount" inputmode="decimal" placeholder="0.00"
                                value={amountRaw} oninput={(e) => handleAmountInput(e, (n) => amount = n, (s) => amountRaw = s)}
                                required class="input-base text-right" />
                            <span class="text-sm font-medium" style="color: oklch(var(--muted-foreground));">{currencySymbolsMap[($activeAccount?.currency ?? $accounts.find(a => a.id === selectedTransactionAccount)?.currency) as Currency]}</span>
                        </div>
                    </div>
                </div>

                <!-- Type + Date -->
                <div class="flex gap-4">
                    <div class="form-group">
                        <span id="type-label" class="label-base">{t('common.type')}</span>
                        <div class="flex gap-1 p-1 rounded-lg" role="group" aria-labelledby="type-label" style="background-color: oklch(var(--surface-hover));">
                            <button type="button" onclick={() => isIncome = false}
                                class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                                style="{!isIncome ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}">
                                {t('common.expense')} <Triangle class="size-3 rotate-180 text-transparent fill-danger" aria-hidden="true" />
                            </button>
                            <button type="button" onclick={() => isIncome = true}
                                class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                                style="{isIncome ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}">
                                {t('common.income')} <Triangle class="size-3 text-transparent fill-success" aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    <div class="form-group flex-1">
                        <label for="activity-date" class="label-base">{t('common.date')}</label>
                        <input type="date" id="activity-date" bind:value={date} required class="input-base" />
                    </div>
                </div>

                <!-- Account selector (only in all-accounts view) -->
                {#if !$activeAccount}
                    <div class="form-group">
                        <label class="label-base">{t('activityModal.fromAccount')}</label>
                        <AccountSelect bind:selectedAccountId={selectedTransactionAccount} />
                    </div>
                {/if}

                <!-- Category + Subcategory -->
                <CategorySelect bind:selectedCategory bind:selectedSubcategory />

                <label class="flex items-center gap-2 cursor-pointer text-sm select-none" style="color: oklch(var(--muted-foreground));">
                    <input type="checkbox" bind:checked={excluded} class="size-4 cursor-pointer accent-current" />
                    <span>{t('activityModal.dontCountInStats')}</span>
                </label>

                <div class="divider pt-2">
                    <button type="submit" class="btn-brand w-full justify-center py-2.5 mt-4" disabled={isLoading || !selectedTransactionAccount}
                        aria-busy={isLoading}>
                        {isLoading ? t('activityModal.adding') : t('activityModal.addTransaction')}
                    </button>
                </div>
            </form>
            </div>

        <!-- Transfer form -->
        {:else}
            <div role="tabpanel" aria-labelledby="tab-transfer">
            <form onsubmit={handleTransferSubmit} class="card-body flex flex-col gap-5">
                <!-- From / To accounts -->
                <div class="flex gap-3 items-end">
                    <div class="form-group flex-1">
                        <label for="from-account" class="label-base">{t('activityModal.fromAccount')}</label>
                        <select id="from-account" bind:value={fromAccount} required class="input-base cursor-pointer">
                            {#each $accounts as account}
                                <option value={account.id}>{account.name} ({currencySymbolsMap[account.currency as Currency]})</option>
                            {/each}
                        </select>
                    </div>

                    <div class="pb-2 flex-shrink-0">
                        <ArrowRightLeft class="size-4" style="color: oklch(var(--muted-foreground));" aria-hidden="true" />
                    </div>

                    <div class="form-group flex-1">
                        <label for="to-account" class="label-base">{t('activityModal.toAccount')}</label>
                        <select id="to-account" bind:value={toAccount} required class="input-base cursor-pointer">
                            <option value="" disabled>{t('activityModal.selectAccount')}</option>
                            {#each availableAccounts as account}
                                <option value={account.id}>{account.name} ({currencySymbolsMap[account.currency as Currency]})</option>
                            {/each}
                        </select>
                    </div>
                </div>

                <!-- Amounts -->
                <div class="flex gap-4">
                    <div class="form-group flex-1">
                        <label for="transfer-amount" class="label-base">{t('activityModal.amountToSend')}</label>
                        <div class="flex items-center gap-2">
                            <input type="text" id="transfer-amount" inputmode="decimal" placeholder="0.00"
                                value={transferRaw}
                                oninput={(e) => { handleAmountInput(e, (n) => transferAmount = n, (s) => transferRaw = s); isEditingReceivingAmount = false; }}
                                required class="input-base text-right" />
                            <span class="text-sm" style="color: oklch(var(--muted-foreground));">
                                {fromAccount ? currencySymbolsMap[$accounts.find(a => a.id === fromAccount)?.currency as Currency] : ''}
                            </span>
                        </div>
                    </div>

                    {#if differentCurrencies}
                        <div class="form-group flex-1" transition:fade={{ duration: 200 }}>
                            <label for="receiving-amount" class="label-base">{t('activityModal.amountToReceive')}</label>
                            <div class="flex items-center gap-2">
                                <input type="text" id="receiving-amount" inputmode="decimal" placeholder="0.00"
                                    value={receivingRaw}
                                    oninput={(e) => { handleAmountInput(e, (n) => receivingAmount = n, (s) => receivingRaw = s); isEditingReceivingAmount = true; }}
                                    required class="input-base text-right" />
                                <span class="text-sm" style="color: oklch(var(--muted-foreground));">
                                    {toAccount ? currencySymbolsMap[$accounts.find(a => a.id === toAccount)?.currency as Currency] : ''}
                                </span>
                            </div>
                            <p class="text-xs mt-1" style="color: oklch(var(--muted-foreground));">
                                {#if isLoadingRates}{t('activityModal.loadingRates')}
                                {:else if getExchangeRate(fromCurrency, toCurrency) !== null}
                                    1 {fromCurrency} = {getExchangeRate(fromCurrency, toCurrency)?.toFixed(4)} {toCurrency}
                                {:else}{t('activityModal.rateUnavailable')}{/if}
                            </p>
                        </div>
                    {/if}
                </div>

                <!-- Note + Date -->
                <div class="form-group">
                    <label for="transfer-note" class="label-base">{t('activityModal.noteOptional')}</label>
                    <input type="text" id="transfer-note" placeholder={t('activityModal.addANote')} bind:value={transferNote} class="input-base" />
                </div>

                <div class="form-group">
                    <label for="transfer-date" class="label-base">{t('common.date')}</label>
                    <input type="date" id="transfer-date" bind:value={transferDate} required class="input-base" />
                </div>

                {#if differentCurrencies}
                    <div class="warning-box">
                        {t('activityModal.transferWarning')}
                    </div>
                {/if}

                <div class="divider pt-2">
                    <button type="submit" class="btn-brand w-full justify-center py-2.5 mt-4"
                        disabled={isLoading || !fromAccount || !toAccount} aria-busy={isLoading}>
                        {isLoading ? t('activityModal.processing') : t('activityModal.transferMoney')}
                    </button>
                </div>
            </form>
            </div>
        {/if}
    </div>
</Modal>
