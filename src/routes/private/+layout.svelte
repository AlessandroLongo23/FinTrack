<script>
    import { initializeAccounts, activeAccount } from '$lib/stores/accounts.svelte.js';
    import { loadTransactions } from '$lib/stores/transactions.svelte.js';
    import { loadBudgets } from '$lib/stores/budgets.svelte.js';
    import { loadAllTransactions, loadAllBudgets } from '$lib/stores/accountData.svelte.js';
    import { accounts } from '$lib/stores/accounts.svelte.js';
    import { onMount } from 'svelte';

    import LeftBar from '$lib/components/layout/LeftBar.svelte';
    import Header from '$lib/components/layout/Header.svelte';

	let { children, data } = $props();

    let hasLoaded = $state(false);

    onMount(async () => {
        await initializeAccounts(data.user);
        
        // Load all data for all accounts
        await Promise.all([
            loadAllTransactions($accounts),
            loadAllBudgets($accounts)
        ]);

        hasLoaded = true;
    });
</script>

{#if hasLoaded}
    <div class="min-h-screen text-zinc-100 flex flex-row dark:bg-zinc-950 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-950">
        <LeftBar/>

        <div class="flex flex-col w-full h-full">
            <Header user={data.user}/>
            {@render children()}
        </div>
    </div>
{/if}