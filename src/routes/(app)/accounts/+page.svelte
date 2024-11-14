<script>
    import { page } from '$app/stores';
    import { accounts, accountIndex } from '$lib/stores.svelte.js'

    import TransactionList from '$lib/widgets/TransactionList.svelte'
    import PieChart from '$lib/widgets/PieChart.svelte'
    import AccountList from '$lib/widgets/AccountList.svelte'
    import BudgetList from '$lib/widgets/BudgetList.svelte'
</script>

<div class="bg-{$accounts[$accountIndex].color}-900 w-full h-screen">
    <div class="size-full transition-all duration-200 ease-in-out bg-gradient-to-t from-neutral-900/85 to-neutral-800/90 p-2">
        <div class="flex flex-row size-full">
            <div class="flex flex-col w-2/3 h-full">
                <PieChart pieSide='right' page={$page.url.pathname} width='w-2/3' height='h-5/12'/>
                
                <div class="flex flex-row w-full h-7/12">
                    <AccountList width='w-2/5' height='h-full'/>
                    <BudgetList width='w-3/5' height='h-full'/>
                </div>
            </div>
            
            <TransactionList width='w-1/3' height='h-full'/>
        </div>
    </div>
</div>