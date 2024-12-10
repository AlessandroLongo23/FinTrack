<script>
    import { page } from '$app/stores';
    import { accounts, accountIndex } from '$lib/stores.svelte.js'

    import ThemeToggle from '$lib/components/ThemeToggle.svelte'

    import AccountList from '$lib/widgets/AccountList.svelte'
    import SpendingGraph from '$lib/widgets/SpendingGraph.svelte'
    import BalanceGraph from '$lib/widgets/BalanceGraph.svelte'
</script>

<div class="flex flex-row w-full h-[calc(100vh-5rem)]">
    <div class="flex flex-row w-2/3 h-full">
        <AccountList width='w-1/3' height='h-full'/>

        <div class="flex flex-col w-2/3 h-full">
            <SpendingGraph width="w-full" height="h-5/12" />
            <BalanceGraph width="w-full" height="h-1/2" />
        </div>
    </div>
</div>