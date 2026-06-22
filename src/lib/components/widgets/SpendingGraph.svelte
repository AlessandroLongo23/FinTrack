<script lang="ts">
    import { transactions } from '$lib/stores/transactions';
    import { forStats } from '$lib/utils.svelte';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { graphState } from '$lib/stores/graphState.svelte';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { monthNames } from '$lib/data.svelte';
    import { Triangle, Equal } from 'lucide-svelte';
    import { Chart } from 'chart.js/auto';
    import { onMount } from 'svelte';
    import { exchangeRates } from '$lib/stores/exchangeRates';
    import { createEventDispatcher } from 'svelte';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';
    import { Currency, GraphInterval, type SelectedTimeFrame } from '$lib/types';

    import ChartTooltip from '$lib/components/ChartTooltip.svelte';

    const dispatch = createEventDispatcher<{ timeFrameSelected: SelectedTimeFrame | null }>();

    let canvas: HTMLCanvasElement | undefined = $state();
    let chart: Chart | undefined;
    let tooltipVisible = $state(false);
    let tooltipData = $state({
        title: '',
        income: 0,
        expense: 0,
        x: 0,
        y: 0,
        dataIndex: 0
    });
    let isAllAccountsView = $derived(!$activeAccount);
    let selectedPointIndex: number | null = $state(null);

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

    const getDateKey = (date: Date, interval: GraphInterval): string => {
        const year: number = date.getFullYear();
        const month: number = date.getMonth();
        const day: number = date.getDate();
        const week: number = Math.floor(day / 7);

        switch (interval) {
            case GraphInterval.Daily:
                return `${year}-${month}-${day}`;
            case GraphInterval.Weekly:
                return `${year}-${month}-${week}`;
            case GraphInterval.Monthly:
            default:
                return `${year}-${month}`;
        }
    };

    const formatDateLabel = (date: Date, interval: GraphInterval, isFull: boolean = false): string => {
        switch (interval) {
            case GraphInterval.Daily:
                return isFull ? `${date.getDate()} ${monthNames[date.getMonth()].full} ${date.getFullYear()}` : `${date.getDate()} ${monthNames[date.getMonth()].abbr}`;
            case GraphInterval.Weekly: {
                const weekNum: number = Math.floor(date.getDate() / 7) + 1;
                return isFull ? `W${weekNum} ${monthNames[date.getMonth()].full} ${date.getFullYear()}` : `W${weekNum} ${monthNames[date.getMonth()].abbr}`;
            }
            case GraphInterval.Monthly:
                return isFull ? `${monthNames[date.getMonth()].full} ${date.getFullYear()}` : monthNames[date.getMonth()].abbr;
        }
    };

    const convertToBaseCurrency = (amount: number, currency: string): number => {
        if (currency === $baseCurrency) {
            return amount;
        }
        
        if ($baseCurrency === Currency.EUR) {
            const rate = $exchangeRates[currency];
            return amount / rate;
        }
        
        if (currency === Currency.EUR) {
            const rate = $exchangeRates[$baseCurrency];
            return amount * rate;
        }
        
        const rateFromEUR = $exchangeRates[$baseCurrency];
        const rateToEUR = $exchangeRates[currency];
        return amount / rateToEUR * rateFromEUR;
    };

    interface SpendingBucket { income: number; expense: number; date: Date }

    let spendingData = $derived.by(() => {
        const statsTxns = forStats($transactions);
        const data: Record<string, SpendingBucket> = {};
        const today = new Date();
        
        const periods = graphState.selectedMonths; // already in native unit: days/weeks/months
        let startDate;
        if (graphState.selectedInterval === GraphInterval.Daily) {
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (periods - 1));
        } else if (graphState.selectedInterval === GraphInterval.Weekly) {
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((periods - 1) * 7));
        } else {
            startDate = new Date(today.getFullYear(), today.getMonth() - (periods - 1), 1);
        }

        for (let i = periods - 1; i >= 0; i--) {
            let date: Date;
            if (graphState.selectedInterval === GraphInterval.Daily) {
                date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
            } else if (graphState.selectedInterval === GraphInterval.Weekly) {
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
        let transfersMap: Record<string, typeof $transactions> = {};
        if (isAllAccountsView) {
            // First pass: identify potential transfers by amount and date
            statsTxns.forEach(transaction => {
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
                    // Additional check: if any transaction has "transfer" in the title
                    const hasTransferKeyword = group.some(t =>
                        t.title && t.title.toLowerCase().includes('transfer')
                    );

                    // Keep if it matches all criteria or has transfer keyword
                    if (hasTransferKeyword ||
                        (Math.abs(new Date(group[0].date).getTime() - new Date(group[1].date).getTime()) < 1000 * 60 * 60 * 24)) {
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

        statsTxns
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

        return Object.values(data).sort((a, b) => a.date.getTime() - b.date.getTime());
    });

    const handleTimeFrameSelection = (index: number | null): void => {
        if (index === selectedPointIndex) {
            selectedPointIndex = null;
            selectedTimeFrame.set(null);
            dispatch('timeFrameSelected', null);
        } else if (index != null) {
            selectedPointIndex = index;
            const selectedDate: Date = spendingData[index].date;

            let startDate: Date;
            let endDate: Date;
            if (graphState.selectedInterval === GraphInterval.Daily) {
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 23, 59, 59);
            } else if (graphState.selectedInterval === GraphInterval.Weekly) {
                const weekStart: number = selectedDate.getDate() - selectedDate.getDay();
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), weekStart);
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), weekStart + 6, 23, 59, 59);
            } else {
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0, 23, 59, 59);
            }

            const timeFrame: SelectedTimeFrame = {
                start: startDate,
                end: endDate,
                label: formatDateLabel(selectedDate, graphState.selectedInterval, true),
                granularity: graphState.selectedInterval,
            };

            selectedTimeFrame.set(timeFrame);
            dispatch('timeFrameSelected', timeFrame);
        }

        renderChart();
    };

    const renderChart = (): void => {
        if (!canvas) return;
        const ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
        if (!ctx) return;

        if (chart) {
            chart.destroy();
        }

        const avgIncome = spendingData.length
            ? spendingData.reduce((sum, d) => sum + d.income, 0) / spendingData.length
            : 0;
        const avgExpense = spendingData.length
            ? spendingData.reduce((sum, d) => sum + d.expense, 0) / spendingData.length
            : 0;
        graphState.avgIncome = avgIncome;
        graphState.avgExpense = avgExpense;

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
                            if (!chartArea) return undefined;
                            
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
                            if (!chartArea) return undefined;
                            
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
                    },
                    {
                        label: 'Avg Income',
                        data: spendingData.map(() => avgIncome),
                        borderColor: '#22c55e4d',
                        borderDash: [4, 4],
                        borderWidth: 1,
                        backgroundColor: 'transparent',
                        fill: false,
                        tension: 0,
                        pointRadius: 0,
                        pointHoverRadius: 0
                    },
                    {
                        label: 'Avg Expenses',
                        data: spendingData.map(() => avgExpense),
                        borderColor: '#ef44444d',
                        borderDash: [4, 4],
                        borderWidth: 1,
                        backgroundColor: 'transparent',
                        fill: false,
                        tension: 0,
                        pointRadius: 0,
                        pointHoverRadius: 0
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
                                income: t.dataPoints[0].raw as number,
                                expense: t.dataPoints[1].raw as number,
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
                        },
                        ticks: {
                            color: '#71717a', // text-zinc-500
                            callback: (value) => {
                                return `  ${value.toLocaleString()} ${currencySymbolsMap[$baseCurrency as Currency]}`;
                            },
                            stepSize: 2000
                        }
                    },
                    x: {
                        grid: {
                            color: '#71717a20', // text-zinc-500/12.5%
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

<div class="relative w-full h-full">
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
                    {@html formatAmount(tooltipData.income, currencySymbolsMap[$activeAccount ? ($activeAccount.currency as Currency) : ($baseCurrency as Currency)])}
                </span>
            </div>

            <div class="flex items-center justify-between gap-4">
                <div class="flex items-center gap-2">
                    <Triangle class="size-3 text-transparent fill-red-500 rotate-180"/>
                    <span class="text-xs text-muted-foreground">Expenses</span>
                </div>

                <span class="text-sm font-medium text-red-500">
                    {@html formatAmount(tooltipData.expense, currencySymbolsMap[$activeAccount ? ($activeAccount.currency as Currency) : ($baseCurrency as Currency)])}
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
                    {@html formatAmount(tooltipData.income - tooltipData.expense, currencySymbolsMap[$activeAccount ? ($activeAccount.currency as Currency) : ($baseCurrency as Currency)])}
                </span>
            </div>
        </div>
    </ChartTooltip>
</div> 