<script>
    import BudgetList from '$lib/components/widgets/BudgetList.svelte';
    import Graph from '$lib/components/widgets/Graph.svelte';

    let { data } = $props();
</script>

<div class="flex flex-row w-full p-4">
    <div class="w-1/2 p-4">
        <Graph />
    </div>

    <div class="flex flex-col w-1/2 h-full">
        <div class="w-full h-1/2 p-4">
            <BudgetList user={data.user}/>
        </div>
    </div>
</div>