<script>
	import { deleteTransaction, updateTransaction } from '$lib/utils/transactions.svelte.js';
	import { Trash2, Triangle, X, SquarePen, ArrowRightLeft } from 'lucide-svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts.js';
	import { formatAmount } from '$lib/utils/format.svelte.js';
	import { currencies } from '$lib/stores/currency.js';
	import { supabase } from '$lib/supabase.js';
	import { onMount } from 'svelte';

	import Modal from '$lib/components/Modal.svelte';

	let { transaction } = $props();

	let currency = $derived($accounts.find(a => a.id === transaction.account_id)?.currency);
	let isDeleteConfirmationModalOpen = $state(false);
	let isEditModalOpen = $state(false);
	let categories = $state([]);
	let editedTransaction = $state(null);
	let userAccounts = $state([]);
	let originalAccountId = $state(null);
	let showAccountChangeWarning = $state(false);
	let isAllAccountsView = $derived($activeAccount === null);
	let accountName = $derived.by(() => {
		if (!isAllAccountsView) return null;
		const account = $accounts.find(a => a.id === transaction.account_id);
		return account?.name || 'Unknown Account';
	});

	let selectedSubcategories = $derived.by(() => {
		const category = categories.find(c => c.name === editedTransaction?.category_name || transaction.category_name);
		return category?.subcategories || [];
	});

	const toggleEditModal = () => {
		isEditModalOpen = !isEditModalOpen;
		if (isEditModalOpen) {
			editedTransaction = JSON.parse(JSON.stringify(transaction));
			originalAccountId = editedTransaction.account_id;
			showAccountChangeWarning = false;
		}
	}

	const toggleDeleteConfirmationModal = () => {
		isDeleteConfirmationModalOpen = !isDeleteConfirmationModalOpen;
	}

	const formatAmountInput = (e) => {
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

		editedTransaction.amount = value;
	}

	const handleSubmit = (e) => {
		e.preventDefault();
		
		// If account has changed, we need to update both accounts' balances
		const accountChanged = originalAccountId !== editedTransaction.account_id;
		
		if (accountChanged) {
			// Include the original account ID so we can update both accounts' balances
			editedTransaction.originalAccountId = originalAccountId;
		}
		
		updateTransaction(editedTransaction);
		isEditModalOpen = false;
	}

	const handleAccountChange = () => {
		if (originalAccountId !== editedTransaction.account_id) {
			showAccountChangeWarning = true;
		} else {
			showAccountChangeWarning = false;
		}
	}

	const formatDateForInput = (date) => {
		if (!date) return '';
		const d = new Date(date);
		return d.toISOString().split('T')[0];
	}

	onMount(async () => {
		// Fetch categories
		const { data: transactionsData } = await supabase
			.from('transactions')
			.select('category_name, subcategory_name')
			.eq('account_id', transaction.account_id);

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
			
		// Get all user accounts
		userAccounts = $accounts;
	});
</script>

<div 
	role="button"
	tabindex="0"
	onclick={toggleEditModal}
	onkeydown={(e) => e.key === 'Enter' && toggleEditModal()}
	class="flex flex-row justify-between items-center w-full px-4 py-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors duration-200 rounded-lg cursor-pointer"
