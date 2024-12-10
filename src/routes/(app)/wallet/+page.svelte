<script>
    import { page } from '$app/stores';
    import { accounts, accountIndex } from '$lib/stores.svelte.js'

    import ThemeToggle from '$lib/components/ThemeToggle.svelte'

    import TransactionList from '$lib/widgets/TransactionList.svelte'
    import SpendingGraph from '$lib/widgets/SpendingGraph.svelte'
    import PieChart from '$lib/widgets/PieChart.svelte'
    import AccountList from '$lib/widgets/AccountList.svelte'
    import BudgetList from '$lib/widgets/BudgetList.svelte'
</script>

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