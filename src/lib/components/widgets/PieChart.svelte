<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { groupTransactionsByCategory, forStats } from '$lib/utils.svelte';
    import { transactions } from '$lib/stores/transactions';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { exchangeRates } from '$lib/stores/exchangeRates';
    import { Currency } from '$lib/types';
    import { themeStore } from '$lib/stores/theme';
    import { ChartPie, Triangle, Clock, X } from 'lucide-svelte';
    import { Chart } from 'chart.js/auto';
    import { createEventDispatcher, untrack } from 'svelte';

    import ChartTooltip from '$lib/components/ChartTooltip.svelte';
    import SolarIcon from '$lib/components/SolarIcon.svelte';
    import { normalizeColor, withAlpha } from '$lib/utils/color';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { t } from '$lib/i18n';

    const { pieSide }: { pieSide: string } = $props();
    const dispatch = createEventDispatcher();

    let canvas: HTMLCanvasElement | null = $state(null);
    let chart: Chart | undefined;

    function toBase(amount: number, currency: string): number {
        if (currency === $baseCurrency) return amount;
        if ($baseCurrency === Currency.EUR) return amount / $exchangeRates[currency];
        if (currency === Currency.EUR) return amount * $exchangeRates[$baseCurrency];
        return amount / $exchangeRates[currency] * $exchangeRates[$baseCurrency];
    }

    let views: string[] = ['income', 'expense'];
    let viewIndex: number = $state(1);
    let showUnspent: boolean = $state(false);

    // Theme-aware gray for the synthetic "Unspent" slice and its header-pill dot.
    let unspentColor = $derived($themeStore === 'dark' ? '#52525b' : '#d4d4d4');

    const clearTimeFrameFilter = () => selectedTimeFrame.set(null);

    // When in All Accounts mode, convert each transaction's amount to baseCurrency, then
    // narrow to the clicked period (any granularity) before grouping.
    let scopedTxns = $derived.by(() => {
        const base = !$activeAccount
            ? $transactions.map(t => {
                const acct = $accounts.find(a => a.id === t.account_id);
                if (!acct || acct.currency === $baseCurrency) return t;
                return { ...t, amount: toBase(Number(t.amount), acct.currency) };
            })
            : $transactions;

        const tf = $selectedTimeFrame;
        if (tf?.start != null && tf?.end != null) {
            const start = new Date(tf.start);
            const end   = new Date(tf.end);
            return base.filter(t => {
                const d = new Date(t.date);
                return d >= start && d <= end;
            });
        }
        return base;
    });

    let transactionGroups = $derived(groupTransactionsByCategory(scopedTxns));
    let selectedCategoryIndex: number | null = $state(null);

    let pieData = $derived.by(() => {
        return views.map(view => {
            const filtered = transactionGroups.filter(group => 
                group.income && view === 'income' || 
                !group.income && view === 'expense'
            );
            return filtered.sort((a, b) => Math.abs(b.total) - Math.abs(a.total));
        });
    });

    let currentData = $derived.by(() => {
        const data = [...pieData[viewIndex]];
        if (views[viewIndex] === 'expense' && showUnspent) {
            const income = forStats(scopedTxns)
                .filter(tx => tx.income)
                .reduce((sum, tx) => sum + Math.abs(Number(tx.amount)), 0);
            const spent = data.reduce((sum, d) => sum + Math.abs(d.total), 0);
            const unspent = income - spent;
            if (unspent > 0) {
                data.push({
                    name: t('categories.unspent'),
                    total: unspent,
                    hex_color: unspentColor,
                    icon: undefined,
                    income: false,
                    synthetic: true,
                });
            }
        }
        // Sort once here so the doughnut wedges and the legend share the same order,
        // keeping chart dataIndex aligned with legend index.
        return data.sort((a, b) => Math.abs(b.total) - Math.abs(a.total));
    });

    let chartAriaLabel = $derived.by(() => {
        const viewName = views[viewIndex] === 'income' ? t('common.income') : t('common.expense');
        if (!currentData || currentData.length === 0) return `${viewName} breakdown pie chart — no data available`;
        const top3 = [...currentData]
            .sort((a, b) => Math.abs(b.total) - Math.abs(a.total))
            .slice(0, 3)
            .map(d => d.name)
            .join(', ');
        return `${viewName} breakdown pie chart. Top categories: ${top3}.`;
    });

    let tooltipVisible: boolean = $state(false);
    let tooltipData = $state({
        title: '',
        value: 0,
        percentage: '' as string | number,
        color: '',
        icon: '' as string | null,
        x: 0,
        y: 0
    });

    // Re-render only when data or theme actually changes; reset selection on data change
    $effect(() => {
        currentData; $themeStore;
        untrack(() => {
            selectedCategoryIndex = null;
            dispatch('categorySelected', null);
            renderChart();
        });
    });

    // When selection changes, update colors in-place without destroying the chart
    $effect(() => {
        selectedCategoryIndex;
        untrack(() => chart?.update('none'));
    });

    const renderChart = () => {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (chart) {
            chart.destroy();
        }

        chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: currentData.length ? currentData.map(d => d.name) : ['No data'],
                datasets: [{
                    data: currentData.length ? currentData.map(d => d.total) : [1],
                    backgroundColor: currentData.length ?
                        (ctx: any) => {
                            const d = currentData[ctx.dataIndex];
                            if (!d) return '#d4d4d4';
                            const color = normalizeColor(d.hex_color);
                            return ctx.dataIndex === selectedCategoryIndex ? withAlpha(color, 0.85) : color;
                        } :
                        [$themeStore === 'dark' ? 'rgba(39, 39, 42)' : '#d4d4d4'],
                    hoverBackgroundColor: currentData.length ?
                        (ctx: any) => {
                            const d = currentData[ctx.dataIndex];
                            if (!d) return '#d4d4d4';
                            const color = normalizeColor(d.hex_color);
                            return ctx.dataIndex === selectedCategoryIndex ? withAlpha(color, 0.85) : color;
                        } :
                        [$themeStore === 'dark' ? 'rgba(39, 39, 42)' : '#d4d4d4'],
                    borderWidth: 0,
                    hoverOffset: currentData.length ? 10 : 0,
                    animation: currentData.length ? undefined : false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                layout: {
                    padding: 20
                },
                onClick: (event, elements) => {
                    if (elements.length > 0 && currentData.length) {
                        const index = elements[0].index;
                        if (currentData[index]?.synthetic) return; // "Unspent" is not a real category
                        // Toggle selection
                        if (selectedCategoryIndex === index) {
                            selectedCategoryIndex = null;
                            dispatch('categorySelected', null);
                        } else {
                            selectedCategoryIndex = index;
                            dispatch('categorySelected', currentData[index]);
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false,
                        external: ({ tooltip: t }) => {
                            if (!t || !t.opacity || !currentData.length) {
                                tooltipVisible = false;
                                return;
                            }

                            const dataIndex = t.dataPoints[0].dataIndex;
                            const total = currentData.reduce((acc, curr) => acc + Math.abs(curr.total), 0);
                            const percentage = ((Math.abs(currentData[dataIndex].total) / total) * 100).toFixed(1);

                            tooltipData = {
                                title: currentData[dataIndex].name,
                                value: Math.abs(currentData[dataIndex].total),
                                percentage: percentage,
                                color: normalizeColor(currentData[dataIndex].hex_color),
                                icon: currentData[dataIndex].icon ?? null,
                                x: t.caretX,
                                y: t.caretY - 120
                            };

                            tooltipVisible = true;
                        }
                    }
                }
            }
        });
    };
