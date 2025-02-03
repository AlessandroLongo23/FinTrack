<script>
    import TransactionList from '$lib/components/widgets/TransactionList.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';
    import TotalWorth from '$lib/components/widgets/TotalWorth.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';
    import Graph from '$lib/components/widgets/Graph.svelte';

    let { data } = $props();
</script>

<div class="flex flex-row w-full h-[calc(100vh-4.25rem)] p-4">
    <div class="w-1/4 flex flex-col h-full">
        <div class="p-4 flex-none">
            <TotalWorth />
        </div>

        <div class="p-4 flex-1 min-h-0">
            <AccountList user={data.user}/>
        </div>
    </div>

    <div class="flex flex-col w-3/8 h-full justify-between">
        <div class="w-full h-1/2 p-4">
            <Graph user={data.user} />
        </div>

        <div class="w-full h-1/2 p-4">
            <PieChart pieSide='right' user={data.user}/>
        </div>
    </div>

    <div class="w-3/8 p-4">
        <TransactionList user={data.user}/>
    </div>
</div>