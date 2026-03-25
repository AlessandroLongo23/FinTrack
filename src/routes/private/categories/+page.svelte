<script lang="ts">
    import CategoryTransactionList from '$lib/components/widgets/CategoryTransactionList.svelte';
    import CategorySpendingGraph from '$lib/components/widgets/CategorySpendingGraph.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';
    import CategoryManager from '$lib/components/widgets/CategoryManager.svelte';
    import SolarIcon from '$lib/components/SolarIcon.svelte';

    import { selectedTimeFrame } from '$lib/stores/filters.svelte';

    import type { Category, SelectedTimeFrame } from '$lib/types';
    import { t } from '$lib/i18n';

    let selectedCategory: Category | null = $state(null);
    let isManagerOpen = $state(false);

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
                label: t('common.selectedPeriod')
            });
        }
    }
</script>

<CategoryManager isOpen={isManagerOpen} onClose={() => isManagerOpen = false} />

<!-- Manage categories button — fixed to top-right of page area -->
<div class="fixed top-[4.25rem] right-4 z-30">
    <button
        type="button"
        onclick={() => isManagerOpen = true}
        class="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium shadow-md transition-all duration-150"
        style="background: oklch(var(--card)); border: 1px solid oklch(var(--border)); color: oklch(var(--foreground)); box-shadow: 0 2px 8px oklch(0 0 0 / 0.08);"
    >
        <SolarIcon name="solar:widget-5-bold" size={14} />
        {t('categories.manageCategories')}
    </button>
</div>

<div class="flex flex-col md:flex-row w-full md:h-[calc(100vh-5.25rem)] md:overflow-hidden p-4 md:p-5 gap-4 md:gap-5">
    <div class="flex flex-col md:flex-1 md:min-w-0 md:min-h-0 gap-4 md:gap-5">
        <div class="h-72 md:flex-1 md:h-auto md:min-h-0">
            <PieChart pieSide='right' on:categorySelected={handleCategorySelected}/>
        </div>

        <div class="h-72 md:flex-1 md:h-auto md:min-h-0">
            <CategorySpendingGraph selectedCategory={selectedCategory} on:timeFrameSelected={handleTimeFrameSelected} />
        </div>
    </div>

    <div class="h-96 md:w-[420px] md:h-full md:flex-shrink-0">
        <CategoryTransactionList selectedCategory={selectedCategory} />
    </div>
</div>