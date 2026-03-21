<script lang="ts">
    import { untrack } from 'svelte';
    import { deleteTransaction, updateTransaction } from '$lib/utils/transactions.svelte';
    import { Trash2, Triangle, X, SquarePen, ArrowRightLeft, Copy } from 'lucide-svelte';
    import { copyTarget } from '$lib/stores/copyTransaction.svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { categories } from '$lib/stores/categories';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { Currency } from '$lib/types';
    import Modal from '$lib/components/Modal.svelte';
    import type { Transaction } from '$lib/types';

    type EditedTransaction = Omit<Transaction, 'amount'> & { amount: number | string; originalAccountId?: string };

    let { transaction }: { transaction: Transaction } = $props();

    let isDeleteModalOpen: boolean = $state(false);
    let isEditModalOpen:   boolean = $state(false);
    let editedTransaction: EditedTransaction = $state(untrack(() => ({ ...transaction })));
    let category_name: string | undefined = $state($categories.find(c => c.id === transaction.category_id)?.name);
    let subcategory_name: string | undefined = $state($categories.find(c => c.id === transaction.category_id)?.subcategory_name);
    let originalAccountId: string | undefined = $state(undefined);
    let showAccountChangeWarning: boolean = $state(false);

    let isAllAccountsView = $derived(!$activeAccount);
    let accountData = $derived.by(() => {
        if (!isAllAccountsView) return null;
        const acc = $accounts.find(a => a.id === transaction.account_id);
        return acc ? { name: acc.name, color: acc.hex_color } : { name: 'Unknown Account', color: null };
    });
    let accountName = $derived(accountData?.name ?? null);
    let category = $derived($categories.find(c => c.id === transaction.category_id));

    const toggleEditModal = () => {
        isEditModalOpen = !isEditModalOpen;
        if (isEditModalOpen) {
            editedTransaction = JSON.parse(JSON.stringify(transaction)) as EditedTransaction;
            originalAccountId = editedTransaction.account_id;
            showAccountChangeWarning = false;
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
        const submitData = { ...editedTransaction, amount: Number(editedTransaction.amount) };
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
    <div class="flex flex-col gap-0.5">
        <div class="flex items-center gap-2">
            <div
                class="size-2 rounded-full flex-shrink-0"
                style="background-color: {category?.hex_color.replaceAll('0xff', '#') ?? 'oklch(var(--border))'};"
                aria-hidden="true"
            ></div>
            <p class="text-sm font-medium" style="color: oklch(var(--foreground));">{transaction.title}</p>
        </div>

        <div class="flex flex-col pl-4">
            <p class="text-xs" style="color: oklch(var(--muted-foreground));">
                {category?.name ?? ''}{category?.subcategory_name ? ` · ${category.subcategory_name}` : ''}
            </p>
            {#if isAllAccountsView && accountName}
                <p class="text-xs font-medium" style="color: {accountData?.color ?? 'oklch(var(--brand))'};">{accountName}</p>
            {/if}
        </div>
    </div>

    <div class="flex items-center gap-3">
        <p class="{transaction.income ? 'amount-income' : 'amount-expense'}">
            {transaction.income ? '+' : '-'}{@html formatAmount(transaction.amount, currencySymbolsMap[$accounts.find(a => a.id === transaction.account_id)!.currency as Currency])}
        </p>

        <div class="flex items-center">
            <button
                type="button"
                onclick={(e) => { copyTarget.set(transaction); e.stopPropagation(); }}
                class="btn-icon size-7 p-0"
                aria-label="Copy {transaction.title}"
            >
                <Copy class="size-3.5" aria-hidden="true" />
            </button>

            <button
                type="button"
                onclick={(e) => { isDeleteModalOpen = true; e.stopPropagation(); }}
                class="btn-icon size-7 p-0"
                aria-label="Delete {transaction.title}"
            >
                <Trash2 class="size-3.5" aria-hidden="true" />
            </button>
        </div>
    </div>
</div>

<!-- Delete confirmation modal -->
<Modal isOpen={isDeleteModalOpen} onClose={() => isDeleteModalOpen = false} title="Delete transaction">
    <div class="card w-full max-w-sm" style="box-shadow: var(--shadow-lg);">
        <div class="card-body flex flex-col gap-4">
            <p class="section-title">Delete Transaction</p>
            <p class="text-sm" style="color: oklch(var(--muted-foreground));">
                Are you sure you want to delete <strong>{transaction.title}</strong>? This action cannot be undone.
            </p>
            <div class="flex justify-end gap-2 pt-1">
                <button onclick={() => isDeleteModalOpen = false} class="btn-ghost">Cancel</button>
                <button onclick={() => deleteTransaction(transaction)} class="btn-danger">Delete</button>
            </div>
        </div>
    </div>
</Modal>

<!-- Edit modal -->
<Modal isOpen={isEditModalOpen} onClose={toggleEditModal} title="Edit transaction">
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <div class="flex items-center gap-2">
                <SquarePen class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
                <p class="section-title">Edit Transaction</p>
            </div>
            <button onclick={toggleEditModal} class="btn-icon" aria-label="Close modal">
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <form class="card-body flex flex-col gap-5" onsubmit={handleSubmit}>
            <div class="form-group">
                <label for="edit-title" class="label-base">Title</label>
                <input type="text" id="edit-title" bind:value={editedTransaction.title} required class="input-base" />
            </div>

            <div class="flex gap-4">
                <!-- Type toggle -->
                <div class="form-group">
                    <span id="type-label-edit" class="label-base">Type</span>
                    <div class="flex gap-1 p-1 rounded-lg" role="group" aria-labelledby="type-label-edit" style="background-color: oklch(var(--surface-hover));">
                        <button
                            type="button"
                            onclick={() => editedTransaction.income = false}
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                            style="{!editedTransaction.income ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}"
                        >
                            Expense <Triangle class="size-3 rotate-180 text-transparent fill-danger" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onclick={() => editedTransaction.income = true}
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                            style="{editedTransaction.income ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}"
                        >
                            Income <Triangle class="size-3 text-transparent fill-success" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <!-- Amount -->
                <div class="form-group flex-1">
                    <label for="edit-amount" class="label-base">Amount</label>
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

            <div class="form-group">
                <label for="edit-date" class="label-base">Date</label>
                <input
                    type="date"
                    id="edit-date"
                    value={formatDateForInput(editedTransaction.date)}
                    oninput={(e) => editedTransaction.date = (e.target as HTMLInputElement).value}
                    required
                    class="input-base"
                />
            </div>

            <div class="form-group">
                <label for="edit-account" class="label-base flex items-center gap-1.5">
                    <ArrowRightLeft class="size-3.5" aria-hidden="true" /> Account
                </label>
                <select id="edit-account" bind:value={editedTransaction.account_id} onchange={handleAccountChange} class="input-base cursor-pointer">
                    {#each $accounts as account}
                        <option value={account.id}>{account.name} ({currencySymbolsMap[account.currency as Currency]})</option>
                    {/each}
                </select>
                {#if showAccountChangeWarning}
                    <div class="warning-box mt-1">Moving this transaction will update the balance of both accounts.</div>
                {/if}
            </div>

            <div class="flex gap-4">
                <div class="form-group flex-1">
                    <label for="edit-category" class="label-base">Category</label>
                    <select id="edit-category" bind:value={category_name} class="input-base cursor-pointer">
                        {#each $categories as cat}
                            <option value={cat.name}>{cat.name ?? ''}</option>
                        {/each}
                    </select>
                </div>

                {#if category_name}
                    <div class="form-group flex-1">
                        <label for="edit-subcategory" class="label-base">Subcategory</label>
                        <select id="edit-subcategory" bind:value={subcategory_name} class="input-base cursor-pointer">
                            {#each $categories.filter(c => c.name === category_name && c.subcategory_name) as cat}
                                <option value={cat.subcategory_name}>{cat.subcategory_name ?? ''}</option>
                            {/each}
                        </select>
                    </div>
                {/if}
            </div>

            <div class="flex justify-end gap-2 pt-1">
                <button type="button" onclick={toggleEditModal} class="btn-ghost">Cancel</button>
                <button type="submit" class="btn-brand">Save Changes</button>
            </div>
        </form>
    </div>
</Modal>
