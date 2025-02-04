<script>
    import { transactions } from '$lib/stores/transactions.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.svelte.js';
    import { graphState } from '$lib/stores/graphState.svelte.js';
    import { currencies } from '$lib/stores/currency.svelte.js';
    import { monthNames } from '$lib/data.svelte.js';
    import { Chart } from 'chart.js/auto';
    import { ArrowUp, ArrowDown, Equal } from 'lucide-svelte';
    import { formatAmount } from '$lib/utils/format.svelte.js';

    let { user } = $props();
    let canvas;
    let chart;
    let tooltipVisible = $state(false);
    let tooltipData = $state({
        title: '',
        balance: 0,
        change: 0,
        x: 0,
        y: 0
    });

    $effect(() => {
        if ($transactions) {
            renderChart();
        }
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

    let balanceData = $derived.by(() => {
        let initialBalance = 0;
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

        const pastTransactions = $transactions.filter(t => new Date(t.date) < startDate);

        pastTransactions.forEach(transaction => {
            initialBalance += transaction.income ? Number(transaction.amount) : -Number(transaction.amount);
        });

        const data = {};
        let runningBalance = initialBalance;
        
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
                balance: runningBalance,
                date: date
            };
        }

        const periodTransactions = $transactions
            .filter(t => {
                const transactionDate = new Date(t.date);
                return transactionDate >= startDate && transactionDate <= today;
            })
            .sort((a, b) => new Date(a.date) - new Date(b.date));

        for (let transaction of periodTransactions) {
            const date = new Date(transaction.date);
            const key = getDateKey(date, graphState.selectedInterval);
            
            if (data[key]) {
                runningBalance += transaction.income ? Number(transaction.amount) : -Number(transaction.amount);

                data[key].balance = runningBalance;

                const keys = Object.keys(data);
                const currentIndex = keys.indexOf(key);
                for (let i = currentIndex + 1; i < keys.length; i++)
                    data[keys[i]].balance = runningBalance;
            }
        }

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
                labels: balanceData.map(d => formatDateLabel(d.date, graphState.selectedInterval)),
                datasets: [
                    {
                        label: 'Balance',
                        data: balanceData.map(d => d.balance),
                        borderColor: $activeAccount.hexColor,
                        backgroundColor: (context) => {
                            const chart = context.chart;
                            const {ctx, chartArea, scales} = chart;
                            if (!chartArea) return null;
                            
                            const yScale = scales.y;
                            const zeroLineY = yScale.getPixelForValue(0);
                            
                            const zeroLinePosition = Math.min(1, Math.max(0, (chartArea.bottom - zeroLineY) / (chartArea.bottom - chartArea.top)));
                            
                            const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                            gradient.addColorStop(0, $activeAccount.hexColor + '30');
                            gradient.addColorStop(zeroLinePosition, $activeAccount.hexColor + '00');
                            gradient.addColorStop(1, $activeAccount.hexColor + '30');
                            
                            return gradient;
                        },
                        fill: true,
                        tension: 0.4,
                        pointRadius: balanceData.length > 50 ? 0 : 2,
                        borderWidth: 2,
                        pointBackgroundColor: $activeAccount.hexColor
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
                            const currentBalance = balanceData[dataIndex].balance;
                            const previousBalance = dataIndex > 0 ? balanceData[dataIndex - 1].balance : currentBalance;
                            const change = currentBalance - previousBalance;

                            tooltipData = {
                                title: formatDateLabel(balanceData[dataIndex].date, graphState.selectedInterval, true),
                                balance: currentBalance,
                                change: change,
                                x: t.caretX,
                                y: -132 + t.caretY
                            };

                            tooltipVisible = true;
                        }
                    }
                },
                scales: {
                    y: {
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

<div class="relative flex flex-col h-full items-end">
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
                        <Equal class="size-3 text-zinc-900 dark:text-zinc-100"/>
                        <span class="text-xs text-muted-foreground">Balance</span>
                    </div>

                    <span class="text-sm font-medium {tooltipData.balance >= 0 ? 'text-green-500' : 'text-red-500'}">
                        {@html formatAmount(tooltipData.balance, currencies[$activeAccount.currency])}
                    </span>
                </div>
                
                <div class="flex items-center justify-between gap-4">
                    <div class="flex items-center gap-2">
                        {#if tooltipData.change > 0}
                            <ArrowUp class="size-3 text-green-500"/>
                        {:else if tooltipData.change < 0}
                            <ArrowDown class="size-3 text-red-500"/>
                        {:else}
                            <Equal class="size-3 text-zinc-900 dark:text-zinc-100"/>
                        {/if}
                        <span class="text-xs text-muted-foreground">Change</span>
                    </div>

                    <span class="text-sm font-medium {tooltipData.change > 0 ? 'text-green-500' : tooltipData.change < 0 ? 'text-red-500' : 'text-zinc-500'}">
                        {tooltipData.change > 0 ? '+' : ''}{@html formatAmount(tooltipData.change, currencies[$activeAccount.currency])}
                    </span>
                </div>
            </div>

            <div class="absolute left-1/2 bottom-0 w-3 h-3 bg-zinc-100 dark:bg-zinc-900 border-b border-r border-border transform rotate-45 translate-y-1.5 -translate-x-1.5"></div>
        </div>
    {/if}
</div> 