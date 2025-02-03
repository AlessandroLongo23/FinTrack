<script>
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
    import { graphState } from '$lib/stores/graphState.svelte.js';
    import SpendingGraph from './SpendingGraph.svelte';
    import BalanceGraph from './BalanceGraph.svelte';
    import { Triangle } from 'lucide-svelte';

    let { user } = $props();
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out">
    <h2 class="{widgetTitleStyle}">Graph</h2>

    <div class="relative flex flex-col gap-2 w-full h-full p-4 rounded-lg {widgetStyle}">
        <div class="flex flex-row items-center justify-between w-full">
            <div class="flex flex-row gap-2 p-2">
                <button 
                    class="text-zinc-900 dark:text-zinc-100 font-medium {graphState.activeGraph === 'spending' ? 'opacity-100' : 'opacity-50'}" 
                    onclick={() => graphState.activeGraph = 'spending'}
                >
                    Spending
                </button>
                <button 
                    class="text-zinc-900 dark:text-zinc-100 font-medium {graphState.activeGraph === 'balance' ? 'opacity-100' : 'opacity-50'}" 
                    onclick={() => graphState.activeGraph = 'balance'}
                >
                    Balance
                </button>
            </div>

            <div class="flex flex-row gap-2">
                <select
                    bind:value={graphState.selectedMonths}
                    class="px-3 py-1.5 text-sm rounded-md cursor-pointer select-none bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                >
                    <option value={3}>3 Months</option>
                    <option value={6}>6 Months</option>
                    <option value={12}>12 Months</option>
                    <option value={24}>24 Months</option>
                </select>

                <select
                    bind:value={graphState.selectedInterval}
                    class="px-3 py-1.5 text-sm rounded-md cursor-pointer select-none bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                </select>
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