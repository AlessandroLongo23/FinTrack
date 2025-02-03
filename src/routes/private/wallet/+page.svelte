<script>
    import TransactionList from '$lib/components/widgets/TransactionList.svelte';
    import BudgetList from '$lib/components/widgets/BudgetList.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';

    let { data } = $props();
</script>

<div class="flex flex-row w-full p-2">
    <div class="w-1/4 p-2">
    </div>

    <div class="flex flex-col w-3/8 h-full">
        <div class="w-full h-1/2 p-2">
            <BudgetList user={data.user}/>
        </div>
    </div>

    
</div>