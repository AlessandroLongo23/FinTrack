<script lang="ts">
	import { updateBudget, deleteBudget } from '$lib/utils/budgets.svelte';
	import { EllipsisVertical, X, SquarePen } from 'lucide-svelte';
	import { transactions } from '$lib/stores/transactions';
    import { activeAccount } from '$lib/stores/accounts';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { budgets } from '$lib/stores/budgets';

	import ProgressBar from '$lib/components/widgets/ProgressBar.svelte';
	import ColorPicker from '$lib/components/ColorPicker.svelte';
	import Pie from '$lib/components/widgets/Pie.svelte';
	import Modal from '$lib/components/Modal.svelte';

	import { Currency } from '$lib/types';
	import type { Budget as BudgetType, Transaction } from '$lib/types';

	let { budget }: { budget: BudgetType } = $props();

	let updatedBudget: BudgetType = $state({
        ...budget,
        hex_color: budget.hex_color || '#6366f1'
    });

	$effect(() => {
		const unsubscribe = budgets.subscribe(currentBudgets => {
			const found = currentBudgets.find(b => b.id === budget.id);
			if (found) {
				updatedBudget = found;
			}
		});

		return () => unsubscribe();
	});

	let transactionsInRange: Transaction[] = $state([]);
	let isModalOpen: boolean = $state(false);
	let isExpanded: boolean = $state(false);

	let spent = $derived(transactionsInRange.reduce((total, t) => {
		if (!t.income)
			return total + Math.abs(parseFloat(String(t.amount)))

		return total
    }, 0))

	$effect(() => {
		transactionsInRange = $transactions.filter(t =>
			new Date(t.date) >= new Date(updatedBudget.startDate) &&
			new Date(t.date) <= new Date(updatedBudget.endDate)
		);
	});

	const toggleBudget = () => {
		isExpanded = !isExpanded;
	}

    const closeModal = () => {
        isModalOpen = false;
    }

	const editBudget = (e: Event) => {
        e.stopPropagation();
		isModalOpen = true;
	}

	const formatDateForInput = (dateString: string): string => {
		const date = new Date(dateString);
		return date.toISOString().split('T')[0];
	}

    const handleColorSelect = (hex_color: string) => {
        updatedBudget.hex_color = hex_color;
    }
</script>

