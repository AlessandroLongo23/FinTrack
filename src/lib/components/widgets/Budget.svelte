<script lang="ts">
    import { untrack } from 'svelte';
    import { updateBudget, deleteBudget } from '$lib/utils/budgets.svelte';
    import { EllipsisVertical, X, SquarePen } from 'lucide-svelte';
    import { transactions } from '$lib/stores/transactions';
    import { forStats } from '$lib/utils.svelte';
    import { activeAccount } from '$lib/stores/accounts';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { budgets } from '$lib/stores/budgets';

    import ProgressBar from '$lib/components/widgets/ProgressBar.svelte';
    import ColorPicker from '$lib/components/ColorPicker.svelte';
    import Pie from '$lib/components/widgets/Pie.svelte';
    import Modal from '$lib/components/Modal.svelte';

    import { Currency } from '$lib/types';
    import type { Budget as BudgetType, Transaction } from '$lib/types';

    import { t } from '$lib/i18n';

    let { budget }: { budget: BudgetType } = $props();

    let updatedBudget: BudgetType = $state(untrack(() => ({ ...budget, hex_color: budget.hex_color || '#10b981' })));

    $effect(() => {
        const unsubscribe = budgets.subscribe(currentBudgets => {
            const found = currentBudgets.find(b => b.id === budget.id);
            if (found) updatedBudget = found;
        });
        return () => unsubscribe();
    });

    let transactionsInRange: Transaction[] = $state([]);
    let isModalOpen: boolean = $state(false);
    let isExpanded: boolean = $state(false);

    let spent = $derived(transactionsInRange.reduce((total, t) => {
        if (!t.income) return total + Math.abs(parseFloat(String(t.amount)));
        return total;
    }, 0));

    $effect(() => {
        transactionsInRange = forStats($transactions).filter(t =>
            new Date(t.date) >= new Date(updatedBudget.startDate) &&
            new Date(t.date) <= new Date(updatedBudget.endDate)
        );
    });

    const toggleBudget = () => { isExpanded = !isExpanded; };
    const closeModal   = () => { isModalOpen = false; };
    const editBudget   = (e: Event) => { e.stopPropagation(); isModalOpen = true; };
    const handleColorSelect = (hex_color: string) => { updatedBudget.hex_color = hex_color; };

    const formatDateForInput = (dateString: string): string =>
        new Date(dateString).toISOString().split('T')[0];

    const remaining = $derived(Math.abs(updatedBudget.amount - spent).toFixed(2));
    const symbol = $derived(currencySymbolsMap[($activeAccount?.currency as Currency) ?? Currency.EUR]);
    const isOver = $derived(spent > updatedBudget.amount);
</script>

<div
    onclick={toggleBudget}
    onkeydown={(e) => e.key === 'Enter' && toggleBudget()}
    role="button"
    tabindex="0"
    class="card w-full p-5 cursor-pointer text-left transition-colors"
    onmouseenter={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'}
    onmouseleave={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--card))'}
    aria-expanded={isExpanded}
>
    <div class="flex items-center justify-between mb-3">
        <div class="flex items-center gap-2">
            <div class="size-2 rounded-full" style="background-color: {updatedBudget.hex_color};" aria-hidden="true"></div>
            <p class="text-sm font-semibold" style="color: oklch(var(--foreground));">{updatedBudget.name}</p>
            <button
                type="button"
                onclick={editBudget}
                onkeydown={(e) => e.key === 'Enter' && editBudget(e)}
                class="btn-icon size-6 p-0"
                aria-label="{t('common.edit')} {updatedBudget.name} {t('nav.budgets')}"
            >
                <EllipsisVertical class="size-4" aria-hidden="true" />
            </button>
        </div>

        <p class="text-sm">
            <span class="{isOver ? 'amount-expense' : ''}" style="{!isOver ? 'color: oklch(var(--foreground));' : ''}">{remaining} {symbol}</span>
            <span style="color: oklch(var(--muted-foreground));">{isOver ? t('budgets.over') : t('budgets.leftOf')} {updatedBudget.amount.toFixed(2)} {symbol}</span>
        </p>
    </div>

    <ProgressBar {spent} max={updatedBudget.amount} start={updatedBudget.startDate} end={updatedBudget.endDate} />

    {#if isExpanded}
        <Pie {spent} max={updatedBudget.amount} start={updatedBudget.startDate} end={updatedBudget.endDate} />
    {/if}
</div>

<!-- Edit modal -->
<Modal isOpen={isModalOpen} onClose={closeModal} title={t('budgets.editBudget')}>
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <div class="flex items-center gap-2">
                <SquarePen class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
                <p class="section-title">{t('budgets.editBudget')}</p>
            </div>
            <button onclick={closeModal} class="btn-icon" aria-label={t('common.closeModal')}>
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <div class="card-body flex flex-col gap-5">
            <div class="form-group">
                <label for="budget-name" class="label-base">{t('common.name')}</label>
                <input type="text" id="budget-name" bind:value={updatedBudget.name} class="input-base" placeholder={t('budgets.budgetNamePlaceholder')} />
            </div>

            <div class="flex gap-3">
                <div class="form-group flex-1">
                    <label for="budget-start" class="label-base">{t('common.startDate')}</label>
                    <input
                        type="date"
                        id="budget-start"
                        value={formatDateForInput(updatedBudget.startDate)}
                        oninput={(e) => updatedBudget.startDate = (e.target as HTMLInputElement).value}
                        class="input-base"
                    />
                </div>
                <div class="form-group flex-1">
                    <label for="budget-end" class="label-base">{t('common.endDate')}</label>
                    <input
                        type="date"
                        id="budget-end"
                        value={formatDateForInput(updatedBudget.endDate)}
                        oninput={(e) => updatedBudget.endDate = (e.target as HTMLInputElement).value}
                        class="input-base"
                    />
                </div>
            </div>

            <div class="flex gap-3 items-end">
                <div class="form-group flex-1">
                    <label for="budget-amount" class="label-base">{t('common.amount')}</label>
                    <div class="flex items-center gap-2">
                        <input
                            type="number"
                            id="budget-amount"
                            bind:value={updatedBudget.amount}
                            class="input-base text-right"
                            placeholder="0.00"
                        />
                        <span class="text-sm font-medium" style="color: oklch(var(--muted-foreground));">{symbol}</span>
                    </div>
                </div>
                <div class="form-group items-center pb-0.5">
                    <span class="label-base">{t('common.color')}</span>
                    <ColorPicker selectedColor={updatedBudget.hex_color} onColorSelect={handleColorSelect} />
                </div>
            </div>

            <div class="flex gap-3 pt-1">
                <button onclick={() => { deleteBudget(updatedBudget); closeModal(); }} class="btn-danger flex-1">
                    {t('budgets.deleteBudget')}
                </button>
                <button
                    onclick={() => { updateBudget(updatedBudget); closeModal(); }}
                    disabled={!updatedBudget.name || !updatedBudget.hex_color}
                    class="btn-secondary flex-1"
                >
                    {t('common.saveChanges')}
                </button>
            </div>
        </div>
    </div>
</Modal>
