<script lang="ts">
    import CategoryTransactionList from '$lib/components/widgets/CategoryTransactionList.svelte';
    import CategorySpendingGraph from '$lib/components/widgets/CategorySpendingGraph.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';
    import TotalWorth from '$lib/components/widgets/TotalWorth.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';

    import { selectedTimeFrame } from '$lib/stores/filters.svelte';

    import type { User, Category, SelectedTimeFrame } from '$lib/types';

    interface PageData {
        user: User | null;
    }

    let { data }: { data: PageData } = $props();
    let selectedCategory: Category | null = $state(null);

    function handleCategorySelected(event: CustomEvent<Category | null>) {
        console.log(event.detail);
        selectedCategory = event.detail;
    }

    function handleTimeFrameSelected(event: CustomEvent<SelectedTimeFrame | { index: number | null }>) {
        if (!event.detail || (event.detail as SelectedTimeFrame).index === null) {
            selectedTimeFrame.set(null);
            return;
        }

        const detail = event.detail as SelectedTimeFrame;
        if (detail.start && detail.end) {
            // Use the date information provided by the component
            selectedTimeFrame.set({
                start: detail.start,
                end: detail.end,
                label: detail.label
            });
        } else {
            // Fallback to simple selection
            selectedTimeFrame.set({
                index: detail.index,
                label: "Selected period"
            });
        }
    }
</script>

<div class="flex flex-row w-full h-[calc(100vh-5.25rem)] p-4">
    <div class="w-1/4 flex flex-col h-full">
        <div class="p-4 flex-none">
            <TotalWorth />
        </div>

        <div class="flex-1 min-h-0 p-4">
            <AccountList user={data.user}/>
        </div>
    </div>

    <div class="w-5/12 flex flex-col h-full">
        <div class="w-full h-1/2 p-4">
            <PieChart pieSide='right' on:categorySelected={handleCategorySelected}/>
        </div>

        <div class="w-full h-1/2 p-4">
            <CategorySpendingGraph selectedCategory={selectedCategory} on:timeFrameSelected={handleTimeFrameSelected} />
        </div>
    </div>
        
    <div class="w-1/3 p-4">
        <CategoryTransactionList selectedCategory={selectedCategory} />
    </div>
</div>