>
	<div class="flex flex-col gap-1">
		<div class="flex flex-row gap-2 items-center">
			<div class="size-2 rounded-full" style="background-color: {transaction.hexColor.replaceAll('0xff', '#')};"></div>
			<p class="text-sm font-medium text-zinc-900 dark:text-zinc-100">{transaction.title}</p>
		</div>

		<div class="flex flex-col">
			<p class="text-xs text-zinc-500">{transaction.category_name} {transaction.subcategory_name ? `- ${transaction.subcategory_name}` : ''}</p>
			
			{#if isAllAccountsView && accountName}
				<p class="text-xs text-indigo-500 font-medium">{accountName}</p>
			{/if}
		</div>
	</div>

	<div class="flex flex-row items-center gap-4">
		<p class="text-sm font-medium {transaction.income ? 'text-green-500' : 'text-red-500'}">
			{transaction.income ? '+' : '-'}{@html formatAmount(transaction.amount, currencies[currency])}
		</p>

		<button 
			onclick={(e) => { toggleDeleteConfirmationModal(); e.stopPropagation(); }}
			class="size-8 flex items-center justify-center rounded-md text-zinc-500 hover:text-red-500 transition-colors"
		>
			<Trash2 class="size-4"/>
		</button>
	</div>
</div>

<Modal isOpen={isDeleteConfirmationModalOpen} onClose={toggleDeleteConfirmationModal}>
	<div class="flex flex-col p-6">
		<div class="flex flex-col gap-4">
			<p class="text-lg font-medium">Delete Transaction</p>
			<p class="text-zinc-500">Are you sure you want to delete this transaction? This action cannot be undone.</p>
		</div>

		<div class="flex flex-row justify-end gap-2">
			<button
				onclick={toggleDeleteConfirmationModal}
				class="px-4 py-2 rounded-md text-sm font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 transition-colors duration-200"
			>
				Cancel
			</button>
			<button
				onclick={() => deleteTransaction(transaction)}
				class="px-4 py-2 rounded-md text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-colors duration-200"
			>
				Delete
			</button>
		</div>
	</div>
</Modal>

<Modal isOpen={isEditModalOpen} onClose={toggleEditModal}>
	<div class="flex items-center justify-between px-6 py-4 border-b">
		<div class="flex flex-row items-center gap-3">
			<SquarePen class="size-5 text-zinc-900 dark:text-zinc-50" />
			<p class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Edit Transaction</p>
		</div>

		<button onclick={toggleEditModal} class="rounded-full p-2.5 hover:bg-muted transition-colors">
			<X class="size-4" />
		</button>
	</div>

	<form class="flex flex-col gap-6 p-6" onsubmit={handleSubmit}>
		<div class="flex flex-col gap-2">
			<label class="text-sm font-medium" for="title">Title</label>
			<input 
				type="text" 
				id="title"
				bind:value={editedTransaction.title}
				required
				class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
			/>
		</div>

		<div class="flex flex-row gap-4">
			<div class="flex flex-col gap-2">
				<label class="text-sm font-medium">Type</label>
				<div class="flex flex-row gap-2 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-md">
					<button 
						type="button"
						onclick={() => editedTransaction.income = false}
						class="flex flex-row gap-2 items-center px-4 py-2 rounded-md text-sm font-medium transition-colors {!editedTransaction.income ? 'bg-zinc-50 dark:bg-zinc-900 shadow-sm' : ''}"
					>
						Expense
						<Triangle class="size-3 rotate-180 text-transparent fill-red-500" />
					</button>
					<button 
						type="button"
						onclick={() => editedTransaction.income = true}
						class="flex flex-row gap-2 items-center px-4 py-2 rounded-md text-sm font-medium transition-colors {editedTransaction.income ? 'bg-zinc-50 dark:bg-zinc-900 shadow-sm' : ''}"
					>
						Income
						<Triangle class="size-3 text-transparent fill-green-500" />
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
						value={editedTransaction.amount}
						oninput={formatAmountInput}
						required
						class="w-full px-3 py-2 text-right bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
					/>
					<p class="ms-2 font-medium">{currencies[transaction.currency]}</p>
				</div>
			</div>
		</div>

		<div class="space-y-2">
			<label class="text-sm font-medium" for="date">Date</label>
			<input 
				type="date" 
				id="date"
				value={formatDateForInput(editedTransaction.date)}
				oninput={(e) => editedTransaction.date = e.target.value}
				required
				class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
			/>
		</div>

		<div class="flex flex-col gap-2">
			<label class="text-sm font-medium flex items-center gap-2" for="account">
				<ArrowRightLeft class="size-4 text-zinc-500" />
				Account
			</label>
			<select 
				id="account"
				bind:value={editedTransaction.account_id}
				onchange={handleAccountChange}
				class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
			>
				{#each userAccounts as account}
					<option value={account.id}>{account.name} ({currencies[account.currency]})</option>
				{/each}
			</select>
			
			{#if showAccountChangeWarning}
				<div class="mt-1 p-2 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md">
					<p class="text-xs text-amber-700 dark:text-amber-400">
						Moving this transaction will update the balance of both accounts.
					</p>
				</div>
			{/if}
		</div>

		<div class="flex flex-row items-center gap-4 w-full">
			<div class="space-y-2 w-full">
				<label class="text-sm font-medium" for="category">Category</label>
				<select 
					id="category"
					bind:value={editedTransaction.category_name}
					class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
				>
					{#each categories as category}
						<option value={category.name}>{category.name}</option>
					{/each}
				</select>
			</div>

			<div class="space-y-2 w-full">
				<label class="text-sm font-medium" for="subcategory">Subcategory</label>
				<select 
					id="subcategory"
					bind:value={editedTransaction.subcategory_name}
					class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
				>
					<option value={null}>None</option>
					{#each selectedSubcategories as subcategory}
						<option value={subcategory}>{subcategory}</option>
					{/each}
				</select>
			</div>
		</div>

		<div class="flex flex-row justify-end gap-2 text-sm font-medium [&_*]:transition-all [&_*]:duration-200">
			<button 
				type="button"
				onclick={toggleEditModal}
				class="px-4 py-2 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
			>
				Cancel
			</button>
			<button 
				type="submit"
				class="px-4 py-2 rounded-md text-zinc-50 bg-indigo-500 hover:bg-indigo-600 dark:hover:bg-indigo-400"
			>
				Save
			</button>
		</div>
	</form>
</Modal>	