<button onclick={toggleBudget} class="rounded-lg w-full p-6 cursor-pointer border">
	<div class="flex items-center justify-between mb-2">
		<div class="flex items-center gap-2">
			<div class={'h-2 w-2 rounded-full'} style="background-color: {updatedBudget.hex_color}"></div>
			<p class="font-medium text-zinc-900 dark:text-zinc-50">{updatedBudget.name}</p>
			<div 
				role="button"
				tabindex="0"
				onclick={editBudget}
				onkeydown={(e) => e.key === 'Enter' && editBudget(e)}
			>
				<EllipsisVertical class="text-zinc-900 dark:text-zinc-50 size-5 p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200 ease-in-out"/>
			</div>
		</div>
		<p>
			<span class="text-sm text-zinc-900 dark:text-zinc-50">{Math.abs(updatedBudget.amount - spent).toFixed(2)} {currencySymbolsMap[($activeAccount?.currency as Currency) ?? Currency.EUR]}</span>
			<span class="text-sm text-zinc-500">{spent <= updatedBudget.amount ? 'left ' : 'over '}</span>
			<span class="text-sm text-zinc-500">{spent <= updatedBudget.amount ? 'of ' : ''} {updatedBudget.amount.toFixed(2)} {currencySymbolsMap[($activeAccount?.currency as Currency) ?? Currency.EUR]}</span>
		</p>
	</div>

	<ProgressBar spent={spent} max={updatedBudget.amount} start={updatedBudget.startDate} end={updatedBudget.endDate}/>

	{#if isExpanded}
		<Pie spent={spent} max={updatedBudget.amount} start={updatedBudget.startDate} end={updatedBudget.endDate}/>
	{/if}
</button>

<Modal isOpen={isModalOpen} onClose={closeModal}>
	<div class="flex flex-col w-full bg-zinc-50 dark:bg-zinc-900 rounded-lg shadow-lg shadow-black/10 dark:shadow-black/20">
        <div class="flex flex-row justify-between items-center px-6 py-4 border-b">
            <div class="flex flex-row items-center gap-3">
                <SquarePen class="size-5 text-zinc-900 dark:text-zinc-50" />
                <p class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Edit Budget</p>
            </div>
            
            <button onclick={closeModal} class="rounded-full p-2 hover:bg-muted transition-colors">
                <X class="size-4 text-zinc-900 dark:text-zinc-100" />
            </button>
        </div>

        <div class="flex flex-col gap-6 p-6">
            <div class="flex flex-col gap-2">
                <label for="name" class="text-sm text-zinc-900 dark:text-zinc-100">Name</label>
                <input 
                    type="text" 
                    bind:value={updatedBudget.name} 
                    class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                    text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                    focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" 
                    placeholder="Insert Budget Name"
                />
            </div>

            <div class="flex flex-row gap-2">
                <div class="flex flex-col gap-2 flex-1">
                    <label for="startDate" class="text-sm text-zinc-900 dark:text-zinc-100">Start Date</label>
                    <input 
                        type="date" 
                        value={formatDateForInput(updatedBudget.startDate)} 
                        oninput={(e) => updatedBudget.startDate = (e.target as HTMLInputElement).value}
                        class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                        text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                        focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" 
                        placeholder="Insert Start Date" 
                    />
                </div>

                <div class="flex flex-col gap-2 flex-1">
                    <label for="endDate" class="text-sm text-zinc-900 dark:text-zinc-100">End Date</label>
                    <input 
                        type="date" 
                        value={formatDateForInput(updatedBudget.endDate)} 
                        oninput={(e) => updatedBudget.endDate = (e.target as HTMLInputElement).value}
                        class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                        text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                        focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" 
                        placeholder="Insert End Date" 
                    />
                </div>
            </div>
            
            <div class="flex flex-row gap-2">
                <div class="flex flex-col gap-2 flex-1">
                    <label for="amount" class="text-sm text-zinc-900 dark:text-zinc-100">Amount</label>
                    <div class="flex flex-row items-center w-full gap-2">
                        <input
                            type="number"
                            bind:value={updatedBudget.amount}
                            class="text-right text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                            text-zinc-900 dark:text-zinc-50 w-full
                            focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400"
                            placeholder="Insert Budget Amount"
                        />
                        <p class="text-zinc-900 dark:text-zinc-100 ms-2">{currencySymbolsMap[($activeAccount?.currency as Currency) ?? Currency.EUR]}</p>
                    </div>
                </div>
                
                <div class="flex flex-col items-center gap-2 relative px-4">
                    <label for="color" class="text-sm text-zinc-900 dark:text-zinc-50">Color</label>
                    <ColorPicker 
                        selectedColor={updatedBudget.hex_color}
                        onColorSelect={handleColorSelect}
                    />
                </div>
            </div>

            <div class="flex flex-row justify-between items-center gap-4">
                <button
                    onclick={() => { deleteBudget(updatedBudget); closeModal(); }}
                    class="inline-flex w-full items-center justify-center rounded-lg h-10 px-4 py-2 text-sm font-medium 
                    bg-red-500 hover:bg-red-600 text-zinc-50
                    transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400
                    disabled:pointer-events-none disabled:opacity-50"
                >
                    Delete Budget
                </button>
                
                <button
                    onclick={() => { updateBudget(updatedBudget); closeModal(); }}
                    disabled={!updatedBudget.name || !updatedBudget.hex_color}
                    class="inline-flex w-full items-center justify-center rounded-lg h-10 px-4 py-2 text-sm font-medium 
                    bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900
                    hover:bg-zinc-800 dark:hover:bg-zinc-200
                    transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400
                    disabled:pointer-events-none disabled:opacity-50"
                >
                    Save Changes
                </button>
            </div>
        </div>
    </div>
</Modal>
