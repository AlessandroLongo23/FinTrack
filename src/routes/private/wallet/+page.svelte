<script>
    import TransactionList from '$lib/components/widgets/TransactionList.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';
    import BudgetList from '$lib/components/widgets/BudgetList.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';

    let { data } = $props();
</script>

<div class="flex flex-row w-full h-[calc(100vh-4.5rem)] p-2">
    <div class="w-1/4 p-2">
        <AccountList user={data.user}/>
    </div>

    <div class="flex flex-col w-3/8 h-full">
        <div class="w-full h-1/2 p-2">
            <PieChart pieSide='right' user={data.user}/>
        </div>

        <div class="w-full h-1/2 p-2">
            <BudgetList user={data.user}/>
        </div>
    </div>

    <div class="w-3/8 p-2">
        <TransactionList user={data.user}/>
    </div>
</div>