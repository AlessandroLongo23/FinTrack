<script lang="ts">
    import { baseCurrency, currencySymbolsMap } from '$lib/stores/currency';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';
    import { graphState } from '$lib/stores/graphState.svelte';
    import { exchangeRates } from '$lib/stores/exchangeRates';
    import { transactions } from '$lib/stores/transactions';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { ArrowUp, ArrowDown, Equal } from 'lucide-svelte';
    import { monthNames } from '$lib/data.svelte';
    import { createEventDispatcher } from 'svelte';
    import { Chart } from 'chart.js/auto';
    import { Currency, GraphInterval, type SelectedTimeFrame } from '$lib/types';

    import ChartTooltip from '$lib/components/ChartTooltip.svelte';
    import type { Transaction } from '$lib/types';

    const dispatch = createEventDispatcher<{ timeFrameSelected: SelectedTimeFrame | null }>();

    let canvas: HTMLCanvasElement | undefined = $state();
    let chart: Chart | undefined;
    let tooltipVisible = $state(false);
    let tooltipData = $state({
        title: '',
        balance: 0,
        change: 0,
        x: 0,
        y: 0,
        dataIndex: 0
    });
    let isAllAccountsView = $derived(!$activeAccount);
    let selectedPointIndex: number | null = $state(null);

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

    const handleTimeFrameSelection = (index: number | null): void => {
        if (index === selectedPointIndex) {
            selectedPointIndex = null;
            selectedTimeFrame.set(null);
            dispatch('timeFrameSelected', null);
        } else if (index != null) {
            selectedPointIndex = index;
            const selectedDate: Date = balanceData[index].date;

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
            };

            selectedTimeFrame.set(timeFrame);
            dispatch('timeFrameSelected', timeFrame);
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

    let balanceData = $derived.by(() => {
        let initialBalance = 0;
        const today = new Date();
        
        let startDate;
        let periods;
        if (graphState.selectedInterval === GraphInterval.Daily) {
            periods = 30 * graphState.selectedMonths;
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (periods - 1));
        } else if (graphState.selectedInterval === GraphInterval.Weekly) {
            periods = 4 * graphState.selectedMonths;
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((periods - 1) * 7));
        } else {
            periods = graphState.selectedMonths;
            startDate = new Date(today.getFullYear(), today.getMonth() - (periods - 1), 1);
        }

        const pastTransactions = $transactions.filter((t) => new Date(t.date) < startDate);

        pastTransactions.forEach((transaction) => {
            let amount: number = Number(transaction.amount);
            const currency: string = $accounts.find((a) => a.id === transaction.account_id)!.currency;

            if (isAllAccountsView && currency !== $baseCurrency) {
                amount = convertToBaseCurrency(amount, currency);
            }

            initialBalance += transaction.income ? amount : -amount;
        });

        // Build periods array in chronological order (oldest → newest)
        const periodsArray: { balance: number; date: Date }[] = [];
        for (let i = periods - 1; i >= 0; i--) {
            let date: Date;
            if (graphState.selectedInterval === GraphInterval.Daily) {
                date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
            } else if (graphState.selectedInterval === GraphInterval.Weekly) {
                date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (i * 7));
            } else {
                date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            }
            periodsArray.push({ balance: initialBalance, date });
        }

        const periodTransactions: Transaction[] = $transactions
            .filter(t => {
                const transactionDate = new Date(t.date);
                return transactionDate >= startDate && transactionDate <= today;
            })
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        // Assign each transaction to the period it falls in using date boundaries,
        // not string keys. This avoids silent drops when a transaction's date doesn't
        // align with the period grid (the root cause of the interval discrepancy).
        let runningBalance: number = initialBalance;
        let txIndex = 0;

        for (let i = 0; i < periodsArray.length; i++) {
            const periodEnd = i < periodsArray.length - 1
                ? periodsArray[i + 1].date
                : new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

            while (txIndex < periodTransactions.length) {
                const txDate = new Date(periodTransactions[txIndex].date);
                if (txDate < periodEnd) {
                    const tx = periodTransactions[txIndex];
                    let amount = Number(tx.amount);
                    const currency = $accounts.find(a => a.id === tx.account_id)!.currency;
                    if (isAllAccountsView && currency !== $baseCurrency) {
                        amount = convertToBaseCurrency(amount, currency);
                    }
                    runningBalance += tx.income ? amount : -amount;
                    txIndex++;
                } else {
                    break;
                }
            }

            periodsArray[i].balance = runningBalance;
        }

        return periodsArray;
    });

    let chartAriaLabel = $derived.by(() => {
        if (!balanceData || balanceData.length === 0) return 'Balance over time chart — no data available';
        const latest = balanceData[balanceData.length - 1];
        const symbol = currencySymbolsMap[$baseCurrency as Currency] ?? '';
        return `Balance over time chart. Latest balance: ${symbol}${latest?.balance?.toFixed(2) ?? '0.00'}.`;
    });

    const renderChart = (): void => {
        if (!canvas) return;
        const ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
        if (!ctx) return;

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
                        borderColor: $activeAccount ? $activeAccount.hex_color : '#000000',
                        backgroundColor: (context) => {
                            const chart = context.chart;
                            const {ctx, chartArea, scales} = chart;
                            if (!chartArea) return undefined;
                            
                            const yScale = scales.y;
                            const zeroLineY = yScale.getPixelForValue(0);
                            
                            const zeroLinePosition = Math.min(1, Math.max(0, (chartArea.bottom - zeroLineY) / (chartArea.bottom - chartArea.top)));
                            
                            const gradient: CanvasGradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                            gradient.addColorStop(0, $activeAccount ? $activeAccount.hex_color + '30' : '#00000030');
                            gradient.addColorStop(zeroLinePosition, $activeAccount ? $activeAccount.hex_color + '00' : '#00000000');
                            gradient.addColorStop(1, $activeAccount ? $activeAccount.hex_color + '30' : '#00000030');
                            
                            return gradient;
                        },
                        fill: true,
                        tension: 0.4,
                        pointRadius: (context) => {
                            return selectedPointIndex === context.dataIndex ? 6 : (balanceData.length > 50 ? 0 : 2);
                        },
                        pointBackgroundColor: (context) => {
                            return selectedPointIndex === context.dataIndex ? 
                                ($activeAccount ? $activeAccount.hex_color + 'FF' : '#000000FF') : 
                                ($activeAccount ? $activeAccount.hex_color : '#000000');
                        },
                        pointBorderColor: (context) => {
                            return selectedPointIndex === context.dataIndex ? '#ffffff' : 'transparent';
                        },
                        pointBorderWidth: (context) => {
                            return selectedPointIndex === context.dataIndex ? 2 : 0;
                        },
                        borderWidth: 2,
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
                            const currentBalance = balanceData[dataIndex].balance;
                            const previousBalance = dataIndex > 0 ? balanceData[dataIndex - 1].balance : currentBalance;
                            const change = currentBalance - previousBalance;

                            tooltipData = {
                                title: formatDateLabel(balanceData[dataIndex].date, graphState.selectedInterval, true),
                                balance: currentBalance,
                                change: change,
                                x: t.caretX,
                                y: -120 + t.caretY,
                                dataIndex: dataIndex
                            };

                            tooltipVisible = true;
                        }
                    }
                },
                scales: {
                    y: {
                        grid: {
                            color: '#71717a20', // text-zinc-500/12.5%
                        },
                        ticks: {
                            color: '#71717a', // text-zinc-500
                            callback: (value) => `  ${value.toLocaleString()} ${currencySymbolsMap[$activeAccount ? ($activeAccount.currency as Currency) : ($baseCurrency as Currency)]}`,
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

    <canvas bind:this={canvas} aria-label={chartAriaLabel}></canvas>
    
    <ChartTooltip visible={tooltipVisible} x={tooltipData.x} y={tooltipData.y} position="right">
        <div class="p-3">
            <p class="text-sm font-medium text-foreground">{tooltipData.title}</p>
        </div>

        <hr class="w-full border-border"/>

        <div class="flex flex-col gap-2 p-3">
            <div class="flex items-center justify-between gap-4">
                <div class="flex items-center gap-2">
                    <Equal class="w-3 h-3 text-foreground"/>
                    <span class="text-xs text-muted-foreground">Balance</span>
                </div>

                <span class="text-sm font-medium text-foreground">
                    {@html formatAmount(tooltipData.balance, currencySymbolsMap[$activeAccount ? ($activeAccount.currency as Currency) : ($baseCurrency as Currency)])}
                </span>
            </div>

            <div class="flex items-center justify-between gap-4">
                <div class="flex items-center gap-2">
                    {#if tooltipData.change >= 0}
                        <ArrowUp class="w-3 h-3 text-green-500"/>
                        <span class="text-xs text-muted-foreground">Increase</span>
                    {:else}
                        <ArrowDown class="w-3 h-3 text-red-500"/>
                        <span class="text-xs text-muted-foreground">Decrease</span>
                    {/if}
                </div>

                <span class="text-sm font-medium {tooltipData.change >= 0 ? 'text-green-500' : 'text-red-500'}">
                    {@html formatAmount(Math.abs(tooltipData.change), currencySymbolsMap[$activeAccount ? ($activeAccount.currency as Currency) : ($baseCurrency as Currency)])}
                </span>
            </div>
        </div>
    </ChartTooltip>
</div> 