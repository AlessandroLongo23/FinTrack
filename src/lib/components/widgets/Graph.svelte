<script>
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
    import { graphState } from '$lib/stores/graphState.svelte.js';
    import { ChartLine } from 'lucide-svelte';

    import SpendingGraph from './SpendingGraph.svelte';
    import BalanceGraph from './BalanceGraph.svelte';

    let { user } = $props();
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row items-center justify-between p-2 border-b">
        <div class="flex flex-row items-center gap-2 ps-4">
            <ChartLine class="w-5 h-5 {widgetTitleStyle}" />
            <h2 class="{widgetTitleStyle}">Graph</h2>
        </div>

        <div class="flex flex-row items-center gap-2 bg-zinc-100 dark:bg-zinc-900 rounded-md p-1">
            <button 
                class="flex flex-row items-center gap-2 rounded-md px-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 cursor-pointer transition-all duration-200 ease-in-out {graphState.activeGraph === 'spending' ? 'dark:bg-zinc-925 bg-zinc-50' : ''}" 
                onclick={() => graphState.activeGraph = 'spending'}
            >
                Spending
            </button>

            <button 
                class="flex flex-row items-center gap-2 rounded-md px-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 cursor-pointer transition-all duration-200 ease-in-out {graphState.activeGraph === 'balance' ? 'dark:bg-zinc-925 bg-zinc-50' : ''}" 
                onclick={() => graphState.activeGraph = 'balance'}
            >
                Balance
            </button>
        </div>
    </div>

    <div class="relative flex flex-col gap-4 w-full h-full p-4">
        <div class="flex flex-row items-center justify-between w-full">
            <div class="flex flex-row items-center gap-2">
                {#each [3, 6, 12, 24] as months}
                    <button
                        onclick={() => graphState.selectedMonths = months}
                        class="p-2 text-xs rounded-md cursor-pointer text-zinc-900 dark:text-zinc-100 {graphState.selectedMonths === months ? 'bg-zinc-100 dark:bg-zinc-700' : 'bg-zinc-50 dark:bg-zinc-900'}"
                    >
                        {months}M
                    </button>
                {/each}
            </div>

            <div class="flex flex-row items-center gap-2">
                {#each ['Daily', 'Weekly', 'Monthly'] as interval}
                    <button
                        onclick={() => graphState.selectedInterval = interval}
                        class="p-2 text-xs rounded-md cursor-pointer text-zinc-900 dark:text-zinc-100 {graphState.selectedInterval === interval ? 'bg-zinc-100 dark:bg-zinc-700' : 'bg-zinc-50 dark:bg-zinc-900'}"
                    >
                        {interval}
                    </button>
                {/each}
            </div>
        </div>

        <div class="h-full flex-1">
            {#if graphState.activeGraph === 'spending'}
                <SpendingGraph {user} />
            {:else}
                <BalanceGraph {user} />
            {/if}
        </div>
    </div>
</div> 