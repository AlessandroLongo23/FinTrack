<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { graphState } from '$lib/stores/graphState.svelte';
    import { GraphInterval, type SelectedTimeFrame } from '$lib/types';
    import { Wallet } from 'lucide-svelte';
    import { createEventDispatcher } from 'svelte';

    import SpendingGraph from './SpendingGraph.svelte';
    import BalanceGraph from './BalanceGraph.svelte';

    const dispatch = createEventDispatcher<{ timeFrameSelected: SelectedTimeFrame | null }>();

    function handleTimeFrameSelected(event: CustomEvent<SelectedTimeFrame | null>): void {
        dispatch('timeFrameSelected', event.detail);
    }

    const graphIntervals: readonly GraphInterval[] = [
        GraphInterval.Daily,
        GraphInterval.Weekly,
        GraphInterval.Monthly,
    ];
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row items-center justify-between p-2 border-b">
        <div class="flex flex-row items-center gap-2 ps-4">
            <Wallet class="w-5 h-5 {widgetTitleStyle}" />
            <p class="{widgetTitleStyle}">Wallet</p>
        </div>

        <div class="flex flex-row items-center gap-2 bg-zinc-100 dark:bg-zinc-900 rounded-md p-1">
            <button
                class="flex flex-row items-center gap-2 rounded-md px-2 py-1 md:px-4 md:py-2 text-xs md:text-sm text-zinc-900 dark:text-zinc-100 cursor-pointer transition-all duration-200 ease-in-out {graphState.activeGraph === 'spending' ? 'dark:bg-zinc-925 bg-zinc-50' : ''}"
                onclick={() => graphState.activeGraph = 'spending'}
            >
                Spending
            </button>

            <button
                class="flex flex-row items-center gap-2 rounded-md px-2 py-1 md:px-4 md:py-2 text-xs md:text-sm text-zinc-900 dark:text-zinc-100 cursor-pointer transition-all duration-200 ease-in-out {graphState.activeGraph === 'balance' ? 'dark:bg-zinc-925 bg-zinc-50' : ''}"
                onclick={() => graphState.activeGraph = 'balance'}
            >
                Balance
            </button>
        </div>
    </div>

    <div class="relative flex flex-col gap-4 w-full flex-1 min-h-0 p-4">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-1.5 md:gap-0 w-full">
            <div class="flex flex-row items-center gap-1.5">
                {#each [3, 6, 12, 24] as months}
                    <button
                        onclick={() => graphState.selectedMonths = months}
                        class="px-2 py-1 text-xs rounded-md cursor-pointer text-zinc-900 dark:text-zinc-100 {graphState.selectedMonths === months ? 'bg-zinc-100 dark:bg-zinc-700' : 'bg-zinc-50 dark:bg-zinc-900'}"
                    >
                        {months}M
                    </button>
                {/each}
            </div>

            <div class="flex flex-row items-center gap-1.5">
                {#each graphIntervals as interval}
                    <button
                        onclick={() => (graphState.selectedInterval = interval)}
                        class="px-2 py-1 text-xs rounded-md cursor-pointer text-zinc-900 dark:text-zinc-100 {graphState.selectedInterval === interval ? 'bg-zinc-100 dark:bg-zinc-700' : 'bg-zinc-50 dark:bg-zinc-900'}"
                    >
                        {interval}
                    </button>
                {/each}
            </div>
        </div>

        <div class="flex-1 min-h-0 w-full">
            {#if graphState.activeGraph === 'spending'}
                <SpendingGraph on:timeFrameSelected={handleTimeFrameSelected} />
            {:else}
                <BalanceGraph on:timeFrameSelected={handleTimeFrameSelected} />
            {/if}
        </div>
    </div>
</div> 