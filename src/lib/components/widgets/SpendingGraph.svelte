<script>
    import { transactions } from '$lib/stores/transactions.js';
    import { accounts, activeAccount } from '$lib/stores/accounts.js';
    import { graphState } from '$lib/stores/graphState.svelte.js';
    import { currencies, baseCurrency } from '$lib/stores/currency.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    import { monthNames } from '$lib/data.svelte.js';
    import { Triangle, Equal } from 'lucide-svelte';
    import { Chart } from 'chart.js/auto';
    import { onMount } from 'svelte';
    import { exchangeRates } from '$lib/stores/exchangeRates.js';
    import { createEventDispatcher } from 'svelte';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte.js';

    import ChartTooltip from '$lib/components/ChartTooltip.svelte';

    const dispatch = createEventDispatcher();
    
    let canvas;
    let chart;
    let tooltipVisible = $state(false);
    let tooltipData = $state({
        title: '',
        income: 0,
        expense: 0,
        x: 0,
        y: 0,
        dataIndex: 0
    });
    let isAllAccountsView = $derived($activeAccount === null);
    let selectedPointIndex = $state(null);

    onMount(() => {
        renderChart();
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

    // Function to convert amount to base currency
    const convertToBaseCurrency = (amount, currency) => {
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

        // When in all accounts view, we need to identify transfers between accounts
        let transfersMap = {};
        if (isAllAccountsView) {
            // First pass: identify potential transfers by amount and date
            $transactions.forEach(transaction => {
                // We're looking for transfers, which are transactions with the same amount
                // (but opposite sign) occurring on the same day between different accounts
                const dateKey = transaction.date;
                const amountKey = Math.abs(Number(transaction.amount)).toFixed(2);
                const mapKey = `${dateKey}-${amountKey}`;
                
                if (!transfersMap[mapKey]) {
                    transfersMap[mapKey] = [];
                }
                
                transfersMap[mapKey].push(transaction);
            });
            
            // Keep only the groups that look like transfers (same amount, opposite signs, different accounts, same date)
            Object.keys(transfersMap).forEach(key => {
                const group = transfersMap[key];
                
                // If we have exactly 2 transactions with opposite income flags and different accounts,
                // this is likely a transfer
                if (group.length === 2 && 
                    group[0].income !== group[1].income && 
                    group[0].account_id !== group[1].account_id) {
                    // Additional check: if any transaction has "transfer" in the title/description
                    const hasTransferKeyword = group.some(t => 
                        (t.title && t.title.toLowerCase().includes('transfer')) || 
                        (t.description && t.description.toLowerCase().includes('transfer'))
                    );
                    
                    // Keep if it matches all criteria or has transfer keyword
                    if (hasTransferKeyword || 
                        (Math.abs(new Date(group[0].date) - new Date(group[1].date)) < 1000 * 60 * 60 * 24)) {
                        // It's a transfer, keep the group
                    } else {
                        // Not a transfer, remove from the map
                        delete transfersMap[key];
                    }
                } else {
                    // Not a transfer, remove from the map
                    delete transfersMap[key];
                }
            });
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
                    // Check if this is a transfer in all accounts view
                    if (isAllAccountsView) {
                        const dateKey = transaction.date;
                        const amountKey = Math.abs(Number(transaction.amount)).toFixed(2);
                        const mapKey = `${dateKey}-${amountKey}`;
                        
                        // Skip this transaction if it's part of a transfer
                        if (transfersMap[mapKey] && 
                            transfersMap[mapKey].some(t => t.id === transaction.id)) {
                            return; // Skip transfers in all accounts view
                        }
                    }
                    
                    let amount = Number(transaction.amount);
                    
                    // Convert to base currency if in all accounts view
                    if (isAllAccountsView) {
                        const accountCurrency = $accounts.find(a => a.id === transaction.account_id)?.currency;
                        if (accountCurrency && accountCurrency !== $baseCurrency) {
                            amount = convertToBaseCurrency(amount, accountCurrency);
                        }
                    }
                    
                    if (transaction.income) {
                        data[key].income += amount;
                    } else {
                        data[key].expense += amount;
                    }
                }
            });

        return Object.values(data).sort((a, b) => a.date - b.date);
    });

    const handleTimeFrameSelection = (index) => {
        if (index === selectedPointIndex) {
            // Deselect if already selected
            selectedPointIndex = null;
            selectedTimeFrame.set(null);
            dispatch('timeFrameSelected', null);
        } else {
            selectedPointIndex = index;
            const selectedDate = spendingData[index].date;
            
            // Create start and end dates based on the interval
            let startDate, endDate;
            if (graphState.selectedInterval === 'Daily') {
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 23, 59, 59);
            } else if (graphState.selectedInterval === 'Weekly') {
                const weekStart = selectedDate.getDate() - selectedDate.getDay();
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), weekStart);
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), weekStart + 6, 23, 59, 59);
            } else {
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0, 23, 59, 59);
            }
            
            const timeFrame = {
                start: startDate,
                end: endDate,
                label: formatDateLabel(selectedDate, graphState.selectedInterval, true)
            };
            
            selectedTimeFrame.set(timeFrame);
            dispatch('timeFrameSelected', timeFrame);
        }
        
        renderChart(); // Update the chart to highlight the selected point
    };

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
                        pointRadius: (context) => {
                            // Make selected point larger
                            return selectedPointIndex === context.dataIndex ? 6 : (spendingData.length > 50 ? 0 : 3);
                        },
                        pointBackgroundColor: (context) => {
                            // Make selected point brighter
                            return selectedPointIndex === context.dataIndex ? '#22c55eFF' : '#22c55e';
                        },
                        pointBorderColor: (context) => {
                            // Add border to selected point
                            return selectedPointIndex === context.dataIndex ? '#ffffff' : 'transparent';
                        },
                        pointBorderWidth: (context) => {
                            return selectedPointIndex === context.dataIndex ? 2 : 0;
                        }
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
                        pointRadius: (context) => {
                            // Make selected point larger
                            return selectedPointIndex === context.dataIndex ? 6 : (spendingData.length > 50 ? 0 : 3);
                        },
                        pointBackgroundColor: (context) => {
                            // Make selected point brighter
                            return selectedPointIndex === context.dataIndex ? '#ef4444FF' : '#ef4444';
                        },
                        pointBorderColor: (context) => {
                            // Add border to selected point
                            return selectedPointIndex === context.dataIndex ? '#ffffff' : 'transparent';
                        },
                        pointBorderWidth: (context) => {
                            return selectedPointIndex === context.dataIndex ? 2 : 0;
                        }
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
                onClick: (event, elements) => {
                    if (elements.length > 0) {
                        const index = elements[0].index;
                        handleTimeFrameSelection(index);
                    }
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
                                y: -164 + t.caretY,
                                dataIndex: dataIndex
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
                            callback: (value) => {
                                return `  ${value.toLocaleString()} ${currencies[$baseCurrency]}`;
                            },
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
    {#if selectedPointIndex !== null}
        <div class="absolute top-2 right-2 z-10">
            <button 
                class="text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800"
                onclick={() => handleTimeFrameSelection(selectedPointIndex)}
            >
                Clear time filter
            </button>
        </div>
    {/if}
    
    <canvas bind:this={canvas}></canvas>
    
    <ChartTooltip visible={tooltipVisible} x={tooltipData.x} y={tooltipData.y} position="right">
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
                    {@html formatAmount(tooltipData.income, currencies[$baseCurrency])}
                </span>
            </div>

            <div class="flex items-center justify-between gap-4">
                <div class="flex items-center gap-2">
                    <Triangle class="size-3 text-transparent fill-red-500 rotate-180"/>
                    <span class="text-xs text-muted-foreground">Expenses</span>
                </div>

                <span class="text-sm font-medium text-red-500">
                    {@html formatAmount(tooltipData.expense, currencies[$baseCurrency])}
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
                    {@html formatAmount(tooltipData.income - tooltipData.expense, currencies[$baseCurrency])}
                </span>
            </div>
        </div>
    </ChartTooltip>
</div> 