</script>

<div class="relative flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="card-header">
        <div class="flex items-center gap-2">
            <ChartPie class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
            <p class={widgetTitleStyle}>{t('categories.title')}</p>
        </div>

        <div class="flex items-center gap-2">
            {#if $selectedTimeFrame}
                <div class="badge-neutral flex items-center gap-2">
                    <Clock class="size-3.5" aria-hidden="true" />
                    <span>{$selectedTimeFrame.label}</span>
                    <button
                        onclick={clearTimeFrameFilter}
                        class="ml-0.5 hover:opacity-75 transition-opacity"
                        aria-label={t('common.clearFilter')}
                    >
                        <X class="size-3" aria-hidden="true" />
                    </button>
                </div>
            {/if}
            {#if viewIndex === 1}
                <button
                    type="button"
                    aria-pressed={showUnspent}
                    onclick={() => showUnspent = !showUnspent}
                    class="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-md cursor-pointer transition-colors duration-150
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                        {showUnspent
                            ? 'bg-surface-hover text-foreground'
                            : 'text-muted-foreground hover:text-foreground'}"
                >
                    <span class="size-2.5 rounded-full" style="background-color: {unspentColor};" aria-hidden="true"></span>
                    {t('categories.unspent')}
                </button>
            {/if}

            <div role="group" aria-label="Category view" class="flex items-center bg-surface-hover rounded-md p-0.5 gap-0.5">
            <button
                aria-pressed={viewIndex === 0}
                class="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-sm cursor-pointer transition-colors duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                    {viewIndex === 0
                        ? 'bg-card text-foreground shadow-card'
                        : 'text-muted-foreground hover:text-foreground'}"
                onclick={() => viewIndex = 0}
            >
                {t('common.income')}
                <Triangle class="size-2.5 text-transparent fill-green-500" />
            </button>
            <button
                aria-pressed={viewIndex === 1}
                class="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-sm cursor-pointer transition-colors duration-150
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
                    {viewIndex === 1
                        ? 'bg-card text-foreground shadow-card'
                        : 'text-muted-foreground hover:text-foreground'}"
                onclick={() => viewIndex = 1}
            >
                {t('dashboard.expenses')}
                <Triangle class="size-2.5 text-transparent fill-red-500 rotate-180" />
            </button>
            </div>
        </div>
    </div>

    <div class="relative flex flex-row items-center overflow-visible p-3 md:p-6 w-full flex-1 min-h-0 transition duration-200 {pieSide === 'left' ? 'justify-start' : 'justify-end'}">
        <div class="flex flex-row items-stretch gap-4 md:gap-8 w-full h-full transition-all duration-500 ease-in-out">
            {#if pieSide === 'left'}
                <div class="aspect-square h-full max-h-full self-center cursor-pointer flex-shrink-0">
                    <canvas bind:this={canvas} aria-label={chartAriaLabel}></canvas>
                </div>
            {/if}

            <div class="hidden md:flex flex-col justify-start h-full gap-4 flex-1 min-w-0 min-h-0">
                <div class="flex flex-col gap-2 justify-start overflow-y-auto scroll-hidden flex-1 min-h-0 {pieSide == 'right' ? 'items-start' : 'items-end'} min-w-48">
                    {#if currentData.length > 0}
                        {#each currentData as cd, i}
                            <button
                                type="button"
                                disabled={cd.synthetic}
                                class="group flex flex-row gap-2 items-center dark:text-zinc-50 text-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 px-2 py-1 rounded-md text-left {cd.synthetic ? 'cursor-default' : 'cursor-pointer'} {selectedCategoryIndex === i ? 'bg-zinc-100 dark:bg-zinc-800' : ''}"
                                aria-pressed={selectedCategoryIndex === i}
                                aria-label="{cd.name} — {Math.round((Math.abs(cd.total) / currentData.reduce((acc, curr) => acc + Math.abs(curr.total), 0)) * 100)}%"
                                onclick={() => {
                                    if (cd.synthetic) return; // "Unspent" is not a real category
                                    if (selectedCategoryIndex === i) {
                                        selectedCategoryIndex = null;
                                        dispatch('categorySelected', null);
                                    } else {
                                        selectedCategoryIndex = i;
                                        dispatch('categorySelected', currentData[i]);
                                    }
                                }}
                            >
                                {#if pieSide === 'left'}
                                    <div class="flex flex-row gap-1 items-center">
                                        <p class="text-sm">{cd.name}</p>
                                        <p class="text-sm text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            ({Math.round((Math.abs(cd.total) / currentData.reduce((acc, curr) => acc + Math.abs(curr.total), 0)) * 100)}%)
                                        </p>
                                    </div>
                                {/if}

                                {#if cd.icon}
                                    <SolarIcon name={cd.icon} size={14} style="color: {normalizeColor(cd.hex_color)}; flex-shrink: 0;" />
                                {:else}
                                    <div class="size-3 rounded-full flex-shrink-0" style="background-color: {normalizeColor(cd.hex_color)}"></div>
                                {/if}

                                {#if pieSide === 'right'}
                                    <div class="flex flex-row gap-1 items-center">
                                        <p class="text-sm">{cd.name}</p>
                                        <p class="text-sm text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            ({Math.round((Math.abs(cd.total) / currentData.reduce((acc, curr) => acc + Math.abs(curr.total), 0)) * 100)}%)
                                        </p>
                                    </div>
                                {/if}
                            </button>
                        {/each}
                    {:else}
                        <p class="text-zinc-500 text-sm">{t('common.noResults')}</p>
                    {/if}
                </div>
            </div>

            {#if pieSide === 'right'}
                <div class="relative aspect-square h-full max-h-full self-center cursor-pointer flex-shrink-0">
                    <canvas bind:this={canvas} class="pie-chart" aria-label={chartAriaLabel}></canvas>

                    {#if tooltipVisible}
                        <ChartTooltip visible={tooltipVisible} x={tooltipData.x} y={tooltipData.y} position="top">
                            <div class="p-3">
                                <div class="flex items-center gap-2">
                                    {#if tooltipData.icon}
                                        <SolarIcon name={tooltipData.icon} size={16} style="color: {tooltipData.color}; flex-shrink: 0;" />
                                    {:else}
                                        <div class="size-3 rounded-full flex-shrink-0" style="background-color: {tooltipData.color};"></div>
                                    {/if}
                                    <p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">{tooltipData.title}</p>
                                </div>
                            </div>

                            <hr class="w-full border-zinc-200 dark:border-zinc-800"/>

                            <div class="flex flex-col gap-2 p-3">
                                <div class="flex items-center justify-between gap-4">
                                    <p class="text-sm text-zinc-500">{t('common.amount')}</p>
                                    <p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">{@html formatAmount(tooltipData.value, currencySymbolsMap[($activeAccount?.currency as Currency) ?? ($baseCurrency as Currency)])}</p>
                                </div>
                                <div class="flex items-center justify-between gap-4">
                                    <p class="text-sm text-zinc-500">{t('common.percentage')}</p>
                                    <p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">{tooltipData.percentage}%</p>
                                </div>
                            </div>
                        </ChartTooltip>
                    {/if}
                </div>
            {/if}
        </div>
    </div>
</div>