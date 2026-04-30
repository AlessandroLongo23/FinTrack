<script lang="ts">
    import { untrack } from 'svelte';
    import { deleteTransaction, updateTransaction } from '$lib/utils/transactions.svelte';
    import { Trash2, Triangle, X, SquarePen, ArrowRightLeft, Copy, EyeOff } from 'lucide-svelte';
    import { copyTarget } from '$lib/stores/copyTransaction.svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { categories } from '$lib/stores/categories';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { Currency } from '$lib/types';
    import Modal from '$lib/components/Modal.svelte';
    import SolarIcon from '$lib/components/SolarIcon.svelte';
    import CategorySelect from '$lib/components/CategorySelect.svelte';
    import AccountSelect from '$lib/components/AccountSelect.svelte';
    import { normalizeColor } from '$lib/utils/color';
    import { t } from '$lib/i18n';
    import type { Transaction, Category } from '$lib/types';

    type EditedTransaction = Omit<Transaction, 'amount'> & { amount: number | string; originalAccountId?: string };

    let { transaction }: { transaction: Transaction } = $props();

    let isDeleteModalOpen: boolean = $state(false);
    let isEditModalOpen:   boolean = $state(false);
    let editedTransaction: EditedTransaction = $state(untrack(() => ({ ...transaction })));
    let selectedCategory: Category | null = $state(null);
    let selectedSubcategory: Category | null = $state(null);
    let originalAccountId: string | undefined = $state(undefined);
    let showAccountChangeWarning: boolean = $state(false);

    let isAllAccountsView = $derived(!$activeAccount);
    let accountData = $derived.by(() => {
        if (!isAllAccountsView) return null;
        const acc = $accounts.find(a => a.id === transaction.account_id);
        return acc ? { name: acc.name, color: acc.hex_color } : { name: t('common.unknownAccount'), color: null };
    });
    let accountName = $derived(accountData?.name ?? null);
    let category = $derived($categories.find(c => c.id === transaction.category_id));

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

    const toggleEditModal = () => {
        isEditModalOpen = !isEditModalOpen;
        if (isEditModalOpen) {
            editedTransaction = JSON.parse(JSON.stringify(transaction)) as EditedTransaction;
            originalAccountId = editedTransaction.account_id;
            showAccountChangeWarning = false;
            restoreCategory(transaction.category_id);
        }
    };

    const formatAmountInput = (e: Event) => {
        let value = (e.target as HTMLInputElement).value.replace(/[^\d.,]/g, '').replace(',', '.');
        const parts = value.split('.');
        if (parts.length > 2) value = parts[0] + '.' + parts.slice(1).join('');
        if (parts[1]?.length > 2) value = parts[0] + '.' + parts[1].slice(0, 2);
        editedTransaction.amount = value;
    };

    const handleSubmit = (e: Event) => {
        e.preventDefault();
        const submitData = {
            ...editedTransaction,
            amount: Number(editedTransaction.amount),
            category_id: selectedSubcategory?.id || selectedCategory?.id || null,
        };
        if (originalAccountId !== submitData.account_id) submitData.originalAccountId = originalAccountId;
        updateTransaction(submitData);
        isEditModalOpen = false;
    };

    const handleAccountChange = () => {
        showAccountChangeWarning = originalAccountId !== editedTransaction.account_id;
    };

    const formatDateForInput = (date: string | null): string => {
        if (!date) return '';
        return new Date(date).toISOString().split('T')[0];
    };
</script>

<div
    role="button"
    tabindex="0"
    onclick={toggleEditModal}
    onkeydown={(e) => e.key === 'Enter' && toggleEditModal()}
    class="data-row flex justify-between items-center w-full px-3 py-2.5 rounded-lg cursor-pointer"
