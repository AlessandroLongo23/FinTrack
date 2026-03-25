<script lang="ts">
    import { widgetStyle, widgetTitleStyle, colors } from '$lib/stores/appearance';
    import { addBudget, reorderBudgets } from '$lib/utils/budgets.svelte';
    import { activeAccount } from '$lib/stores/accounts';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { budgets } from '$lib/stores/budgets';
    import { Currency } from '$lib/types';
    import type { Budget as BudgetType } from '$lib/types';
    import { PiggyBank, Plus, X } from 'lucide-svelte';
    import { dndzone } from 'svelte-dnd-action';

    import ColorPicker from '$lib/components/ColorPicker.svelte';
    import Budget from '$lib/components/widgets/Budget.svelte';
    import Modal from '$lib/components/Modal.svelte';
    import { t } from '$lib/i18n';

    let isModalOpen: boolean = $state(false);
    let items: BudgetType[] = $state([]);
    $effect(() => { items = $budgets.map(b => ({ ...b })); });

    const handleDndConsider = (e: CustomEvent<{ items: BudgetType[] }>) => { items = e.detail.items; };
    const handleDndFinalize = (e: CustomEvent<{ items: BudgetType[] }>) => {
        items = e.detail.items;
        reorderBudgets(items);
    };

    let newBudget = $state({
        name: '',
        hex_color: colors[0].hex,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        amount: 0
    });

    const closeModal = () => { isModalOpen = false; };
    const selectColor = (hex_color: string) => { newBudget.hex_color = hex_color; };

    const handleSubmit = async (e: Event) => {
        e.preventDefault();
        await addBudget(newBudget, $activeAccount!.id);
        closeModal();
    };

    const symbol = $derived(currencySymbolsMap[($activeAccount?.currency as Currency) ?? Currency.EUR]);
</script>

<div class="flex flex-col w-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="card-header">
        <div class="flex items-center gap-2">
            <PiggyBank class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
            <p class={widgetTitleStyle}>{t('budgets.title')}</p>
        </div>
        <button onclick={() => isModalOpen = true} class="btn-ghost" aria-label={t('budgets.addNew')}>
            <Plus class="size-4" aria-hidden="true" />
            <span class="text-sm font-medium">{t('budgets.addNew')}</span>
        </button>
    </div>

    <div
        class="flex flex-col w-full gap-3 p-4 overflow-scroll scroll-hidden"
        use:dndzone={{items, flipDurationMs: 300}}
        onconsider={handleDndConsider}
        onfinalize={handleDndFinalize}
        aria-label={t('budgets.budgetsListDnd')}
    >
        {#each items as budget (budget.id)}
            <div class="touch-none">
                <Budget {budget} />
            </div>
        {/each}
    </div>
</div>

<!-- Add budget modal -->
<Modal isOpen={isModalOpen} onClose={closeModal} title={t('budgets.addNewBudget')}>
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <p class="section-title">{t('budgets.addNewBudget')}</p>
            <button onclick={closeModal} class="btn-icon" aria-label={t('common.closeModal')}>
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <form class="card-body flex flex-col gap-5" onsubmit={handleSubmit}>
            <div class="form-group">
                <label for="new-budget-name" class="label-base">{t('common.name')}</label>
                <input type="text" id="new-budget-name" bind:value={newBudget.name} class="input-base" placeholder={t('budgets.budgetNamePlaceholder')} />
            </div>

            <div class="flex gap-3">
                <div class="form-group flex-1">
                    <label for="new-budget-start" class="label-base">{t('common.startDate')}</label>
                    <input type="date" id="new-budget-start" bind:value={newBudget.startDate} class="input-base" />
                </div>
                <div class="form-group flex-1">
                    <label for="new-budget-end" class="label-base">{t('common.endDate')}</label>
                    <input type="date" id="new-budget-end" bind:value={newBudget.endDate} class="input-base" />
                </div>
            </div>

            <div class="flex gap-3 items-end">
                <div class="form-group flex-1">
                    <label for="new-budget-amount" class="label-base">{t('common.amount')}</label>
                    <div class="flex items-center gap-2">
                        <input type="number" id="new-budget-amount" bind:value={newBudget.amount} class="input-base text-right" placeholder="0.00" />
                        <span class="text-sm font-medium" style="color: oklch(var(--muted-foreground));">{symbol}</span>
                    </div>
                </div>
                <div class="form-group items-center pb-0.5">
                    <span class="label-base">{t('common.color')}</span>
                    <ColorPicker selectedColor={newBudget.hex_color} onColorSelect={selectColor} />
                </div>
            </div>

            <button
                type="submit"
                disabled={!newBudget.name || !newBudget.hex_color}
                class="btn-brand w-full justify-center py-2.5"
            >
                {t('budgets.addBudget')}
            </button>
        </form>
    </div>
</Modal>
