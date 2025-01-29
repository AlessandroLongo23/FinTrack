<script>
    import TransactionList from '$lib/components/widgets/TransactionList.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';
    import BudgetList from '$lib/components/widgets/BudgetList.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';

    let { data } = $props();
</script>

<div class="flex flex-row w-full h-[calc(100vh-4.5rem)] bg-zinc-100 dark:bg-zinc-950">
    <div class="flex flex-row w-2/3 h-full">
        <AccountList width='w-1/3' height='h-full' user={data.user}/>

        <div class="flex flex-col w-2/3 h-full">
            <PieChart pieSide='right' width='w-full' height='h-5/12' user={data.user}/>
            <BudgetList width='w-full' height='h-7/12' user={data.user}/>
        </div>
    </div>
    
    <TransactionList width='w-1/3' height='h-full' user={data.user}/>
</div>