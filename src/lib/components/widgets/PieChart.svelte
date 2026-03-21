<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { groupTransactionsByCategory } from '$lib/utils.svelte';
    import { transactions } from '$lib/stores/transactions';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { exchangeRates } from '$lib/stores/exchangeRates';
    import { Currency } from '$lib/types';
    import { themeStore } from '$lib/stores/theme';
    import { ChartPie, Triangle } from 'lucide-svelte';
    import { Chart } from 'chart.js/auto';
    import { createEventDispatcher } from 'svelte';

    import ChartTooltip from '$lib/components/ChartTooltip.svelte';
    import { formatAmount } from '$lib/utils/format.svelte';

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

    // When in All Accounts mode, convert each transaction's amount to baseCurrency before grouping
    let transactionGroups = $derived.by(() => {
        const txs = !$activeAccount
            ? $transactions.map(t => {
                const acct = $accounts.find(a => a.id === t.account_id);
                if (!acct || acct.currency === $baseCurrency) return t;
                return { ...t, amount: toBase(Number(t.amount), acct.currency) };
            })
            : $transactions;
        return groupTransactionsByCategory(txs);
    });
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

    let currentData = $derived(pieData[viewIndex]);

    let chartAriaLabel = $derived.by(() => {
        const viewName = views[viewIndex] === 'income' ? 'Income' : 'Expense';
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
        x: 0,
        y: 0
    });

    $effect(() => {
        if (transactionGroups) {
            renderChart();
        }
    });

    $effect(() => {
        selectedCategoryIndex = null;
        dispatch('categorySelected', null);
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
                        currentData.map((d, idx) => idx === selectedCategoryIndex ? 
                            // Highlight selected category with slightly brighter color
                            '#' + d.hex_color.slice(4) + 'DD' : 
                            '#' + d.hex_color.slice(4)) :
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
                                color: '#' + currentData[dataIndex].hex_color.slice(4),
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
    <div class="flex flex-row items-center justify-between p-2 border-b">
        <div class="flex flex-row items-center gap-2 ps-4">
            <ChartPie class="size-5 text-zinc-900 dark:text-zinc-100" />
            <p class="{widgetTitleStyle}">Categories</p>
        </div>

        <div class="flex flex-row items-center gap-2 bg-zinc-100 dark:bg-zinc-900 rounded-md p-1">
            <button
                class="flex flex-row items-center gap-2 cursor-pointer transition-all duration-200 ease-in-out {viewIndex == 0 ? 'dark:bg-zinc-925 bg-zinc-50' : ''} rounded-md px-2 py-1 md:px-4 md:py-2"
                onclick={() => viewIndex = 0}
            >
                <p class="text-xs md:text-sm dark:text-zinc-50 text-zinc-950 font-medium">Income</p>
                <Triangle class="size-3 text-transparent fill-green-500" />
            </button>

            <button
                class="flex flex-row items-center gap-2 cursor-pointer transition-all duration-200 ease-in-out {viewIndex == 1 ? 'dark:bg-zinc-925 bg-zinc-50' : ''} rounded-md px-2 py-1 md:px-4 md:py-2"
                onclick={() => viewIndex = 1}
            >
                <p class="text-xs md:text-sm dark:text-zinc-50 text-zinc-950 font-medium">Expenses</p>
                <Triangle class="size-3 text-transparent fill-red-500 rotate-180" />
            </button>
        </div>
    </div>

    <div class="relative flex flex-row items-center overflow-visible p-3 md:p-6 w-full flex-1 min-h-0 transition duration-200 {pieSide === 'left' ? 'justify-start' : 'justify-end'}">
        <div class="flex flex-row justify-evenly items-center w-full h-full transition-all duration-500 ease-in-out">
            {#if pieSide === 'left'}
                <div class="w-48 h-48 cursor-pointer">
                    <canvas bind:this={canvas} aria-label={chartAriaLabel}></canvas>
                </div>
            {/if}
            
            <div class="hidden md:flex flex-col justify-start h-full gap-4">
                <div class="flex flex-col gap-2 justify-start overflow-y-auto scroll-hidden max-h-48 {pieSide == 'right' ? 'items-start' : 'items-end'} min-w-48">
                    {#if currentData.length > 0}
                        {#each currentData.sort((a, b) => Math.abs(b.total) - Math.abs(a.total)) as cd, i}
                            <button
                                type="button"
                                class="group flex flex-row gap-2 items-center dark:text-zinc-50 text-zinc-950 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 px-2 py-1 rounded-md text-left {selectedCategoryIndex === i ? 'bg-zinc-100 dark:bg-zinc-800' : ''}"
                                aria-pressed={selectedCategoryIndex === i}
                                aria-label="{cd.name} — {Math.round((Math.abs(cd.total) / currentData.reduce((acc, curr) => acc + Math.abs(curr.total), 0)) * 100)}%"
                                onclick={() => {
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

                                <div class="size-3 rounded-full" style="background-color: {'#' + cd.hex_color.slice(4)}"></div>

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
                        <p class="text-zinc-500 text-sm">No data</p>
                    {/if}
                </div>
            </div>

            {#if pieSide === 'right'}
                <div class="relative w-48 h-48 cursor-pointer">
                    <canvas bind:this={canvas} class="pie-chart" aria-label={chartAriaLabel}></canvas>

                    {#if tooltipVisible}
                        <ChartTooltip visible={tooltipVisible} x={tooltipData.x} y={tooltipData.y} position="top">
                            <div class="p-3">
                                <div class="flex items-center gap-2">
                                    <div class="size-3 rounded-full" style="background-color: {tooltipData.color}"></div>
                                    <p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">{tooltipData.title}</p>
                                </div>
                            </div>

                            <hr class="w-full border-zinc-200 dark:border-zinc-800"/>

                            <div class="flex flex-col gap-2 p-3">
                                <div class="flex items-center justify-between gap-4">
                                    <p class="text-sm text-zinc-500">Amount</p>
                                    <p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">{@html formatAmount(tooltipData.value, currencySymbolsMap[($activeAccount?.currency as Currency) ?? ($baseCurrency as Currency)])}</p>
                                </div>
                                <div class="flex items-center justify-between gap-4">
                                    <p class="text-sm text-zinc-500">Percentage</p>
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