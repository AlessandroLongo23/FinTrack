<script>
    import { transactions } from '$lib/stores/transactions.js';
    import { activeAccount, accounts } from '$lib/stores/accounts.js';
    import { graphState } from '$lib/stores/graphState.svelte.js';
    import { currencies, baseCurrency } from '$lib/stores/currency.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    import { categories } from '$lib/stores/categories.js';
    import { monthNames } from '$lib/data.svelte.js';
    import { TrendingUp, Equal } from 'lucide-svelte';
    import { Chart } from 'chart.js/auto';
    import { onMount } from 'svelte';
    import { exchangeRates } from '$lib/stores/exchangeRates.js';
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.js';
    import { createEventDispatcher } from 'svelte';

    import ChartTooltip from '$lib/components/ChartTooltip.svelte';

    let { selectedCategory } = $props();
    const dispatch = createEventDispatcher();

    let canvas;
    let chart;
    let tooltipVisible = $state(false);
    let tooltipData = $state({
        title: '',
        amount: 0,
        change: 0,
        x: 0,
        y: 0,
        dataIndex: 0
    });
    let isAllAccountsView = $derived($activeAccount === null);
    let selectedPointIndex = $state(null);
    let pointColors = $state([]);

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

    $effect(() => {
        if (selectedCategory) {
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

    let categorySpendingData = $derived.by(() => {
        if (!selectedCategory) return [];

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
                amount: 0,
                date: date
            };
        }

        $transactions
            .filter(t => {
                const transactionDate = new Date(t.date);
                return transactionDate >= startDate && 
                       transactionDate <= today && 
                       $categories
                            .filter(c => c.name === selectedCategory.name)
                            .map(c => c.id)
                            .includes(t.category_id);
            })
            .forEach(transaction => {
                const date = new Date(transaction.date);
                const key = getDateKey(date, graphState.selectedInterval);
                
                if (data[key]) {
                    let amount = Number(transaction.amount);
                    
                    if (isAllAccountsView && $accounts.find(a => a.id === transaction.account_id).currency !== $baseCurrency) {
                        amount = convertToBaseCurrency(amount, $accounts.find(a => a.id === transaction.account_id).currency);
                    }
                    
                    data[key].amount += Math.abs(amount);
                }
            });

        return Object.values(data).sort((a, b) => a.date - b.date);
    });

    function handleTimeFrameSelection(index) {
        if (selectedPointIndex === index) {
            // If already selected, clear the selection
            selectedPointIndex = null;
            dispatch('timeFrameSelected', { index: null });
        } else {
            // Set new selection
            selectedPointIndex = index;
            
            // Get the date information
            if (index !== undefined && categorySpendingData && categorySpendingData[index]) {
                const dataPoint = categorySpendingData[index];
                const date = dataPoint.date;
                const label = formatDateLabel(date, graphState.selectedInterval, true);
                
                // Create start and end dates based on the interval
                let startDate, endDate;
                if (graphState.selectedInterval === 'Daily') {
                    startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
                    endDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
                } else if (graphState.selectedInterval === 'Weekly') {
                    const weekStart = date.getDate() - date.getDay();
                    startDate = new Date(date.getFullYear(), date.getMonth(), weekStart);
                    endDate = new Date(date.getFullYear(), date.getMonth(), weekStart + 6, 23, 59, 59);
                } else {
                    startDate = new Date(date.getFullYear(), date.getMonth(), 1);
                    endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
                }
                
                dispatch('timeFrameSelected', { 
                    index,
                    date,
                    label,
                    start: startDate,
                    end: endDate
                });
            } else {
                dispatch('timeFrameSelected', { index });
            }
        }
    }

    // Helper function to convert hex to rgb
    function hexToRgb(hex) {
        // Remove # if present
        hex = hex.replace('#', '');
        
        // Parse r, g, b values
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        
        return `${r}, ${g}, ${b}`;
    }

    const renderChart = () => {
        if (!categorySpendingData || categorySpendingData.length === 0 || !canvas || !canvas.getContext) {
            return;
        }

        const ctx = canvas.getContext('2d');
        
        // Generate colors for all points
        pointColors = categorySpendingData.map((_, index) => {
            if (index === selectedPointIndex) {
                return '#' + (selectedCategory.hex_color ? selectedCategory.hex_color.slice(4) : '3b82f6');
            }
            return 'rgba' + (selectedCategory.hex_color ? '#' + selectedCategory.hex_color.slice(4, 10) : '59, 130, 246') + ', 0.3)';
        });

        if (chart) {
            chart.destroy();
        }

        const categoryColor = selectedCategory.hex_color 
            ? '#' + selectedCategory.hex_color.slice(4) 
            : '#3b82f6';

        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: categorySpendingData.map(data => formatDateLabel(data.date, graphState.selectedInterval)),
                datasets: [
                    {
                        label: selectedCategory ? selectedCategory.name : 'Amount',
                        data: categorySpendingData.map(data => data.amount),
                        backgroundColor: 'rgba(' + hexToRgb(categoryColor) + ', 0.1)',
                        borderColor: categoryColor,
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: ctx => {
                            const index = ctx.dataIndex;
                            return index === selectedPointIndex ? categoryColor : 'rgba(' + hexToRgb(categoryColor) + ', 0.5)';
                        },
                        pointBorderColor: ctx => {
                            const index = ctx.dataIndex;
                            return index === selectedPointIndex ? '#ffffff' : 'rgba(' + hexToRgb(categoryColor) + ', 0.5)';
                        },
                        pointBorderWidth: ctx => {
                            const index = ctx.dataIndex;
                            return index === selectedPointIndex ? 2 : 1;
                        },
                        pointRadius: ctx => {
                            const index = ctx.dataIndex;
                            return index === selectedPointIndex ? 6 : 3;
                        },
                    },
                    {
                        label: 'Average',
                        data: Array(categorySpendingData.length).fill(categorySpendingData.reduce((acc, item) => acc + item.amount, 0) / categorySpendingData.length),
                        borderColor: '#71717a',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false,
                        pointRadius: 0,
                        pointHoverRadius: 0,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'nearest',
                    intersect: false,
                    axis: 'x'
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false,
                        external: function(context) {
                            // Get tooltip element
                            const dataIndex = context.tooltip.dataPoints[0].dataIndex;
                            const dataLabel = formatDateLabel(categorySpendingData[dataIndex].date, graphState.selectedInterval, true);
                            
                            // Get data values
                            const currentAmount = categorySpendingData[dataIndex].amount;
                            const previousAmount = dataIndex > 0 ? categorySpendingData[dataIndex - 1].amount : 0;
                            const change = currentAmount - previousAmount;
                            
                            // Update tooltip data
                            tooltipData = {
                                title: dataLabel,
                                amount: currentAmount,
                                change: change,
                                x: context.tooltip.caretX,
                                y: context.tooltip.caretY - 120,
                                dataIndex: dataIndex
                            };
                            
                            tooltipVisible = true;
                        }
                    },
                },
                scales: {
                    x: {
                        grid: {
                            display: false,
                        },
                        ticks: {
                            color: '#71717a',
                            maxRotation: 0,
                            callback: function(value, index, values) {
                                // Logic to display fewer ticks on smaller screens
                                const labels = this.chart.data.labels;
                                if (!labels) return '';
                                
                                // For mobile: show fewer labels
                                if (window.innerWidth < 768) {
                                    return index === 0 || index === labels.length - 1 ? labels[index] : '';
                                }
                                
                                // For desktop: show more labels
                                const step = Math.ceil(labels.length / 6);
                                return index % step === 0 || index === labels.length - 1 ? labels[index] : '';
                            }
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#e5e7eb',
                            drawBorder: false,
                        },
                        ticks: {
                            color: '#71717a',
                            callback: function(value) {
                                // Use simple number formatting for axis labels
                                return value.toLocaleString() + ' ' + currencies[$baseCurrency];
                            }
                        }
                    }
                },
                onClick: function(event, elements) {
                    if (elements.length > 0) {
                        const index = elements[0].index;
                        handleTimeFrameSelection(index);
                    }
                }
            }
        });
    };
