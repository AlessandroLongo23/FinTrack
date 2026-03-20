<script lang="ts">
    import { widgetStyle, widgetTitleStyle, colors } from '$lib/stores/appearance';
    import { addBudget, reorderBudgets } from '$lib/utils/budgets.svelte';
    import { activeAccount } from '$lib/stores/accounts';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { budgets } from '$lib/stores/budgets';
    import { Currency } from '$lib/types';
    import type { Budget as BudgetType } from '$lib/types';
    import { Wallet, Plus } from 'lucide-svelte';
    import { dndzone } from 'svelte-dnd-action';

    import ColorPicker from '$lib/components/ColorPicker.svelte';
    import Budget from '$lib/components/widgets/Budget.svelte';
    import Modal from '$lib/components/Modal.svelte';

    let isModalOpen: boolean = $state(false);
    let items: BudgetType[] = $state([]);

    $effect(() => {
        items = $budgets.map(budget => ({ ...budget }));
    });

    const handleDndConsider = (e: CustomEvent<{ items: BudgetType[] }>) => {
        items = e.detail.items;
    }

    const handleDndFinalize = (e: CustomEvent<{ items: BudgetType[] }>) => {
        items = e.detail.items;
        reorderBudgets(items);
    }

    let newBudget = $state({
        name: '',
        hex_color: colors[0].hex,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        amount: 0
    });

    const toggleModal = () => {
        isModalOpen = !isModalOpen;
    }

    const closeModal = () => {
        isModalOpen = false;
    }

    const selectColor = (hex_color: string) => {
        newBudget.hex_color = hex_color;
    }

    const handleSubmit = async (e: Event) => {
        e.preventDefault();
        await addBudget(newBudget, $activeAccount!.id);
        closeModal();
    }
</script>

<div class="flex flex-col w-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row justify-between items-center gap-2 p-3 ps-6 border-b">
        <div class="flex flex-row items-center gap-2">
            <Wallet class="w-5 h-5 {widgetTitleStyle}" />
            <p class="{widgetTitleStyle}">Budgets</p>
        </div>

        <button onclick={toggleModal} class="flex flex-row items-center gap-2 px-4 py-2 rounded-md text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
            <Plus class="size-4" />
            <p class="text-sm font-medium">Add New</p>
        </button>
    </div>

    <div 
        class="flex flex-col w-full gap-4 rounded-lg p-6 overflow-scroll scroll-hidden"
        use:dndzone={{items, flipDurationMs: 300}}
        onconsider={handleDndConsider}
        onfinalize={handleDndFinalize}
    >
        {#each items as budget (budget.id)}
            <div class="touch-none">
                <Budget {budget}/>
            </div>
        {/each}
    </div>
</div>

<Modal isOpen={isModalOpen} onClose={closeModal}>
    <div class="flex flex-col">
        <div class="flex flex-row items-center gap-4 px-6 py-4 border-b">
            <Plus class="size-5"/>
            <p class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Add New Budget</p>
        </div>

        <form class="flex flex-col gap-6 p-6" onsubmit={handleSubmit}>
            <div class="flex flex-col gap-2">
                <label for="name" class="text-sm text-zinc-900 dark:text-zinc-100">Name</label>
                <input 
                    type="text" 
                    bind:value={newBudget.name} 
                    class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                    text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                    focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" 
                    placeholder="Insert Budget Name"
                />
            </div>

            <div class="flex flex-row gap-2">
                <div class="flex flex-col gap-2 flex-1">
                    <label for="startDate" class="text-sm text-zinc-900 dark:text-zinc-100">Start Date</label>
                    <input type="date" bind:value={newBudget.startDate} class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                    text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                    focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" placeholder="Insert Start Date" />
                </div>

                <div class="flex flex-col gap-2 flex-1">
                    <label for="endDate" class="text-sm text-zinc-900 dark:text-zinc-100">End Date</label>
                    <input type="date" bind:value={newBudget.endDate} class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                    text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                    focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" placeholder="Insert End Date" />
                </div>
            </div>
            
            <div class="flex flex-row gap-2">
                <div class="flex flex-col gap-2 flex-1">
                    <label for="amount" class="text-sm text-zinc-900 dark:text-zinc-100">Amount</label>

                    <div class="flex flex-row items-center w-full gap-2">
                        <input
                            type="number"
                            bind:value={newBudget.amount}
                            class="text-right text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                            text-zinc-900 dark:text-zinc-50
                            focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400"
                            placeholder="Insert Budget Amount"
                        />
                        <p class="text-zinc-900 dark:text-zinc-100 ms-2">{currencySymbolsMap[($activeAccount?.currency as Currency) ?? Currency.EUR]}</p>
                    </div>
                </div>
                
                <div class="flex flex-col items-center gap-2 relative px-4">
                    <label for="color" class="text-zinc-900 dark:text-zinc-50">Color</label>
                    <ColorPicker 
                        selectedColor={newBudget.hex_color}
                        onColorSelect={selectColor}
                    />
                </div>
            </div>

            <button
                type="submit"
                disabled={!newBudget.name || !newBudget.hex_color}
                class="inline-flex w-full items-center justify-center rounded-lg h-10 px-4 py-2 text-sm font-medium 
                bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900
                hover:bg-zinc-800 dark:hover:bg-zinc-200
                transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400
                disabled:pointer-events-none disabled:opacity-50"
            >
                Add Budget
            </button>
        </form>
    </div>
</Modal>