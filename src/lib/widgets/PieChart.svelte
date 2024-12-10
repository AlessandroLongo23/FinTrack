<script>
    import { page } from '$app/stores';
    import { onMount } from 'svelte';
    import { Chart } from 'chart.js/auto';
    import { themeStore } from '$lib/stores/theme.svelte.js';
    import { colors } from '$lib/data.svelte.js'
    import { categories } from '$lib/stores/categories.svelte.js'
    import { groupTransactionsByCategory } from '$lib/utils.svelte.js'
    import { accounts, accountIndex, editing } from '$lib/stores.svelte.js'

    const props = $props();
    
    let isOpened = $derived($page.url.pathname == props.page);
    let isLoaded = $state(false);
    let canvas = $state(null);
    let chart;
    
    let data = $derived(groupTransactionsByCategory($accounts[$accountIndex].transactions));
    
    let views = ['income', 'expense'];
    let viewIndex = $state(1);

    let pieData = $derived(views.map(view => data.filter(transaction => categories.find(c => c.name == transaction.name).type === view)));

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
                        currentData.map(d => '#' + colors[categories.find(c => c.name === d.name).color]) :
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
                                return `${label}: ${value.toLocaleString()} DKK`;
                            }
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
        if ($themeStore) {
            renderChart();
        }
    });

    const switchView = (event) => {
        if (event.deltaY != 0)
            viewIndex = 1 - viewIndex;
    }
</script>

<div class="flex flex-col {props.width} {props.height} p-2 transition-all duration-500 ease-in-out">
    <p class="text-zinc-50 text-lg transition-all duration-500 {$editing ? 'mb-2' : '-mb-6 opacity-0'}">Pie graph</p>

    <div onmousewheel={e => switchView(e)} class="
        flex flex-row items-center overflow-hidden p-12 rounded-lg w-full h-full transition duration-200 {isOpened ? 'scale-100' : 'scale-75'} {props.pieSide === 'left' ? 'justify-start' : 'justify-end'} animate-appear
        bg-zinc-100 border-zinc-200 dark:bg-zinc-925 border dark:border-zinc-900 shadow-md shadow-zinc-200 dark:shadow-black
    ">
        <div class="flex flex-row justify-center items-center w-full h-full gap-8 transition-all duration-500 ease-in-out">
            {#if props.pieSide === 'left'}
                <div class="w-48 h-48">
                    <canvas bind:this={canvas}></canvas>
                </div>
            {/if}
            
            <div class="flex flex-col justify-between h-full">
                <h2 class="dark:text-zinc-50 text-zinc-950 font-medium">{viewIndex === 0 ? 'Income' : 'Expenses'}</h2>

                <div class="flex flex-col gap-2 justify-center {props.pieSide == 'right' ? 'items-start' : 'items-end'} min-w-48">
                    {#if currentData.length > 0}
                        {#each currentData.sort((a, b) => b.total - a.total) as data, i}
                            <div class="flex flex-row gap-2 items-center dark:text-zinc-50 text-zinc-950">
                                {#if props.pieSide === 'left'}
                                    <p class="text-sm">{data.name}</p>
                                {/if}

                                <div class="size-3 rounded-full bg-{categories.find(c => c.name == currentData[i].name).color}-500"></div>

                                {#if props.pieSide === 'right'}
                                    <p class="text-sm">{data.name}</p>
                                {/if}
                            </div>
                        {/each}
                    {:else}
                        <p class="text-zinc-500 text-sm">No data</p>
                    {/if}
                </div>

                <h2 class="dark:text-zinc-50 text-zinc-950 font-medium"></h2>
            </div>

            {#if props.pieSide === 'right'}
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