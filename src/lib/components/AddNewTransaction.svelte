<script>
    import { fly, fade, blur } from 'svelte/transition';
    import { supabase } from '$lib/supabase.js';
    import { Plus, X } from 'lucide-svelte';
    import { onMount } from 'svelte';

    let { user } = $props();

    let date = $state(new Date().toISOString().split('T')[0]);
    let isLoading = $state(true);
    let description = $state('');
    let isIncome = $state(false);
    let isOpen = $state(false);
    let accounts = $state([]);
    let amount = $state('');

    const toggleModal = () => {
        isOpen = !isOpen;
    }

    const handleSubmit = async () => {
        const { data, error } = await supabase
            .from('transactions')
            .insert({
                amount: amount,
                description: description,
                date: date,
                income: isIncome
            })
            .select();

        if (error) {
            console.error('Error adding transaction:', error);
        } else {
            console.log('Transaction added:', data);
        }

        isOpen = false;
        amount = '';
        description = '';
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
        const { data, error } = await supabase
            .from('accounts')
            .select('*')
            .eq('user_id', user.id);

        if (error)
            console.error('Error fetching accounts:', error);

        accounts = data;
        isLoading = false;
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
                    <select id="account" class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input">
                        {#each accounts as account}
                            <option value={account.id}>{account.name}</option>
                        {/each}
                    </select>
                </div>

                <div class="space-y-2">
                    <label for="amount" class="text-sm font-medium">Amount</label>
                    <input 
                        type="text"
                        inputmode="decimal"
                        id="amount" 
                        placeholder="0.00" 
                        bind:value={amount}
                        oninput={formatAmount}
                        pattern="^\d*\.?\d{0,2}$"
                        required
                        class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                    />
                </div>

                <div class="space-y-2">
                    <label for="description" class="text-sm font-medium">Description</label>
                    <input 
                        type="text" 
                        id="description" 
                        placeholder="Enter description" 
                        bind:value={description}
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
                    <div class="inline-flex p-1 bg-muted rounded-lg">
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