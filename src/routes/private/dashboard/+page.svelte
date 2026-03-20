<script lang="ts">
    import SmallTransactionList from '$lib/components/widgets/SmallTransactionList.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';
    import TotalWorth from '$lib/components/widgets/TotalWorth.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';
    import Graph from '$lib/components/widgets/Graph.svelte';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';

    import type { User, Category, SelectedTimeFrame } from '$lib/types';

    interface PageData {
        user: User | null;
    }

    let { data }: { data: PageData } = $props();
    let selectedCategory: Category | null = $state(null);

    function handleCategorySelected(event: CustomEvent<Category | null>) {
        selectedCategory = event.detail;
    }

    function handleTimeFrameSelected(event: CustomEvent<SelectedTimeFrame | null>) {
        selectedTimeFrame.set(event.detail);
    }
</script>

<div class="flex flex-row w-full h-[calc(100vh-5.25rem)] p-4">
    <div class="w-1/4 flex flex-col h-full">
        <div class="p-4 flex-none">
            <TotalWorth />
        </div>

        <div class="p-4 flex-1 min-h-0">
            <AccountList user={data.user}/>
        </div>
    </div>

    <div class="flex flex-col h-full w-3/8 justify-between">
        <div class="w-full h-1/2 p-4">
            <Graph on:timeFrameSelected={handleTimeFrameSelected} />
        </div>

        <div class="w-full h-1/2 p-4">
            <PieChart pieSide='right' on:categorySelected={handleCategorySelected}/>
        </div>
    </div>

    <div class="w-3/8 p-4">
        <SmallTransactionList />
    </div>
</div>