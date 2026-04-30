<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { graphState } from '$lib/stores/graphState.svelte';
    import { Currency, GraphInterval, type SelectedTimeFrame } from '$lib/types';
    import { Wallet, TrendingUp, Triangle } from 'lucide-svelte';
    import { createEventDispatcher } from 'svelte';
    import { activeAccount } from '$lib/stores/accounts';
    import { baseCurrency, currencySymbolsMap } from '$lib/stores/currency';
    import { formatAmount } from '$lib/utils/format.svelte';

    import SpendingGraph from './SpendingGraph.svelte';
    import BalanceGraph from './BalanceGraph.svelte';
    import { t } from '$lib/i18n';

    const dispatch = createEventDispatcher<{ timeFrameSelected: SelectedTimeFrame | null }>();

    function handleTimeFrameSelected(event: CustomEvent<SelectedTimeFrame | null>): void {
        dispatch('timeFrameSelected', event.detail);
    }

    const graphIntervals: readonly GraphInterval[] = [
        GraphInterval.Daily,
        GraphInterval.Weekly,
        GraphInterval.Monthly,
    ];

    // Period presets, keyed by interval — values are in the interval's native unit
    const periodPresets: Record<GraphInterval, { value: number; label: string }[]> = {
        [GraphInterval.Daily]:   [{ value: 7, label: '1W' }, { value: 14, label: '2W' }, { value: 28, label: '4W' }],
        [GraphInterval.Weekly]:  [{ value: 4, label: '1M' }, { value: 8, label: '2M' }, { value: 12, label: '3M' }],
        [GraphInterval.Monthly]: [{ value: 3, label: '3M' }, { value: 6, label: '6M' }, { value: 12, label: '12M' }, { value: 24, label: '24M' }],
    };
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="card-header">
        <div class="flex items-center gap-2">
            <Wallet class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
            <p class={widgetTitleStyle}>{t('graph.wallet')}</p>
        </div>

        <div role="group" aria-label={t('graph.graphView')} class="flex items-center bg-surface-hover rounded-md p-0.5 gap-0.5">
            <button
                aria-pressed={graphState.activeGraph === 'spending'}
                class="text-xs font-medium px-3 py-1 rounded-sm cursor-pointer transition-colors duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                    {graphState.activeGraph === 'spending'
                        ? 'bg-card text-foreground shadow-card'
                        : 'text-muted-foreground hover:text-foreground'}"
                onclick={() => graphState.activeGraph = 'spending'}
            >
                {t('graph.spending')}
            </button>
            <button
                aria-pressed={graphState.activeGraph === 'balance'}
                class="text-xs font-medium px-3 py-1 rounded-sm cursor-pointer transition-colors duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                    {graphState.activeGraph === 'balance'
                        ? 'bg-card text-foreground shadow-card'
                        : 'text-muted-foreground hover:text-foreground'}"
                onclick={() => graphState.activeGraph = 'balance'}
            >
                {t('graph.balance')}
            </button>
        </div>
    </div>

    <div class="relative flex flex-col gap-4 w-full flex-1 min-h-0 p-4">
        <div class="flex items-center gap-0.5 flex-wrap justify-between" role="group" aria-label={t('graph.chartControls')}>
            <div class="flex items-center gap-0.5">
                {#each graphIntervals as interval}
                    <button
                        onclick={() => graphState.setInterval(interval)}
                        aria-pressed={graphState.selectedInterval === interval}
                        class="text-xs font-medium px-2 py-0.5 rounded-sm cursor-pointer transition-colors duration-150
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                            {graphState.selectedInterval === interval
                                ? 'bg-surface-hover text-foreground'
                                : 'text-muted-foreground hover:text-foreground'}"
                    >
                        {interval}
                    </button>
                {/each}
                <span class="w-px h-3 bg-border mx-0.5" aria-hidden="true"></span>
                {#each periodPresets[graphState.selectedInterval] as preset}
                    <button
                        onclick={() => graphState.selectedMonths = preset.value}
                        aria-pressed={graphState.selectedMonths === preset.value}
                        class="text-xs font-medium px-2 py-0.5 rounded-sm cursor-pointer transition-colors duration-150
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                            {graphState.selectedMonths === preset.value
                                ? 'bg-surface-hover text-foreground'
                                : 'text-muted-foreground hover:text-foreground'}"
                    >
                        {preset.label}
                    </button>
                {/each}
            </div>

            {#if graphState.activeGraph === 'spending'}
                {@const symbol = currencySymbolsMap[($activeAccount ? $activeAccount.currency : $baseCurrency) as Currency]}
                <div class="flex items-center gap-3 text-xs font-medium" aria-label={t('graph.averages')}>
                    <div class="flex items-center gap-1.5" title={t('graph.avgIncome')}>
                        <Triangle class="size-2.5 text-transparent fill-green-500/60" aria-hidden="true" />
                        <span class="text-muted-foreground tabular-nums">
                            {@html formatAmount(graphState.avgIncome, symbol)}
                        </span>
                    </div>
                    <div class="flex items-center gap-1.5" title={t('graph.avgExpense')}>
                        <Triangle class="size-2.5 text-transparent fill-red-500/60 rotate-180" aria-hidden="true" />
                        <span class="text-muted-foreground tabular-nums">
                            {@html formatAmount(graphState.avgExpense, symbol)}
                        </span>
                    </div>
                </div>
            {/if}

            {#if graphState.activeGraph === 'balance'}
                {@const hex = $activeAccount ? $activeAccount.hex_color : '#71717a'}
                <span class="w-px h-3 bg-border mx-0.5" aria-hidden="true"></span>
                <button
                    class="flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-sm transition-colors duration-150
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                        {graphState.showProjection ? 'border' : 'text-muted-foreground hover:text-foreground'}
                        {!graphState.canProject ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}"
                    style={graphState.showProjection
                        ? `color: ${hex}; background-color: ${hex}1a; border-color: ${hex}4d`
                        : ''}
                    onclick={() => { if (graphState.canProject) graphState.showProjection = !graphState.showProjection; }}
                    title={!graphState.canProject ? t('graph.projectionNotEnoughData') : t('graph.projection')}
                    aria-label={t('graph.projection')}
                    aria-pressed={graphState.showProjection}
                    disabled={!graphState.canProject}
                >
                    <TrendingUp class="w-3 h-3" />
                    <span>{t('graph.projection')}</span>
                </button>
            {/if}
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