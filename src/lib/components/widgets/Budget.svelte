<script>
	import { updateBudget, deleteBudget, budgets } from '$lib/stores/budgets.svelte.js';
	import { transactions } from '$lib/stores/transactions.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.svelte.js';
	import { widgetStyle } from '$lib/stores/appearance.svelte.js';
    import { currencies } from '$lib/stores/currency.svelte.js';
	import { EllipsisVertical, Trash2 } from 'lucide-svelte';
	import { colors } from '$lib/data.svelte.js';
	import { quintOut } from 'svelte/easing';
	import { fade } from 'svelte/transition';
	
	import ProgressBar from '$lib/components/widgets/ProgressBar.svelte';
	import Pie from '$lib/components/widgets/Pie.svelte';
	import Modal from '$lib/components/Modal.svelte';

	let { budget } = $props();
	
	let updatedBudget = $state(budget);

	$effect(() => {
		const unsubscribe = budgets.subscribe(currentBudgets => {
			const found = currentBudgets.find(b => b.id === budget.id);
			if (found) {
				updatedBudget = found;
			}
		});

		return () => unsubscribe();
	});

	let transactionsInRange = $state([]);
	let showColorPicker = $state(false);
	let isModalOpen = $state(false);
	let isExpanded = $state(false);

	let spent = $derived(transactionsInRange.reduce((total, t) => {
		if (!t.income)
			return total + Math.abs(parseFloat(t.amount))

		return total
    }, 0))

	$effect(async() => {
		transactionsInRange = $transactions.filter(t => 
			new Date(t.date) >= new Date(updatedBudget.startDate) && 
			new Date(t.date) <= new Date(updatedBudget.endDate)
		);
	});

	const toggleBudget = () => {
		isExpanded = !isExpanded;
	}

	const editBudget = (e) => {
        e.stopPropagation();
		isModalOpen = true;
	}

	const toggleColorPicker = () => {
		showColorPicker = !showColorPicker;
	}

	const formatDateForInput = (dateString) => {
		const date = new Date(dateString);
		return date.toISOString().split('T')[0];
	}

    const selectColor = (hexColor) => {
        updatedBudget.hexColor = hexColor;
        showColorPicker = false;
    }
</script>

<button onclick={toggleBudget} class="rounded-lg p-6 cursor-pointer animate-appear {widgetStyle}">
	<div class="flex items-center justify-between mb-2">
		<div class="flex items-center gap-2">
			<div class={'h-2 w-2 rounded-full'} style="background-color: {updatedBudget.hexColor}"></div>
			<h3 class="font-medium text-zinc-900 dark:text-zinc-50">{updatedBudget.name}</h3>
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
			<span class="text-sm text-zinc-900 dark:text-zinc-50">{Math.abs(updatedBudget.amount - spent).toFixed(2)} {currencies[$activeAccount.currency]}</span>
			<span class="text-sm text-zinc-500">{spent <= updatedBudget.amount ? 'left ' : 'over '}</span>
			<span class="text-sm text-zinc-500">{spent <= updatedBudget.amount ? 'of ' : ''} {updatedBudget.amount.toFixed(2)} {currencies[$activeAccount.currency]}</span>
		</p>
	</div>

	<ProgressBar spent={spent} max={updatedBudget.amount} start={updatedBudget.startDate} end={updatedBudget.endDate}/>

	{#if isExpanded}
		<Pie spent={spent} max={updatedBudget.amount} start={updatedBudget.startDate} end={updatedBudget.endDate}/>
	{/if}
</button>

<Modal isOpen={isModalOpen} onClose={() => isModalOpen = false}>
	<div class="grid gap-6 p-6 bg-zinc-50 dark:bg-zinc-900">
        <div class="flex flex-row justify-between items-center">
            <h3 class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Edit Budget</h3>
            <button onclick={() => { deleteBudget(updatedBudget); isModalOpen = false }} class="
				rounded px-2 py-1 flex flex-row items-center gap-2 
				border border-red-600 text-red-600 dark:border-red-400 dark:text-red-400 
				hover:bg-red-100 dark:hover:bg-red-950 transition-all duration-200 ease-in-out
			">
				<p class="text-sm">Delete</p>
                <Trash2 class="size-4"/>
            </button>
        </div>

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
                    oninput={(e) => updatedBudget.startDate = e.target.value}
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
                    oninput={(e) => updatedBudget.endDate = e.target.value}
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
                        text-zinc-900 dark:text-zinc-50
                        focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400"
                        placeholder="Insert Budget Amount"
                    />
                    <p class="text-zinc-900 dark:text-zinc-100 ms-2">{currencies[$activeAccount.currency]}</p>
                </div>
            </div>
            
            <div class="flex flex-col items-center gap-2 relative px-4">
                <label for="color" class="text-zinc-900 dark:text-zinc-50">Color</label>
                <button 
                    aria-label="colorpicker"
                    onclick={toggleColorPicker}
                    class="size-8 rounded-lg cursor-pointer"
                    style="background-color: {updatedBudget.hexColor}"
                ></button>
                
                {#if showColorPicker}
                    <div 
                        class="absolute top-full right-0 mt-2 p-2 bg-zinc-50 dark:bg-zinc-800 rounded-lg shadow-lg shadow-zinc-200 dark:shadow-zinc-950 z-50 border border-zinc-200 dark:border-zinc-700"
                        transition:fade={{ duration: 200 }}
                    >
                        <div class="grid grid-cols-4 gap-2 w-40">
                            {#each colors as color, i}
                                <button
                                    onclick={() => selectColor(color.hex)}
                                    class="group relative size-8 rounded-lg cursor-pointer hover:scale-110 transition-transform"
                                    style="background-color: {color.hex}"
                                    transition:scale={{
                                        duration: 200,
                                        delay: i * 20,
                                        easing: quintOut
                                    }}
                                >
                                    <span class="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-zinc-900 dark:bg-zinc-800 text-zinc-50 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg shadow-zinc-950">
                                        {color.name}
                                    </span>
                                </button>
                            {/each}
                        </div>
                    </div>
                {/if}
            </div>
        </div>

        <button
            onclick={() => { updateBudget(updatedBudget); isModalOpen = false }}
            disabled={!updatedBudget.name || !updatedBudget.hexColor}
            class="inline-flex w-full items-center justify-center rounded-lg h-10 px-4 py-2 text-sm font-medium 
            bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900
            hover:bg-zinc-800 dark:hover:bg-zinc-200
            transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400
            disabled:pointer-events-none disabled:opacity-50"
        >
            Save Changes
        </button>
    </div>
</Modal>
