<script lang="ts">
    import { loadAllTransactions, loadAllBudgets, loadAllCategories } from '$lib/stores/accountData';
    import { initializeAccounts } from '$lib/utils/accounts.svelte';
    import { accounts } from '$lib/stores/accounts';
    import { onMount } from 'svelte';

    import NotificationPopupContainer from '$lib/components/NotificationPopupContainer.svelte';
    import LeftBar from '$lib/components/layout/LeftBar.svelte';
    import Header from '$lib/components/layout/Header.svelte';

	import type { Snippet } from 'svelte';
	import type { User } from '$lib/types';

	interface PageData {
		user: User | null;
	}

	let { children, data }: { children: Snippet; data: PageData } = $props();

    let hasLoaded = $state(false);

    onMount(async () => {
        if (data.user) await initializeAccounts(data.user);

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