<script lang="ts">
    import CategoryTransactionList from '$lib/components/widgets/CategoryTransactionList.svelte';
    import CategorySpendingGraph from '$lib/components/widgets/CategorySpendingGraph.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';

    import { selectedTimeFrame } from '$lib/stores/filters.svelte';

    import type { Category, SelectedTimeFrame } from '$lib/types';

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

<div class="flex flex-row w-full h-[calc(100vh-5.25rem)] overflow-hidden p-5 gap-5">
    <div class="flex flex-col flex-1 min-w-0 min-h-0 gap-5">
        <div class="flex-1 min-h-0">
            <PieChart pieSide='right' on:categorySelected={handleCategorySelected}/>
        </div>

        <div class="flex-1 min-h-0">
            <CategorySpendingGraph selectedCategory={selectedCategory} on:timeFrameSelected={handleTimeFrameSelected} />
        </div>
    </div>

    <div class="w-80 flex-shrink-0 h-full">
        <CategoryTransactionList selectedCategory={selectedCategory} />
    </div>
</div>