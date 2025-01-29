<script>
    import { groupTransactionsByCategory } from '$lib/utils.svelte.js';
    import { widgetStyle } from '$lib/stores/appearance.svelte.js';
    import { themeStore } from '$lib/stores/theme.svelte.js';
    import { editing } from '$lib/stores.svelte.js';
    import { supabase } from '$lib/supabase.js';
    import { Chart } from 'chart.js/auto';
    import { onMount } from 'svelte';

    const { width, height, pieSide, user } = $props();

    let canvas = $state(null);
    let chart;

    let data = $state([]);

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
            
        data = groupTransactionsByCategory(transactionsData);

            renderChart();
    });

    let views = ['income', 'expense'];
    let viewIndex = $state(1);

    let pieData = $derived(views.map(view => data.filter(transaction => transaction.income && view === 'income' || !transaction.income && view === 'expense')));

    let currentData = $derived(pieData[viewIndex]);

    const renderChart = () => {
        const ctx = canvas.getContext('2d');
        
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
                        currentData.map(d => '#' + d.color.slice(4)) :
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
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: currentData.length > 0,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        callbacks: {
                            label: (context) => {
                                const label = context.label;
                                const value = context.parsed;
                                return `${label}: ${value.toLocaleString()} €`;
                            }
                        }
                    }
                }
            }
        });
    };

    $effect(() => {
        if ($themeStore) {
            renderChart();
        }
    });

    const switchView = (event) => {
        if (event.deltaY != 0 && !event.target.closest('.scroll-container')) {
            viewIndex = 1 - viewIndex;
        }
    }
</script>

<div class="flex flex-col {width} {height} p-2 transition-all duration-500 ease-in-out">
    <p class="text-zinc-50 text-lg transition-all duration-500 {$editing ? 'mb-2' : '-mb-6 opacity-0'}">Pie graph</p>

    <div onmousewheel={e => switchView(e)} class="relative flex flex-row items-center overflow-hidden p-12 rounded-lg w-full h-full transition duration-200 {pieSide === 'left' ? 'justify-start' : 'justify-end'} animate-appear {widgetStyle}">
        <div class="flex flex-row justify-center items-center w-full h-full gap-8 transition-all duration-500 ease-in-out">
            {#if pieSide === 'left'}
                <div class="w-48 h-48">
                    <canvas bind:this={canvas}></canvas>
                </div>
            {/if}
            
            <div class="flex flex-col justify-start h-full gap-4">
                <h2 class="dark:text-zinc-50 text-zinc-950 font-medium">{viewIndex === 0 ? 'Income' : 'Expenses'}</h2>

                <div class="flex flex-col gap-2 justify-start overflow-y-scroll scroll-hidden scroll-container {pieSide == 'right' ? 'items-start' : 'items-end'} min-w-48">
                    {#if currentData.length > 0}
                        {#each currentData.sort((a, b) => Math.abs(b.total) - Math.abs(a.total)) as data, i}
                            <div class="group flex flex-row gap-2 items-center dark:text-zinc-50 text-zinc-950">
                                {#if pieSide === 'left'}
                                    <div class="flex flex-row gap-1 items-center">
                                        <p class="text-sm">{data.name}</p>
                                        <p class="text-sm text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            ({Math.round((Math.abs(data.total) / currentData.reduce((acc, curr) => acc + Math.abs(curr.total), 0)) * 100)}%)
                                        </p>
                                    </div>
                                {/if}

                                <div class="size-3 rounded-full" style="background-color: {'#' + data.color.slice(4)}"></div>

                                {#if pieSide === 'right'}
                                    <div class="flex flex-row gap-1 items-center">
                                        <p class="text-sm">{data.name}</p>
                                        <p class="text-sm text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            ({Math.round((Math.abs(data.total) / currentData.reduce((acc, curr) => acc + Math.abs(curr.total), 0)) * 100)}%)
                                        </p>
                                    </div>
                                {/if}
                            </div>
                        {/each}
                    {:else}
                        <p class="text-zinc-500 text-sm">No data</p>
                    {/if}
                </div>
            </div>

            {#if pieSide === 'right'}
                <div class="w-48 h-48">
                    <canvas bind:this={canvas}></canvas>
                </div>
            {/if}
        </div>

        <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-row gap-3 items-center">
            <button onclick={() => viewIndex = 1} aria-label='expense' class="size-2 {viewIndex == 1 ? 'dark:bg-zinc-50 bg-zinc-950' : 'dark:bg-zinc-50/25 bg-zinc-950/25'} rounded-full transition-all duration-200 ease-in-out"></button>
            <button onclick={() => viewIndex = 0} aria-label='income' class="size-2 {viewIndex == 0 ? 'dark:bg-zinc-50 bg-zinc-950' : 'dark:bg-zinc-50/25 bg-zinc-950/25'} rounded-full transition-all duration-200 ease-in-out"></button>
        </div>
    </div>
</div>