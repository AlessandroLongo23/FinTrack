<script>
    import { transactions } from '$lib/stores/transactions.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.svelte.js';
    import { graphState } from '$lib/stores/graphState.svelte.js';
    import { currencies } from '$lib/stores/currency.svelte.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    import { monthNames } from '$lib/data.svelte.js';
    import { Triangle, Equal } from 'lucide-svelte';
    import { Chart } from 'chart.js/auto';
    import { onMount } from 'svelte';

    let { user } = $props();
    let canvas;
    let chart;
    let tooltip;
    let tooltipVisible = $state(false);
    let tooltipData = $state({
        title: '',
        income: 0,
        expense: 0,
        x: 0,
        y: 0
    });

    onMount(() => {
        renderChart();
    });

    $effect(() => {
        if (graphState.selectedInterval || graphState.selectedMonths) {
            renderChart();
        }
    });

    const getDateKey = (date, interval) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();
        const week = Math.floor(day / 7);

        switch (interval) {
            case 'Daily':
                return `${year}-${month}-${day}`;
            case 'Weekly':
                return `${year}-${month}-${week}`;
            case 'Monthly':
            default:
                return `${year}-${month}`;
        }
    };

    const formatDateLabel = (date, interval, isFull = false) => {
        switch (interval) {
            case 'Daily':
                return isFull ? `${date.getDate()} ${monthNames[date.getMonth()].full} ${date.getFullYear()}` : `${date.getDate()} ${monthNames[date.getMonth()].abbr}`;
            case 'Weekly':
                const weekNum = Math.floor(date.getDate() / 7) + 1;
                return isFull ? `W${weekNum} ${monthNames[date.getMonth()].full} ${date.getFullYear()}` : `W${weekNum} ${monthNames[date.getMonth()].abbr}`;
            case 'Monthly':
                return isFull ? `${monthNames[date.getMonth()].full} ${date.getFullYear()}` : monthNames[date.getMonth()].abbr;
        }
    };

    let spendingData = $derived.by(() => {
        const data = {};
        const today = new Date();
        
        let startDate;
        let periods;
        if (graphState.selectedInterval === 'Daily') {
            periods = 30 * graphState.selectedMonths;
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (periods - 1));
        } else if (graphState.selectedInterval === 'Weekly') {
            periods = 4 * graphState.selectedMonths;
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((periods - 1) * 7));
        } else {
            periods = graphState.selectedMonths;
            startDate = new Date(today.getFullYear(), today.getMonth() - (periods - 1), 1);
        }

        for (let i = periods - 1; i >= 0; i--) {
            let date;
            if (graphState.selectedInterval === 'Daily') {
                date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
            } else if (graphState.selectedInterval === 'Weekly') {
                date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (i * 7));
            } else {
                date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            }
            
            const key = getDateKey(date, graphState.selectedInterval);
            data[key] = {
                income: 0,
                expense: 0,
                date: date
            };
        }

        $transactions
            .filter(t => {
                const transactionDate = new Date(t.date);
                return transactionDate >= startDate && transactionDate <= today;
            })
            .forEach(transaction => {
                const date = new Date(transaction.date);
                const key = getDateKey(date, graphState.selectedInterval);
                
                if (data[key]) {
                    if (transaction.income) {
                        data[key].income += Number(transaction.amount);
                    } else {
                        data[key].expense += Number(transaction.amount);
                    }
                }
            });

        return Object.values(data).sort((a, b) => a.date - b.date);
    });

    const renderChart = () => {
        const ctx = canvas.getContext('2d');
        
        if (chart) {
            chart.destroy();
        }

        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: spendingData.map(d => formatDateLabel(d.date, graphState.selectedInterval)),
                datasets: [
                    {
                        label: 'Income',
                        data: spendingData.map(d => d.income),
                        borderColor: '#22c55e', // green-500
                        backgroundColor: (context) => {
                            const chart = context.chart;
                            const {ctx, chartArea} = chart;
                            if (!chartArea) return null;
                            
                            const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                            gradient.addColorStop(0, '#22c55e00'); // Transparent at the bottom
                            gradient.addColorStop(1, '#22c55e30'); // green-500/12.5% at the top
                            
                            return gradient;
                        },
                        fill: true,
                        tension: 0.4,
                        pointRadius: spendingData.length > 50 ? 0 : 3,
                        pointBackgroundColor: '#22c55e'
                    },
                    {
                        label: 'Expenses',
                        data: spendingData.map(d => d.expense),
                        borderColor: '#ef4444', // red-500
                        backgroundColor: (context) => {
                            const chart = context.chart;
                            const {ctx, chartArea} = chart;
                            if (!chartArea) return null;
                            
                            const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                            gradient.addColorStop(0, '#ef444400'); // Transparent at the bottom
                            gradient.addColorStop(1, '#ef444430'); // red-500/12.5% at the top
                            
                            return gradient;
                        },
                        fill: true,
                        tension: 0.4,
                        pointRadius: spendingData.length > 50 ? 0 : 3,
                        pointBackgroundColor: '#ef4444'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false,
                        position: 'nearest',
                        external: ({ tooltip: t }) => {
                            if (!t.opacity) {
                                tooltipVisible = false;
                                return;
                            }

                            const dataIndex = t.dataPoints[0].dataIndex;
                            tooltipData = {
                                title: formatDateLabel(spendingData[dataIndex].date, graphState.selectedInterval, true),
                                income: t.dataPoints[0].raw,
                                expense: t.dataPoints[1].raw,
                                x: t.caretX,
                                y: -176 + t.caretY
                            };

                            tooltipVisible = true;
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#71717a20', // text-zinc-500/12.5%
                            drawBorder: false
                        },
                        ticks: {
                            color: '#71717a', // text-zinc-500
                            callback: (value) => `  ${value.toLocaleString()} ${currencies[$activeAccount.currency]}`,
                            stepSize: 2000
                        }
                    },
                    x: {
                        grid: {
                            color: '#71717a20', // text-zinc-500/12.5%
                            drawBorder: false
                        },
                        ticks: {
                            color: '#71717a' // text-zinc-500
                        }
                    }
                }
            }
        });
    };
