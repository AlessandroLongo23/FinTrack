<script>
    import { transactions, addTransaction } from '$lib/stores/transactions.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.svelte.js';
    import { fly, fade, blur } from 'svelte/transition';
    import { supabase } from '$lib/supabase.js';
    import { Plus, X } from 'lucide-svelte';
    import { onMount } from 'svelte';

    let categories = $state([]);
    let isOpen = $state(false);
    let suggestions = $state([]);
    let showSuggestions = $state(false);
    let isLoading = $state(false);
    let isNewCategory = $state(false);
    
    let amount = $state('');
    let title = $state('');
    let date = $state(new Date().toISOString().split('T')[0]);
    let isIncome = $state(false);
    let category_name = $state('');
    let subcategory_name = $state('');

    let transaction = $derived({
        account_id: $activeAccount.id,
        amount: amount,
        title: title,
        date: date,
        income: isIncome,
        category_name: category_name,
        subcategory_name: subcategory_name,
        hexColor: isIncome ? '#22c55e' : '#ef4444',
        currency: $activeAccount.currency
    });

    let selectedSubcategories = $derived.by(() => {
        const category = categories.find(c => c.name === category_name);
        return category?.subcategories || [];
    });

    const handleTitleInput = (e) => {
        title = e.target.value;

        if (title.length >= 3) {
            const uniqueSuggestions = [...new Set(
                $transactions
                    .filter(t => t.title.toLowerCase().includes(title.toLowerCase()))
                    .map(t => t.title)
            )];

            suggestions = uniqueSuggestions
                .map(title => $transactions.find(t => t.title === title))
                .slice(0, 5);

            showSuggestions = suggestions.length > 0;
        } else {
            showSuggestions = false;
        }
    };

    const selectSuggestion = (suggestion) => {
        title = suggestion.title;
        amount = suggestion.amount;
        isIncome = suggestion.income;
        category_name = suggestion.category_name;
        subcategory_name = suggestion.subcategory_name;
        showSuggestions = false;
    };

    const toggleModal = () => {
        isOpen = !isOpen;
        showSuggestions = false;
        amount = '';
        title = '';
        date = new Date().toISOString().split('T')[0];
        isIncome = false;
        category_name = '';
        subcategory_name = '';
    }

    const handleSubmit = async () => {
        isLoading = true;
        await addTransaction(transaction);

        isOpen = false;
        amount = '';
        title = '';
        date = new Date().toISOString().split('T')[0];
        isIncome = false;
        isLoading = false;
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
        const { data: transactionsData } = await supabase
            .from('transactions')
            .select('category_name, subcategory_name')
            .eq('account_id', account.id);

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
                <div class="space-y-2 relative">
                    <label for="title" class="text-sm font-medium">Title</label>
                    <input 
                        type="text" 
                        id="title" 
                        placeholder="Enter title" 
                        value={title}
                        oninput={handleTitleInput}
                        required
                        class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                    />
                    
                    {#if showSuggestions}
                        <div 
                            class="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg"
                            transition:fade={{ duration: 100 }}
                        >
                            {#each suggestions as suggestion}
                                <button
                                    type="button"
                                    onclick={() => selectSuggestion(suggestion)}
                                    class="w-full px-3 py-2 text-left hover:bg-muted transition-colors flex flex-col gap-1"
                                >
                                    <span class="font-medium">{suggestion.title}</span>
                                    <div class="flex flex-row items-center w-full justify-between text-sm text-zinc-900 dark:text-zinc-100">
                                        <p>{suggestion.category_name}</p>
                                        <p class={suggestion.income ? 'text-green-500' : 'text-red-500'}>
                                            {suggestion.income ? '+' : '-'}{Math.abs(suggestion.amount).toFixed(2)} €
                                        </p>
                                    </div>
                                </button>
                            {/each}
                        </div>
                    {/if}
                </div>

                <div class="space-y-2">
                    <label for="amount" class="text-sm font-medium">Amount</label>
                    <div class="flex flex-row items-center gap-2">
                        <input 
                            type="text"
                            id="amount" 
                            inputmode="decimal"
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

                <div class="flex flex-row items-center gap-4 w-full">
                    <div class="space-y-2 w-full">
                        <label for="category" class="text-sm font-medium">Category</label>
                        <div class="flex flex-row gap-2">
                            {#if isNewCategory}
                                <input 
                                    type="text" 
                                    id="category"
                                    placeholder="Enter new category"
                                    bind:value={category_name}
                                    class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                                />
                            {:else}
                                <select 
                                    name="category" 
                                    id="category" 
                                    bind:value={category_name} 
                                    class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                                >
                                    <option value="">Select category</option>
                                    {#each categories as category}
                                        <option value={category.name}>{category.name}</option>
                                    {/each}
                                </select>
                            {/if}
                            <button 
                                type="button"
                                onclick={() => {
                                    isNewCategory = !isNewCategory;
                                    category_name = '';
                                    subcategory_name = '';
                                }}
                                class="px-3 py-2 bg-muted hover:bg-muted/80 rounded-md transition-colors"
                            >
                                {isNewCategory ? 'Select' : 'New'}
                            </button>
                        </div>
                    </div>

                    {#if selectedSubcategories.length > 0 && !isNewCategory}
                        <div class="space-y-2 w-full">
                            <label for="subcategory" class="text-sm font-medium">Subcategory</label>
                            <select name="subcategory" id="subcategory" bind:value={subcategory_name} class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input">
                                <option value="">Select subcategory</option>
                                {#each selectedSubcategories as subcategory}
                                    <option value={subcategory}>{subcategory}</option>
                                {/each}
                            </select>
                        </div>
                    {/if}
                </div>

                <div class="pt-4 border-t">
                    <button 
                        type="submit" 
                        class="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-2.5 rounded-md font-medium transition-colors {isLoading ? 'opacity-50 cursor-not-allowed' : ''}"
                    >
                        {isLoading ? 'Adding...' : 'Add Transaction'}
                    </button>
                </div>
            </form>

        </div>
    </div>
{/if}