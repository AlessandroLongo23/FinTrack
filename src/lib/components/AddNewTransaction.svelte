<script>
    import { activeAccount, fetchAccounts } from '$lib/stores/accounts.svelte.js';
    import { fetchTransactions } from '$lib/stores/transactions.svelte.js';
    import { fly, fade, blur } from 'svelte/transition';
    import { supabase } from '$lib/supabase.js';
    import { Plus, X } from 'lucide-svelte';
    import { onMount } from 'svelte';

    let { user } = $props();

    let date = $state(new Date().toISOString().split('T')[0]);
    let categories = $state([]);
    let categoryName = $state('');
    let subCategoryName = $state('');
    let isIncome = $state(false);
    let isOpen = $state(false);
    let accountId = $state('');
    let accounts = $state([]);
    let amount = $state('');
    let title = $state('');

    const toggleModal = () => {
        isOpen = !isOpen;
    }

    const handleSubmit = async () => {
        const { data, error } = await supabase
            .from('transactions')
            .insert({
                account_id: accountId,
                income: isIncome,
                amount: amount,
                title: title,
                date: date,
                category_name: categoryName,
                subcategory_name: subCategoryName,
            })
            .select();

        if (error) {
            console.error('Error adding transaction:', error);
        } else {
            console.log('Transaction added:', data);
        }

        isOpen = false;
        amount = '';
        title = '';
        date = new Date().toISOString().split('T')[0];
        isIncome = false;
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

        amount = value;
    }

    onMount(async () => {
        accounts = await fetchAccounts(user.id);

        if ($activeAccount) {
            let transactions = await fetchTransactions($activeAccount.id);

            const categoryMap = new Map();
            
            transactions.forEach(transaction => {
                if (!categoryMap.has(transaction.category_name)) {
                    categoryMap.set(transaction.category_name, new Set());
                }
                if (transaction.subcategory_name) {
                    categoryMap.get(transaction.category_name).add(transaction.subcategory_name);
                }
            });

            categories = Array.from(categoryMap).map(([name, subcategories]) => ({
                name,
                subcategories: Array.from(subcategories)
            }));
        }
    });
</script>

<button onclick={toggleModal} class="flex flex-row items-center gap-4 bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md transition-colors duration-200">
    <p class="text-sm">Add transaction</p>
    <Plus class="size-5"/>
</button>

{#if isOpen}
    <div class="fixed inset-0 z-50 flex items-center justify-center">
        <div transition:fade={{ duration: 200 }} class="absolute inset-0 bg-background/80">
            <div transition:blur={{ duration: 200, amount: 16 }} class="h-full w-full"></div>
        </div>
        
        <div 
            transition:fly={{ duration: 300, y: 50 }}
            class="bg-card text-card-foreground w-full max-w-md rounded-lg border shadow-lg relative"
        >
            <div class="flex items-center justify-between p-6 border-b">
                <h2 class="text-lg font-semibold">Add New Transaction</h2>
                <button onclick={toggleModal} class="rounded-full p-2.5 hover:bg-muted transition-colors">
                    <X class="size-4" />
                </button>
            </div>

            <form onsubmit={handleSubmit} class="p-6 space-y-6">
                <div class="space-y-2">
                    <label for="account" class="text-sm font-medium">Account</label>
                    <select id="account" bind:value={accountId} class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input">
                        {#each accounts as account}
                            <option value={account.id}>{account.name}</option>
                        {/each}
                    </select>
                </div>

                <div class="space-y-2">
                    <label for="amount" class="text-sm font-medium">Amount</label>
                    <div class="flex flex-row items-center gap-2">
                        <input 
                            type="text"
                            inputmode="decimal"
                            id="amount" 
                            placeholder="0.00" 
                            bind:value={amount}
                            oninput={formatAmount}
                            required
                            class="w-full px-3 py-2 text-right bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                        />
                        <p class="ms-2 font-medium">€</p>
                    </div>
                </div>

                <div class="space-y-2">
                    <label for="title" class="text-sm font-medium">Title</label>
                    <input 
                        type="text" 
                        id="title" 
                        placeholder="Enter title" 
                        bind:value={title}
                        required
                        class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                    />
                </div>

                <div class="space-y-2">
                    <label for="date" class="text-sm font-medium">Date</label>
                    <input 
                        type="date" 
                        id="date" 
                        bind:value={date}
                        required
                        class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                    />
                </div>

                <div class="flex flex-row items-center gap-4">
                    <label for="type" class="text-sm font-medium">Type</label>
                    <div class="flex flex-row items-center gap-1 p-1 bg-muted rounded-lg">
                        <button 
                            type="button"
                            onclick={() => isIncome = false}
                            class="px-4 py-2 rounded-md text-sm font-medium transition-colors {!isIncome ? 'bg-background shadow-sm' : 'hover:bg-background/50'}"
                        >
                            Expense
                        </button>
                        <button 
                            type="button"
                            onclick={() => isIncome = true}
                            class="px-4 py-2 rounded-md text-sm font-medium transition-colors {isIncome ? 'bg-background shadow-sm' : 'hover:bg-background/50'}"
                        >
                            Income
                        </button>
                    </div>
                </div>

                <div class="flex flex-row items-center gap-4">
                    <div class="space-y-2">
                        <label for="category" class="text-sm font-medium">Category</label>
                        <select name="category" id="category" bind:value={categoryName} class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input">
                            {#each categories as category}
                                <option value={category.id}>{category.name}</option>
                            {/each}
                        </select>
                    </div>

                    {#if categories.find(category => category.name === categoryName)}
                        <div class="space-y-2">
                            <label for="subcategory" class="text-sm font-medium">Subcategory</label>
                            <select name="subcategory" id="subcategory" bind:value={subCategoryName} class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input">
                                {#each categories.find(category => category.name === categoryName)?.subcategories as subcategory}
                                    <option value={subcategory}>{subcategory}</option>
                                {/each}
                            </select>
                        </div>
                    {/if}
                </div>

                <div class="pt-4 border-t">
                    <button 
                        type="submit" 
                        class="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-2.5 rounded-md font-medium transition-colors"
                    >
                        Add Transaction
                    </button>
                </div>
            </form>
        </div>
    </div>
{/if}