</script>

<div class="relative flex flex-col h-full items-center">
    <canvas bind:this={canvas}></canvas>
    
    {#if tooltipVisible}
        <div 
            class="absolute flex flex-col z-50 bg-zinc-100 dark:bg-zinc-900 min-w-52 backdrop-blur-sm border border-border rounded-lg shadow-lg transform -translate-x-1/2 transition-all duration-200 pointer-events-none"
            style="left: {tooltipData.x}px; top: {tooltipData.y}px;"
        >
            <div class="p-3">
                <p class="text-sm font-medium text-foreground">{tooltipData.title}</p>
            </div>

            <hr class="w-full border-border"/>

            <div class="flex flex-col gap-2 p-3">
                <div class="flex items-center justify-between gap-4">
                    <div class="flex items-center gap-2">
                        <Triangle class="size-3 text-transparent fill-green-500"/>
                        <span class="text-xs text-muted-foreground">Income</span>
                    </div>

                    <span class="text-sm font-medium text-green-500">
                        {@html formatAmount(tooltipData.income, currencies[$activeAccount.currency])}
                    </span>
                </div>

                <div class="flex items-center justify-between gap-4">
                    <div class="flex items-center gap-2">
                        <Triangle class="size-3 text-transparent fill-red-500 rotate-180"/>
                        <span class="text-xs text-muted-foreground">Expenses</span>
                    </div>

                    <span class="text-sm font-medium text-red-500">
                        {@html formatAmount(tooltipData.expense, currencies[$activeAccount.currency])}
                    </span>
                </div>
            </div>

            <hr class="w-full border-border"/>

            <div class="flex flex-col gap-2 p-3">
                <div class="flex items-center justify-between gap-4">
                    <div class="flex items-center gap-2">
                        <Equal class="size-3 text-zinc-900 dark:text-zinc-100"/>
                        <span class="text-xs text-muted-foreground">Net</span>
                    </div>

                    <span class="text-sm font-medium {tooltipData.income - tooltipData.expense >= 0 ? 'text-green-500' : 'text-red-500'}">
                        {@html formatAmount(tooltipData.income - tooltipData.expense, currencies[$activeAccount.currency])}
                    </span>
                </div>
            </div>

            <div class="absolute left-1/2 bottom-0 w-3 h-3 bg-zinc-100 dark:bg-zinc-900 border-b border-r border-border transform rotate-45 translate-y-1.5 -translate-x-1.5"></div>
        </div>
    {/if}
</div> 