>
    <div class="flex flex-row gap-2">
        <div class="flex items-center gap-2">
            {#if category?.icon}
                <SolarIcon
                    name={category.icon}
                    size={20}
                    class="flex-shrink-0"
                    style="color: {normalizeColor(category.hex_color)};"
                />
            {:else}
                <div
                    class="size-3 m-1 rounded-full flex-shrink-0"
                    style="background-color: {normalizeColor(category?.hex_color)};"
                    aria-hidden="true"
                ></div>
            {/if}
        </div>

        <div class="flex flex-col">
            <p class="text-sm font-medium" style="color: oklch(var(--foreground));">{transaction.title}</p>
            <p class="text-xs" style="color: oklch(var(--muted-foreground));">
                {category?.name ?? ''}{category?.subcategory_name ? ` · ${category.subcategory_name}` : ''}
            </p>
            {#if isAllAccountsView && accountName}
                <p class="text-xs font-medium" style="color: {accountData?.color ?? 'oklch(var(--brand))'};">{accountName}</p>
            {/if}
        </div>
    </div>

    <div class="flex items-center gap-3">
        {#if transaction.excluded}
            <span class="inline-flex items-center" title={t('activityModal.dontCountInStats')} aria-label={t('activityModal.dontCountInStats')} style="color: oklch(var(--muted-foreground)); opacity: 0.7;">
                <EyeOff class="size-3.5" aria-hidden="true" />
            </span>
        {/if}
        <p class="{transaction.income ? 'amount-income' : 'amount-expense'}" style="{transaction.excluded ? 'opacity: 0.6;' : ''}">
            {transaction.income ? '+' : '-'}{@html formatAmount(transaction.amount, currencySymbolsMap[$accounts.find(a => a.id === transaction.account_id)!.currency as Currency])}
        </p>

        <div class="flex items-center">
            <button
                type="button"
                onclick={(e) => { copyTarget.set(transaction); e.stopPropagation(); }}
                class="btn-icon size-7 p-0"
                aria-label="{t('common.copy')} {transaction.title}"
            >
                <Copy class="size-3.5" aria-hidden="true" />
            </button>

            <button
                type="button"
                onclick={(e) => { isDeleteModalOpen = true; e.stopPropagation(); }}
                class="btn-icon size-7 p-0"
                aria-label="{t('common.delete')} {transaction.title}"
            >
                <Trash2 class="size-3.5" aria-hidden="true" />
            </button>
        </div>
    </div>
</div>

<!-- Delete confirmation modal -->
<Modal isOpen={isDeleteModalOpen} onClose={() => isDeleteModalOpen = false} title={t('transactions.deleteTransaction')}>
    <div class="card w-full max-w-sm" style="box-shadow: var(--shadow-lg);">
        <div class="card-body flex flex-col gap-4">
            <p class="section-title">{t('transactions.deleteTransaction')}</p>
            <p class="text-sm" style="color: oklch(var(--muted-foreground));">
                {t('transactions.deletePrefix')} <strong>{transaction.title}</strong>? {t('common.cannotBeUndone')}
            </p>
            <div class="flex justify-end gap-2 pt-1">
                <button onclick={() => isDeleteModalOpen = false} class="btn-ghost">{t('common.cancel')}</button>
                <button onclick={() => deleteTransaction(transaction)} class="btn-danger">{t('common.delete')}</button>
            </div>
        </div>
    </div>
</Modal>

<!-- Edit modal -->
<Modal isOpen={isEditModalOpen} onClose={toggleEditModal} title={t('transactions.editTransaction')}>
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <div class="flex items-center gap-2">
                <SquarePen class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
                <p class="section-title">{t('transactions.editTransaction')}</p>
            </div>
            <button onclick={toggleEditModal} class="btn-icon" aria-label={t('common.closeModal')}>
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <form class="card-body flex flex-col gap-5" onsubmit={handleSubmit}>
            <!-- Title + Amount (70/30) -->
            <div class="flex gap-4">
                <div class="form-group" style="flex: 7;">
                    <label for="edit-title" class="label-base">{t('common.title')}</label>
                    <input type="text" id="edit-title" bind:value={editedTransaction.title} required class="input-base" />
                </div>

                <div class="form-group" style="flex: 3;">
                    <label for="edit-amount" class="label-base">{t('common.amount')}</label>
                    <div class="flex items-center gap-2">
                        <input
                            type="text"
                            inputmode="decimal"
                            id="edit-amount"
                            value={editedTransaction.amount}
                            oninput={formatAmountInput}
                            required
                            class="input-base text-right"
                        />
                        <span class="text-sm font-medium" style="color: oklch(var(--muted-foreground));">
                            {currencySymbolsMap[$accounts.find(a => a.id === editedTransaction.account_id)!.currency as Currency]}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Type + Date -->
            <div class="flex gap-4">
                <div class="form-group">
                    <span id="type-label-edit" class="label-base">{t('common.type')}</span>
                    <div class="flex gap-1 p-1 rounded-lg" role="group" aria-labelledby="type-label-edit" style="background-color: oklch(var(--surface-hover));">
                        <button
                            type="button"
                            onclick={() => editedTransaction.income = false}
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                            style="{!editedTransaction.income ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}"
                        >
                            {t('common.expense')} <Triangle class="size-3 rotate-180 text-transparent fill-danger" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onclick={() => editedTransaction.income = true}
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                            style="{editedTransaction.income ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}"
                        >
                            {t('common.income')} <Triangle class="size-3 text-transparent fill-success" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <div class="form-group flex-1">
                    <label for="edit-date" class="label-base">{t('common.date')}</label>
                    <input
                        type="date"
                        id="edit-date"
                        value={formatDateForInput(editedTransaction.date)}
                        oninput={(e) => editedTransaction.date = (e.target as HTMLInputElement).value}
                        required
                        class="input-base"
                    />
                </div>
            </div>

            <!-- Account -->
            <div class="form-group">
                <label class="label-base flex items-center gap-1.5">
                    <ArrowRightLeft class="size-3.5" aria-hidden="true" /> {t('transactions.account')}
                </label>
                <AccountSelect
                    bind:selectedAccountId={editedTransaction.account_id}
                    onchange={handleAccountChange}
                />
                {#if showAccountChangeWarning}
                    <div class="warning-box mt-1">{t('transactions.movingWarning')}</div>
                {/if}
            </div>

            <!-- Category + Subcategory -->
            <CategorySelect bind:selectedCategory bind:selectedSubcategory />

            <label class="flex items-center gap-2 cursor-pointer text-sm select-none" style="color: oklch(var(--muted-foreground));">
                <input type="checkbox" bind:checked={editedTransaction.excluded} class="size-4 cursor-pointer accent-current" />
                <span>{t('activityModal.dontCountInStats')}</span>
            </label>

            <div class="flex justify-end gap-2 pt-1">
                <button type="button" onclick={toggleEditModal} class="btn-ghost">{t('common.cancel')}</button>
                <button type="submit" class="btn-brand">{t('common.saveChanges')}</button>
            </div>
        </form>
    </div>
</Modal>