</script>

<div class="relative flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row items-center justify-between p-2 border-b">
        <div class="flex flex-row items-center gap-2 ps-4">
            <TrendingUp class="size-5 text-zinc-900 dark:text-zinc-100" />
            <p class="{widgetTitleStyle}">{selectedCategory ? selectedCategory.name : 'Category'} Spending Over Time</p>
        </div>
        
        {#if selectedPointIndex !== null}
            <button 
                class="text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800"
                onclick={() => handleTimeFrameSelection(selectedPointIndex)}
            >
                Clear time filter
            </button>
        {/if}
    </div>

    <div class="relative flex flex-col h-full items-center p-4">
        {#if selectedCategory}
            <div class="absolute top-2 right-2 z-10 flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 shadow-sm">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-0.5 bg-zinc-500 dark:bg-zinc-400 dashed" style="background-image: linear-gradient(to right, #71717a 50%, transparent 50%); background-size: 6px 100%; background-repeat: repeat-x;"></div>
                    <span class="text-xs font-medium text-zinc-700 dark:text-zinc-300">Average</span>
                </div>
                <span class="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                    {#if categorySpendingData && categorySpendingData.length > 0}
                        {@html formatAmount(categorySpendingData.reduce((acc, item) => acc + item.amount, 0) / categorySpendingData.length, currencies[$baseCurrency])}
                    {:else}
                        {@html formatAmount(0, currencies[$baseCurrency])}
                    {/if}
                </span>
            </div>

            <canvas bind:this={canvas} class="w-full h-full"></canvas>
            
            <ChartTooltip visible={tooltipVisible} x={tooltipData.x} y={tooltipData.y} position="right">
                <div class="p-3">
                    <p class="text-sm font-medium text-foreground">{tooltipData.title}</p>
                </div>

                <hr class="w-full border-border"/>

                <div class="flex flex-col gap-2 p-3">
                    <div class="flex items-center justify-between gap-4">
                        <div class="flex items-center gap-2">
                            <div class="size-3 rounded-full" style="background-color: {selectedCategory.hex_color ? '#' + selectedCategory.hex_color.slice(4) : '#3b82f6'}"></div>
                            <span class="text-xs text-muted-foreground">{selectedCategory ? selectedCategory.name : 'Total'}</span>
                        </div>
        
                        <span class="text-sm font-medium text-foreground">
                            {@html formatAmount(tooltipData.amount, currencies[$baseCurrency])}
                        </span>
                    </div>

                    <div class="flex items-center justify-between gap-4">
                        <div class="flex items-center gap-2">
                            {#if tooltipData.change >= 0}
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-green-500"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
                                <span class="text-xs text-muted-foreground">Increase</span>
                            {:else if tooltipData.change < 0}
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-red-500"><path d="m5 12 7 7 7-7"/><path d="M12 5v14"/></svg>
                                <span class="text-xs text-muted-foreground">Decrease</span>
                            {:else}
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-zinc-500"><path d="M5 12h14"/></svg>
                                <span class="text-xs text-muted-foreground">No change</span>
                            {/if}
                        </div>

                        <span class="text-sm font-medium {tooltipData.change > 0 ? 'text-green-500' : tooltipData.change < 0 ? 'text-red-500' : 'text-zinc-500'}">
                            {@html formatAmount(Math.abs(tooltipData.change), currencies[$baseCurrency])}
                        </span>
                    </div>
                </div>
            </ChartTooltip>
        {:else}
            <div class="flex h-full items-center justify-center">
                <p class="text-zinc-500 text-sm">Select a category to view spending</p>
            </div>
        {/if}
    </div>
</div> 