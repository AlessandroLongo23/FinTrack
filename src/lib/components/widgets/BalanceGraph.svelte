<script>
    import { accounts, activeAccount } from '$lib/stores/accounts.js';
    import { currencies, baseCurrency } from '$lib/stores/currency.js';
    import { graphState } from '$lib/stores/graphState.svelte.js';
    import { exchangeRates } from '$lib/stores/exchangeRates.js';
    import { transactions } from '$lib/stores/transactions.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    import { ArrowUp, ArrowDown, Equal } from 'lucide-svelte';
    import { monthNames } from '$lib/data.svelte.js';
    import { Chart } from 'chart.js/auto';

    import ChartTooltip from '$lib/components/ChartTooltip.svelte';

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
    let isAllAccountsView = $derived($activeAccount === null);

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

    $effect(() => {
        if ($baseCurrency) {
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

    const convertToBaseCurrency = (amount, currency) => {
        console.log(amount, currency);
        if (currency === $baseCurrency) {
            return amount;
        }
        
        if ($baseCurrency === 'EUR') {
            const rate = $exchangeRates[currency];
            return amount / rate;
        }
        
        if (currency === 'EUR') {
            const rate = $exchangeRates[$baseCurrency];
            return amount * rate;
        }
        
        const rateFromEUR = $exchangeRates[$baseCurrency];
        const rateToEUR = $exchangeRates[currency];
        return amount / rateToEUR * rateFromEUR;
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
            let amount = Number(transaction.amount);
            let currency = $accounts.find(a => a.id === transaction.account_id).currency;

            if (isAllAccountsView && currency !== $baseCurrency) {
                amount = convertToBaseCurrency(amount, currency);
            }
            
            initialBalance += transaction.income ? amount : -amount;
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
                let amount = Number(transaction.amount);
                let currency = $accounts.find(a => a.id === transaction.account_id).currency;
                
                if (isAllAccountsView && currency !== $baseCurrency) {
                    amount = convertToBaseCurrency(amount, currency);
                }

                runningBalance += transaction.income ? amount : -amount;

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
                        borderColor: $activeAccount ? $activeAccount.hexColor : '#000000',
                        backgroundColor: (context) => {
                            const chart = context.chart;
                            const {ctx, chartArea, scales} = chart;
                            if (!chartArea) return null;
                            
                            const yScale = scales.y;
                            const zeroLineY = yScale.getPixelForValue(0);
                            
                            const zeroLinePosition = Math.min(1, Math.max(0, (chartArea.bottom - zeroLineY) / (chartArea.bottom - chartArea.top)));
                            
                            const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                            gradient.addColorStop(0, $activeAccount ? $activeAccount.hexColor + '30' : '#00000030');
                            gradient.addColorStop(zeroLinePosition, $activeAccount ? $activeAccount.hexColor + '00' : '#00000000');
                            gradient.addColorStop(1, $activeAccount ? $activeAccount.hexColor + '30' : '#00000030');
                            
                            return gradient;
                        },
                        fill: true,
                        tension: 0.4,
                        pointRadius: balanceData.length > 50 ? 0 : 2,
                        borderWidth: 2,
                        pointBackgroundColor: $activeAccount ? $activeAccount.hexColor : '#000000'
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
                                y: -120 + t.caretY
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
                            callback: (value) => `  ${value.toLocaleString()} ${currencies[$activeAccount ? $activeAccount.currency : $baseCurrency]}`,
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

    <ChartTooltip visible={tooltipVisible} x={tooltipData.x} y={tooltipData.y} position="top">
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
                    {@html formatAmount(tooltipData.balance, $activeAccount ? currencies[$activeAccount.currency] : currencies[$baseCurrency])}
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
                    {tooltipData.change > 0 ? '+' : ''}{@html formatAmount(tooltipData.change, $activeAccount ? currencies[$activeAccount.currency] : currencies[$baseCurrency])}
                </span>
            </div>
        </div>
    </ChartTooltip>
</div> 