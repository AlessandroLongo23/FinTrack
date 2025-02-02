<script>
    import { loadAllTransactions, loadAllBudgets } from '$lib/stores/accountData.svelte.js';
    import { initializeAccounts } from '$lib/stores/accounts.svelte.js';
    import { accounts } from '$lib/stores/accounts.svelte.js';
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
            loadAllBudgets($accounts)
        ]);

        hasLoaded = true;
    });
</script>

{#if hasLoaded}
    <div class="min-h-screen flex flex-row bg-zinc-100 dark:bg-zinc-950 text-zinc-100 dark:text-zinc-100 ">
        <LeftBar/>

        <div class="flex flex-col w-full h-full">
            <Header user={data.user}/>
            {@render children()}
        </div>

	    <NotificationPopupContainer />
    </div>
{/if}