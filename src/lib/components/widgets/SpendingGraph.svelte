<script>
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
    import { fetchTransactions } from '$lib/stores/transactions.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.svelte.js';
    import { monthNames } from '$lib/data.svelte.js';
    import { supabase } from '$lib/supabase.js';
    import { Chart } from 'chart.js/auto';
    import { onMount } from 'svelte';

    const { user } = $props();
    
    let gridColor = $state('#e4e4e7');
    let transactions = $state([]);
    let isLoaded = $state(false);
    let canvas;
    let chart;

    $effect(() => {
        if (typeof document !== 'undefined') {
            gridColor = document.documentElement.classList.contains('dark') ? '#27272a' : '#e4e4e7';
        }
    });

    $effect(async () => {
        if ($activeAccount) {
            transactions = await fetchTransactions($activeAccount.id);
            isLoaded = true;
        }
    });

    let monthlyData = $derived.by(() => {
        const data = {};
        
        const today = new Date();
        for (let i = 7; i >= 0; i--) {
            const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthKey = date.getMonth();
            const yearKey = date.getFullYear();
            const key = `${yearKey}-${monthKey}`;
            data[key] = {
                income: 0,
                expense: 0,
                date: date
            };
        }

        // Calculate totals from transactions
        transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const monthKey = date.getMonth();
            const yearKey = date.getFullYear();
            const key = `${yearKey}-${monthKey}`;
            
            if (data[key]) {
                if (transaction.income) {
                    data[key].income += Number(transaction.amount);
                } else {
                    data[key].expense -= Number(transaction.amount);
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
                labels: monthlyData.map(d => monthNames[d.date.getMonth()].abbr),
                datasets: [
                    {
                        label: 'Income',
                        data: monthlyData.map(d => d.income),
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
                        pointRadius: 3,
                        pointBackgroundColor: '#22c55e'
                    },
                    {
                        label: 'Expenses',
                        data: monthlyData.map(d => d.expense),
                        borderColor: '#ef4444', // red-500
                        backgroundColor: (context) => {
                            const chart = context.chart;
                            const {ctx, chartArea} = chart;
                            if (!chartArea) return null;
                            
                            // Create gradient from bottom to top
                            const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                            gradient.addColorStop(0, '#ef444400'); // Transparent at the bottom
                            gradient.addColorStop(1, '#ef444430'); // red-500/12.5% at the top
                            
                            return gradient;
                        },
                        fill: true,
                        tension: 0.4,
                        pointRadius: 3,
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
                        display: true,
                        position: 'top',
                        labels: {
                            color: '#71717a', // text-zinc-500
                            usePointStyle: true,
                            pointStyle: 'circle',
                            boxWidth: 6,
                            boxHeight: 6
                        },
                        onClick: null
                    },
                    tooltip: {
                        usePointStyle: true,
                        boxWidth: 6,
                        boxHeight: 6,
                        callbacks: {
                            label: (context) => {
                                const label = context.dataset.label;
                                const value = context.parsed.y;
                                return `  ${value.toLocaleString()} €`;
                            }
                        },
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
                            callback: (value) => `  ${value.toLocaleString()} €`,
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

    onMount(async() => {
        const { data: accountsData, error: accountError } = await supabase
            .from('accounts')
            .select('*')
            .eq('user_id', user.id);

        if (accountError) throw accountError;

        let account = accountsData[0];

        const { data: transactionsData, error: transactionError } = await supabase
            .from('transactions')
            .select('*')
            .eq('account_id', account.id);

        if (transactionError) throw transactionError;

        transactions = transactionsData;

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
</script>

<div class="flex flex-col h-full p-2 transition-all duration-500 ease-in-out gap-2">
    <p class="{widgetTitleStyle}">Spending graph</p>

    <div class="flex flex-col h-full items-end rounded-lg p-4 animate-appear {widgetStyle}">
        <canvas bind:this={canvas}></canvas>
    </div>
</div> 