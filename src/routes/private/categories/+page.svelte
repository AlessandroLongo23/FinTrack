<script>
    import CategoriesList from '$lib/components/widgets/CategoriesList.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';

    let { data } = $props();
</script>

<div class="flex flex-col p-4">
    <div class="p-4">
        <PieChart pieSide='right' user={data.user}/>
    </div>

    <div class="p-4">
        <CategoriesList />
    </div>
</div>