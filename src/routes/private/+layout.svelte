<script>
    import { loadAllTransactions, loadAllBudgets, loadAllCategories } from '$lib/stores/accountData.js';
    import { initializeAccounts } from '$lib/utils/accounts.svelte.js';
    import { accounts } from '$lib/stores/accounts.js';
    import { onMount } from 'svelte';

    import NotificationPopupContainer from '$lib/components/NotificationPopupContainer.svelte';
    import LeftBar from '$lib/components/layout/LeftBar.svelte';
    import Header from '$lib/components/layout/Header.svelte';

	let { children, data } = $props();

    let hasLoaded = $state(false);

    onMount(async () => {
        await initializeAccounts(data.user);

        await Promise.all([
            loadAllTransactions($accounts),
            loadAllBudgets($accounts),
            loadAllCategories($accounts)
        ]);

        hasLoaded = true;
    });
</script>

{#if hasLoaded}
    <div class="flex flex-col w-full h-screen">
        <Header user={data.user}/>
    
        <div class="relative flex flex-row h-full bg-zinc-100 dark:bg-zinc-950 text-zinc-100 dark:text-zinc-100 ">
            <LeftBar/>
            {@render children()}
        </div>

	    <NotificationPopupContainer />
    </div>
{/if}