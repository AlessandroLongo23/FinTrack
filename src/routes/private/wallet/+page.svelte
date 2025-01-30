<script>
    import TransactionList from '$lib/components/widgets/TransactionList.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';
    import BudgetList from '$lib/components/widgets/BudgetList.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';

    let { data } = $props();
</script>

<div class="flex flex-row w-full h-[calc(100vh-4.5rem)] bg-zinc-100 dark:bg-zinc-950">
    <div class="w-1/4">
        <AccountList user={data.user}/>
    </div>

    <div class="flex flex-col w-3/8 h-full">
        <div class="h-1/2">
            <PieChart pieSide='right' user={data.user}/>
        </div>

        <div class="h-1/2">
            <BudgetList user={data.user}/>
        </div>
    </div>

    <div class="w-3/8">
        <TransactionList user={data.user}/>
    </div>
</div>