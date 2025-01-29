<script>
	import { supabase } from '$lib/supabase.js';
	import { fly, fade, blur } from 'svelte/transition';

	let { transaction } = $props();

	let type = $derived(transaction.income ? 'income' : 'expense');
	let bgColor = $derived(transaction.color.replace('0x', '#'));
	let showModal = $state(false);

	const toggleModal = () => {
		showModal = !showModal;
	}

	const handleSubmit = async (e) => {
		showModal = false;
		// TODO: Implement the logic to update the transaction
	}
</script>

<div class="flex flex-row justify-between gap-2 items-center w-full">
	<button 
		type="button"
		class="flex flex-row justify-between gap-2 items-center dark:hover:bg-zinc-900 hover:bg-zinc-100/80 cursor-pointer px-4 py-2 transition-all duration-100 ease-in-out rounded-lg w-full"
		onclick={toggleModal}
	>
		<div class="flex flex-row gap-4 justify-start items-center">
			<div class="size-3 rounded-full" style="background-color: {bgColor}"></div>
			<p class="font-medium text-zinc-800 dark:text-zinc-100 truncate max-w-[200px]">{transaction.title}</p>
		</div>
		<p class="{ type == 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'} font-medium">{type == 'income' ? '+' : ''}{transaction.amount.toFixed(2)} €</p>
	</button>
</div>

{#if showModal}
	<div class="fixed inset-0 flex items-center justify-center z-50">
		<button
			type="button"
			aria-label="Close modal"
			class="fixed inset-0 w-full h-full"
			onclick={toggleModal}
		>
			<div transition:fade={{ duration: 200 }} class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
		</button>
		
		<div 
			transition:fly={{ duration: 300, y: 50 }}
			class="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-xl max-w-md w-full mx-4 border border-zinc-200 dark:border-zinc-800 relative" 
			data-sveltekit-noscroll
		>
			<h2 class="text-xl font-semibold mb-4 text-zinc-800 dark:text-zinc-100">Edit Transaction</h2>
			
			<form onsubmit={handleSubmit} class="space-y-4">
				<div>
					<label class="block text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-1" for="title">Title</label>
					<input 
						type="text" 
						id="title"
						bind:value={transaction.title}
						class="w-full px-3 py-2 border rounded-lg bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
					/>
				</div>

				<div>
					<label class="block text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-1" for="amount">Amount</label>
					<input 
						type="number" 
						id="amount"
						bind:value={transaction.amount}
						step="0.01"
						class="w-full px-3 py-2 border rounded-lg bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
					/>
				</div>

				<div>
					<label for="type" class="block text-sm font-medium text-zinc-600 dark:text-zinc-300 mb-1">Type</label>
					<select 
						bind:value={transaction.income}
						class="w-full px-3 py-2 border rounded-lg bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
					>
						<option value={true}>Income</option>
						<option value={false}>Expense</option>
					</select>
				</div>

				<div class="flex justify-end gap-2 mt-6">
					<button 
						type="button"
						class="px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors duration-200"
						onclick={toggleModal}
					>
						Cancel
					</button>
					<button 
						type="submit"
						class="px-4 py-2 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors duration-200"
					>
						Save Changes
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}