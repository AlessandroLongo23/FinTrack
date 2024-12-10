<script>
    import { accounts, accountIndex } from '$lib/stores.svelte.js';
    import { monthNames } from '$lib/data.svelte.js';
    import { categories } from '$lib/stores/categories.svelte.js';
    import { editing } from '$lib/stores.svelte.js';
    import { onMount } from 'svelte';
    import { Chart } from 'chart.js/auto';

    const props = $props();
    
    let canvas;
    let chart;
    let isLoaded = $state(false);
    let selectedInterval = $state('Monthly');

    let gridColor = $state('#e4e4e7');

    $effect(() => {
        if (typeof document !== 'undefined') {
            gridColor = document.documentElement.classList.contains('dark') ? '#27272a' : '#e4e4e7';
        }
    });

    // Helper function to get date key based on interval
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

    // Helper function to format date label based on interval
    const formatDateLabel = (date, interval) => {
        switch (interval) {
            case 'Daily':
                return `${date.getDate()} ${monthNames[date.getMonth()].abbr}`;
            case 'Weekly':
                const weekNum = Math.floor(date.getDate() / 7) + 1;
                return `W${weekNum} ${monthNames[date.getMonth()].abbr}`;
            case 'Monthly':
            default:
                return monthNames[date.getMonth()].abbr;
        }
    };

    // Process transactions to get balance data
    let balanceData = $derived.by(() => {
        // First, calculate the total balance up to the start of our time window
        let initialBalance = 0;
        const today = new Date();
        
        const numMonths = 8;
        let startDate;
        let periods;
        if (selectedInterval === 'Daily') {
            periods = 30 * numMonths;
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (periods - 1));
        } else if (selectedInterval === 'Weekly') {
            periods = 4 * numMonths;
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((periods - 1) * 7));
        } else {
            periods = numMonths;
            startDate = new Date(today.getFullYear(), today.getMonth() - (periods - 1), 1);
        }

        // Calculate initial balance from all transactions before the start date
        if ($accounts[$accountIndex]?.transactions) {
            const pastTransactions = $accounts[$accountIndex].transactions.filter(t => new Date(t.date) < startDate);

            pastTransactions.forEach(transaction => {
                const category = categories.find(c => c.name === transaction.category);
                if (category?.type === 'income') {
                    initialBalance += Number(transaction.amount);
                } else if (category?.type === 'expense') {
                    initialBalance -= Number(transaction.amount);
                }
            });
        }

        // Initialize the data structure for our time window
        const data = {};
        let runningBalance = initialBalance;
        
        // Initialize all periods with the previous running balance
        for (let i = periods - 1; i >= 0; i--) {
            let date;
            if (selectedInterval === 'Daily') {
                date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
            } else if (selectedInterval === 'Weekly') {
                date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (i * 7));
            } else {
                date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            }
            
            const key = getDateKey(date, selectedInterval);
            data[key] = {
                balance: runningBalance,
                date: date
            };

        }

        // Process transactions within our time window
        if ($accounts[$accountIndex]?.transactions) {
            const periodTransactions = $accounts[$accountIndex].transactions
                .filter(t => {
                    const transactionDate = new Date(t.date);
                    return transactionDate >= startDate && transactionDate <= today;
                })
                .sort((a, b) => new Date(a.date) - new Date(b.date));

            // Update balances for each transaction
            for (let transaction of periodTransactions) {
                const date = new Date(transaction.date);
                const key = getDateKey(date, selectedInterval);
                
                if (data[key]) {
                    const category = categories.find(c => c.name === transaction.category);
                    runningBalance += category?.type === 'income' ? Number(transaction.amount) : -Number(transaction.amount);

                    data[key].balance = runningBalance;

                    // Update all subsequent periods with the new running balance
                    const keys = Object.keys(data);
                    const currentIndex = keys.indexOf(key);
                    for (let i = currentIndex + 1; i < keys.length; i++) {
                        console.log(keys)
                        data[keys[i]].balance = runningBalance;
                    }
                }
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
                labels: balanceData.map(d => formatDateLabel(d.date, selectedInterval)),
                datasets: [
                    {
                        label: 'Balance',
                        data: balanceData.map(d => d.balance),
                        borderColor: '#60a5fa', // blue-400
                        backgroundColor: (context) => {
                            const chart = context.chart;
                            const {ctx, chartArea, scales} = chart;
                            if (!chartArea) return null;
                            
                            // Get the y-scale to find zero point
                            const yScale = scales.y;
                            const zeroLineY = yScale.getPixelForValue(0);
                            
                            // Calculate the relative position of zero line in the chart area
                            // Clamp between 0 and 1 to ensure gradient stops are valid
                            const zeroLinePosition = Math.min(1, Math.max(0, (chartArea.bottom - zeroLineY) / (chartArea.bottom - chartArea.top)));
                            
                            // Create single gradient from bottom to top
                            const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                            gradient.addColorStop(0, '#60a5fa30'); // blue-400/12.5% at bottom
                            gradient.addColorStop(zeroLinePosition, '#60a5fa00'); // Transparent at zero line
                            gradient.addColorStop(1, '#60a5fa30'); // blue-400/12.5% at top
                            
                            return gradient;
                        },
                        fill: true,
                        tension: 0.4,
                        pointRadius: 2,
                        borderWidth: 2,
                        pointBackgroundColor: '#60a5fa'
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
                        usePointStyle: true,
                        boxWidth: 6,
                        boxHeight: 6,
                        callbacks: {
                            label: (context) => {
                                const value = context.parsed.y;
                                return `   ${value.toLocaleString()} DKK`;
                            }
                        },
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
                            callback: (value) => `  ${value.toLocaleString()} DKK`,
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

    onMount(() => {
        renderChart();
        isLoaded = true;
    });

    $effect(() => {
        if (isLoaded) {
            renderChart();
        }
    });

    $effect(() => {
        if (isLoaded && gridColor) {
            renderChart();
        }
    });

    $effect(() => {
        if (isLoaded && selectedInterval) {
            renderChart();
        }
    });
</script>

<div class="flex flex-col {props.width} {props.height} p-2 transition-all duration-500 ease-in-out">
    <!-- <div class="flex justify-between items-center mb-2">
        <p class="dark:text-zinc-50 text-zinc-950 text-lg transition-all duration-500 {$editing ? 'opacity-100' : 'opacity-0'}">Balance over time</p>
    </div> -->

    <div class="
        flex flex-col items-end rounded-lg w-full h-full p-4 animate-appear shadow-md
        bg-zinc-100 dark:bg-zinc-925 border border-zinc-200 dark:border-zinc-900 shadow-zinc-200 dark:shadow-black
    ">
        <div class="flex flex-row justify-between items-center w-full mb-2">
            <h2 class="text-zinc-950 dark:text-zinc-50 text-sm font-medium ms-4">Current balance: {balanceData[balanceData.length - 1].balance.toLocaleString()} DKK</h2>

            <div class="flex items-center gap-2 p-1">
                <label class="relative">
                    <input
                        type="radio"
                        bind:group={selectedInterval}
                        value="Daily"
                        class="peer sr-only"
                    />
                    <span class="
                        px-3 py-1.5 text-sm rounded-md cursor-pointer select-none
                        text-zinc-600 dark:text-zinc-400
                        peer-checked:bg-zinc-950 dark:peer-checked:bg-zinc-50
                        peer-checked:text-zinc-50 dark:peer-checked:text-zinc-950
                        hover:text-zinc-950 dark:hover:text-zinc-50
                        transition-colors
                    ">
                        Daily
                    </span>
                </label>

                <label class="relative">
                    <input
                        type="radio"
                        bind:group={selectedInterval}
                        value="Weekly"
                        class="peer sr-only"
                    />
                    <span class="
                        px-3 py-1.5 text-sm rounded-md cursor-pointer select-none
                        text-zinc-600 dark:text-zinc-400
                        peer-checked:bg-zinc-950 dark:peer-checked:bg-zinc-50
                        peer-checked:text-zinc-50 dark:peer-checked:text-zinc-950
                        hover:text-zinc-950 dark:hover:text-zinc-50
                        transition-colors
                    ">
                        Weekly
                    </span>
                </label>

                <label class="relative">
                    <input
                        type="radio"
                        bind:group={selectedInterval}
                        value="Monthly"
                        class="peer sr-only"
                    />
                    <span class="
                        px-3 py-1.5 text-sm rounded-md cursor-pointer select-none
                        text-zinc-600 dark:text-zinc-400
                        peer-checked:bg-zinc-950 dark:peer-checked:bg-zinc-50
                        peer-checked:text-zinc-50 dark:peer-checked:text-zinc-950
                        hover:text-zinc-950 dark:hover:text-zinc-50
                        transition-colors
                    ">
                        Monthly
                    </span>
                </label>
            </div>
        </div>

        <div class="w-full h-[calc(100%-2rem)]">
            <canvas bind:this={canvas} class="w-full h-full"></canvas>
        </div>
    </div>
</div> 