<script lang="ts">
    import { loadAllTransactions, loadAllBudgets, loadAllCategories } from '$lib/stores/accountData';
    import { initializeAccounts } from '$lib/utils/accounts.svelte';
    import { accounts } from '$lib/stores/accounts';
    import { onMount } from 'svelte';

    import NotificationPopupContainer from '$lib/components/NotificationPopupContainer.svelte';
    import LeftBar from '$lib/components/layout/LeftBar.svelte';
    import Header from '$lib/components/layout/Header.svelte';
    import BottomNav from '$lib/components/layout/BottomNav.svelte';
    import AccountBanner from '$lib/components/layout/AccountBanner.svelte';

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

        <div class="relative flex flex-row flex-1 min-h-0 bg-background text-foreground">
            <LeftBar/>
            <div class="flex flex-col flex-1 min-w-0 min-h-0">
                <AccountBanner user={data.user} />
                <main id="main-content" class="flex-1 min-h-0 overflow-y-auto md:overflow-hidden pb-16 md:pb-0">
                    {@render children()}
                </main>
            </div>
        </div>

        <BottomNav />
        <NotificationPopupContainer />
    </div>
{/if}