<script>
	import { fetchTransactions } from '$lib/stores/transactions.svelte.js';
	import { activeAccount } from '$lib/stores/accounts.svelte.js';
	import { widgetStyle } from '$lib/stores/appearance.svelte.js';
	import { EllipsisVertical } from 'lucide-svelte';
	import { colors } from '$lib/data.svelte.js';
	import { supabase } from '$lib/supabase.js';
	import { quintOut } from 'svelte/easing';
	import { fade } from 'svelte/transition';
	
	import ProgressBar from '$lib/components/widgets/ProgressBar.svelte';
	import Pie from '$lib/components/widgets/Pie.svelte';
	import Modal from '$lib/components/Modal.svelte';

	let { budget } = $props();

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
        let transactions = await fetchTransactions($activeAccount.id);
        
		transactionsInRange = transactions.filter(t => new Date(t.date) >= new Date(budget.startDate) && new Date(t.date) <= new Date(budget.endDate));
	});

	const toggleBudget = () => {
		isExpanded = !isExpanded;
	}

	const editBudget = (e) => {
        e.stopPropagation();
		isModalOpen = true;
	}

	const saveBudgetChanges = async () => {
		const { error } = await supabase
			.from('budgets')
			.update({
				name: budget.name,
				amount: budget.amount,
				startDate: budget.startDate,
				endDate: budget.endDate,
				color: budget.color
			})
			.eq('id', budget.id);

		if (error)
			console.error(error);

		isModalOpen = false;
	}

	const toggleColorPicker = () => {
		showColorPicker = !showColorPicker;
	}

	const formatDateForInput = (dateString) => {
		const date = new Date(dateString);
		return date.toISOString().split('T')[0];
	}
</script>

<button onclick={toggleBudget} class="rounded-lg p-6 cursor-pointer animate-appear {widgetStyle}">
	<div class="flex items-center justify-between mb-2">
		<div class="flex items-center gap-2">
			<div class={`h-2 w-2 rounded-full ${spent <= budget.amount ? 'bg-green-500' : 'bg-red-500'}`}></div>
			<h3 class="font-medium text-zinc-900 dark:text-zinc-50">{budget.name}</h3>
			<div 
				role="button"
				tabindex="0"
				onclick={editBudget}
				onkeydown={(e) => e.key === 'Enter' && editBudget(e)}
			>
				<EllipsisVertical class="text-zinc-900 dark:text-zinc-50 size-5 p-1 rounded bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 hover:dark:bg-zinc-700"/>
			</div>
		</div>
		<p>
			<span class="text-sm text-zinc-900 dark:text-zinc-50">{Math.abs(budget.amount - spent).toFixed(2)} € {spent <= budget.amount ? 'left ' : 'over '}</span>
			<span class="text-sm text-zinc-500">{spent <= budget.amount ? 'of ' : ''} {budget.amount.toFixed(2)} €</span>
		</p>
	</div>

	<ProgressBar spent={spent} max={budget.amount} start={budget.startDate} end={budget.endDate}/>

	{#if isExpanded}
		<Pie spent={spent} max={budget.amount} start={budget.startDate} end={budget.endDate}/>
	{/if}
</button>

<Modal isOpen={isModalOpen} onClose={() => isModalOpen = false}>
	<div class="grid gap-6 p-6 bg-zinc-50 dark:bg-zinc-900">
        <div class="flex flex-col space-y-2 text-center">
            <h3 class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Edit Budget</h3>
        </div>

        <div class="flex flex-col gap-2">
            <label for="name" class="text-sm text-zinc-900 dark:text-zinc-100">Name</label>
            <input 
                type="text" 
                bind:value={budget.name} 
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
                    value={formatDateForInput(budget.startDate)} 
                    oninput={(e) => budget.startDate = e.target.value}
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
                    value={formatDateForInput(budget.endDate)} 
                    oninput={(e) => budget.endDate = e.target.value}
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
                        bind:value={budget.amount}
                        class="text-right text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                        text-zinc-900 dark:text-zinc-50
                        focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400"
                        placeholder="Insert Budget Amount"
                    />
                    <p class="text-zinc-900 dark:text-zinc-100 ms-2">€</p>
                </div>
            </div>
            
            <div class="flex flex-col items-center gap-2 relative px-4">
                <label for="color" class="text-zinc-900 dark:text-zinc-50">Color</label>
                <button 
                    aria-label="colorpicker"
                    onclick={toggleColorPicker}
                    class="size-8 rounded-lg cursor-pointer ring-2 ring-zinc-300 dark:ring-zinc-700"
                    style="background-color: {budget.color}"
                ></button>
                
                {#if showColorPicker}
                    <div 
                        class="absolute top-full right-0 mt-2 p-2 bg-zinc-50 dark:bg-zinc-800 rounded-lg shadow-lg shadow-zinc-200 dark:shadow-zinc-950 z-50 border border-zinc-200 dark:border-zinc-700"
                        transition:fade={{ duration: 200 }}
                    >
                        <div class="grid grid-cols-4 gap-2 w-40">
                            {#each colors as color, i}
                                <button
                                    onclick={() => selectColor(color)}
                                    class="group relative size-8 rounded-lg cursor-pointer hover:scale-110 transition-transform ring-2 ring-zinc-300 dark:ring-zinc-700"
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
            onclick={saveBudgetChanges}
            disabled={!budget.name || !budget.color}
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
