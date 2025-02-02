<script>
	import { deleteTransaction } from '$lib/stores/transactions.svelte.js';
	import { currencySymbols } from '$lib/stores/currency.svelte.js';
	import { fly, fade, blur } from 'svelte/transition';
	import { supabase } from '$lib/supabase.js';
	import { Trash2 } from 'lucide-svelte';
	import { onMount } from 'svelte';

	let { transaction } = $props();

	let showModal = $state(false);
	let categories = $state([]);

	let selectedSubcategories = $derived.by(() => {
		const category = categories.find(c => c.name === transaction.category_name);
		return category?.subcategories || [];
	});

	const toggleModal = () => {
		showModal = !showModal;
	}

	const formatAmount = (e) => {
		let value = e.target.value;
		value = value.replace(/[^\d.,]/g, '');
		value = value.replace(',', '.');

		const parts = value.split('.');
		if (parts.length > 2) {
			value = parts[0] + '.' + parts.slice(1).join('');
		}

		if (parts[1]?.length > 2) {
			value = parts[0] + '.' + parts[1].slice(0, 2);
		}

		transaction.amount = value;
	}

	const handleSubmit = async (e) => {
		e.preventDefault();
		showModal = false;

		const { error } = await supabase
			.from('transactions')
			.update({
				account_id: transaction.account_id,
				title: transaction.title,
				amount: transaction.amount,
				income: transaction.income,
				category_name: transaction.category_name,
				subcategory_name: transaction.subcategory_name,
				date: transaction.date,
			})
			.eq('id', transaction.id);

		if (error) {
			console.error('Error updating transaction:', error);
		}
	}

	onMount(async () => {
		const { data: transactionsData } = await supabase
			.from('transactions')
			.select('category_name, subcategory_name');

		const categoryMap = new Map();
		
		transactionsData.forEach(transaction => {
			if (!categoryMap.has(transaction.category_name)) {
				categoryMap.set(transaction.category_name, new Set());
			}

			if (transaction.subcategory_name) {
				categoryMap.get(transaction.category_name).add(transaction.subcategory_name);
			}
		});

		categories = Array.from(categoryMap)
			.filter(([name]) => name !== null)
			.map(([name, subcategories]) => ({
				name,
				subcategories: Array.from(subcategories)
			}));
	});
</script>

<div class="flex flex-row justify-between gap-2 items-center w-full">
	<button 
		type="button"
		class="flex flex-row justify-between gap-2 items-center dark:hover:bg-zinc-900 hover:bg-zinc-100/80 cursor-pointer px-4 py-2 transition-all duration-100 ease-in-out rounded-lg w-full"
		onclick={toggleModal}
	>
		<div class="flex flex-row gap-4 justify-start items-center">
			<div class="size-3 rounded-full" style="background-color: {transaction.hexColor ? transaction.hexColor.replace('0xff', '#') : transaction.income ? '#22c55e' : '#ef4444'}"></div>
			<p class="font-medium text-zinc-800 dark:text-zinc-100 truncate max-w-[200px]">{transaction.title}</p>
		</div>
		<p 
			class="{ transaction.income ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'} font-medium"
		>
			{transaction.income ? '+' : '-'}{parseFloat(transaction.amount).toFixed(2)} {currencySymbols[transaction.currency]}
		</p>
	</button>
</div>

{#if showModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center">
		<div transition:fade={{ duration: 200 }} class="absolute inset-0 bg-background/80">
			<div transition:blur={{ duration: 200, amount: 16 }} class="h-full w-full"></div>
		</div>
		
		<div 
			transition:fly={{ duration: 300, y: 50 }}
			class="bg-card text-card-foreground w-full max-w-md rounded-lg border shadow-lg relative"
		>
			<div class="flex items-center justify-between p-6 border-b">
				<h2 class="text-lg font-semibold">Edit Transaction</h2>
				<button onclick={() => { deleteTransaction(transaction); isModalOpen = false }} class="
					rounded px-2 py-1 flex flex-row items-center gap-2 
					border border-red-600 text-red-600 dark:border-red-400 dark:text-red-400 
					hover:bg-red-100 dark:hover:bg-red-950 transition-all duration-200 ease-in-out
				">
					<p class="text-sm">Delete</p>
					<Trash2 class="size-4"/>
				</button>
			</div>
			
			<form onsubmit={handleSubmit} class="p-6 space-y-6">
				<div class="space-y-2">
					<label class="text-sm font-medium" for="title">Title</label>
					<input 
						type="text" 
						id="title"
						bind:value={transaction.title}
						required
						class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
					/>
				</div>

				<div class="flex flex-row gap-4">
					<div class="flex flex-col gap-2">
						<label class="text-sm font-medium">Type</label>
						<div class="flex flex-row items-center gap-1 p-1 bg-muted rounded-lg">
							<button 
								type="button"
								onclick={() => transaction.income = false}
								class="px-4 py-2 rounded-md text-sm font-medium transition-colors {!transaction.income ? 'bg-background shadow-sm' : 'hover:bg-background/50'}"
							>
								Expense
							</button>
							<button 
								type="button"
								onclick={() => transaction.income = true}
								class="px-4 py-2 rounded-md text-sm font-medium transition-colors {transaction.income ? 'bg-background shadow-sm' : 'hover:bg-background/50'}"
							>
								Income
							</button>
						</div>
					</div>

					<div class="flex flex-col gap-2">
						<label class="text-sm font-medium" for="amount">Amount</label>
						<div class="flex flex-row items-center gap-2">
							<input 
								type="text"
								inputmode="decimal"
								id="amount"
								value={transaction.amount}
								oninput={formatAmount}
								required
								class="w-full px-3 py-2 text-right bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
							/>
							<p class="ms-2 font-medium">{currencySymbols[transaction.currency]}</p>
						</div>
					</div>
				</div>

				<div class="space-y-2">
					<label class="text-sm font-medium" for="date">Date</label>
					<input 
						type="date" 
						id="date"
						bind:value={transaction.date}
						required
						class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
					/>
				</div>

				<div class="flex flex-row items-center gap-4 w-full">
					<div class="space-y-2 w-full">
						<label class="text-sm font-medium" for="category">Category</label>
						<select 
							id="category"
							bind:value={transaction.category_name}
							class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
						>
							{#each categories as category}
								<option value={category.name}>{category.name}</option>
							{/each}
						</select>
					</div>

					{#if selectedSubcategories.length > 0}
						<div class="space-y-2 w-full">
							<label class="text-sm font-medium" for="subcategory">Subcategory</label>
							<select 
								id="subcategory"
								bind:value={transaction.subcategory_name}
								class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
							>
								{#each selectedSubcategories as subcategory}
									<option value={subcategory}>{subcategory}</option>
								{/each}
							</select>
						</div>
					{/if}
				</div>

				<div class="flex justify-end gap-2 mt-6">
					<button 
						type="button"
						class="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors"
						onclick={toggleModal}
					>
						Cancel
					</button>
					<button 
						type="submit"
						class="px-4 py-2 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-md transition-colors"
					>
						Save Changes
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}