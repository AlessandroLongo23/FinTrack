<script>
    import { page } from '$app/stores';
    import { accounts, accountIndex } from '$lib/stores.svelte.js'

    import ThemeToggle from '$lib/components/ThemeToggle.svelte'

    import TransactionList from '$lib/widgets/TransactionList.svelte'
    import PieChart from '$lib/widgets/PieChart.svelte'
    import AccountList from '$lib/widgets/AccountList.svelte'
    import BudgetList from '$lib/widgets/BudgetList.svelte'
</script>

<div class="flex flex-col size-full w-full h-screen p-2 dark:bg-zinc-950 bg-zinc-50">
    <div class="flex flex-row justify-between items-center px-4 pt-5 pb-3 mx-4">
        <h2 class="text-zinc-900 dark:text-zinc-50 text-3xl font-bold">Wallet</h2>
        <ThemeToggle />
    </div>

    <div class="flex flex-row w-full h-[calc(100vh-5rem)]">
        <div class="flex flex-row w-2/3 h-full">
            <AccountList width='w-1/3' height='h-full'/>

            <div class="flex flex-col w-2/3 h-full">
                <PieChart pieSide='right' page={$page.url.pathname} width='w-full' height='h-5/12'/>
                <BudgetList width='w-full' height='h-7/12'/>
            </div>
        </div>
        
        <TransactionList width='w-1/3' height='h-full'/>
    </div>
</div>