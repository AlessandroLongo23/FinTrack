<script>
    import Pie from '$lib/components/Pie.svelte'

    import { page } from '$app/stores';
    import { onMount, onDestroy } from 'svelte';
    import { categories, colors } from '$lib/data.svelte.js'
    import { groupTransactionsByCategory } from '$lib/utils.svelte.js'
    import { accounts, accountIndex, editing } from '$lib/stores.svelte.js'

    const props = $props();
    
    let isOpened = $derived($page.url.pathname == props.page);
    let isLoaded = $state(false);
    
    let data = $derived(groupTransactionsByCategory($accounts[$accountIndex].transactions));
    
    let views = ['income', 'expense'];
    let viewIndex = $state(1);

    let pieData = $derived(views.map(view => data.filter(transaction => categories.find(c => c.name == transaction.name).type === view)));

    let currentData = $derived(pieData[viewIndex]);
    let update, renderChart, arcs, pie, arc;
    
    $effect(() => {
        if (isLoaded)
            update(currentData);
    })

    onMount(() => {
        renderChart = () => {
            d3.select("#pie-chart").selectAll("*").remove();

            const width = document.getElementById("pie-chart").clientWidth;
            const height = document.getElementById("pie-chart").clientHeight;
            const radius = Math.min(width, height) / 2;

            const svg = d3.select("#pie-chart")
                        .attr("width", width)
                        .attr("height", height)
                        .append("g")
                        .attr("transform", `translate(${width / 2}, ${height / 2})`);

            arc = d3.arc()
                        .innerRadius(radius * 0.6)
                        .outerRadius(radius);

            pie = d3.pie().value(d => d);

            arcs = svg.selectAll("path")
                        .data(pie(currentData.map(v => v.total)))
                        .enter()
                        .append("path")
                        .attr("fill", (d, i) => '#' + colors[categories.find(c => c.name == currentData[i].name).color])
                        .attr("d", arc)
                        .each(function(d) { this._current = d; });
        }

        update = (tr) => {
            const pieData = pie(tr.map(v => v.total));

            // Update data binding with the new pie data
            arcs = arcs.data(pieData, d => d.data); // Add key function for better data binding

            // Handle update selection (existing arcs)
            arcs.transition()
                .duration(750)
                .attrTween("d", function(d) {
                    // Create interpolator from current state to new state
                    const interpolate = d3.interpolate(this._current, d);
                    // Update current state for next transition
                    this._current = interpolate(1);
                    return function(t) {
                        return arc(interpolate(t));
                    };
                });

            // Handle enter selection (new arcs)
            const enterArcs = arcs.enter()
                .append("path")
                .attr("fill", (d, i) => '#' + colors[categories.find(c => c.name == currentData[i].name).color])
                // Start from 0 degrees
                .each(function(d) {
                    this._current = { 
                        startAngle: 0, 
                        endAngle: 0, 
                        padAngle: d.padAngle, 
                        value: d.value, 
                        data: d.data 
                    };
                });

            // Animate new arcs from 0 to their final position
            enterArcs.transition()
                .duration(750)
                .attrTween("d", function(d) {
                    const interpolate = d3.interpolate(this._current, d);
                    this._current = interpolate(1);
                    return function(t) {
                        return arc(interpolate(t));
                    };
                });

            // Handle exit selection (removed arcs)
            arcs.exit()
                .transition()
                .duration(750)
                .attrTween("d", function(d) {
                    const interpolate = d3.interpolate(this._current, {
                        startAngle: d.endAngle,
                        endAngle: d.endAngle,
                        padAngle: d.padAngle,
                        value: d.value,
                        data: d.data
                    });
                    return function(t) {
                        return arc(interpolate(t));
                    };
                })
                .remove();
        };

        renderChart();

        const resizeListener = () => {
            renderChart();
        };

        window.addEventListener("resize", resizeListener);

        onDestroy(() => {
            window.removeEventListener("resize", resizeListener);
        });

        isLoaded = true;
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
        <div class="flex flex-row justify-evenly items-center w-full transition-all duration-500 ease-in-out">
            {#if props.pieSide === 'left'}
                <!-- <Pie height='h-40'/> -->
                <svg class="h-40" id="pie-chart"></svg>
            {/if}
            
            <div class="flex flex-col gap-4 justify-center {props.pieSide == 'right' ? 'items-start' : 'items-end'} min-w-48">
                {#if currentData}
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
                {/if}
            </div>

            {#if props.pieSide === 'right'}
                <!-- <Pie height='h-40'/> -->
                <svg class="h-40" id="pie-chart"></svg>
            {/if}
        </div>

        <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-row gap-3 items-center">
            <button onclick={() => viewIndex = 1} aria-label='expense' class="size-2 {viewIndex == 1 ? 'dark:bg-zinc-50 bg-zinc-400' : 'dark:bg-white/25 bg-zinc-950'} rounded-full transition-all duration-200 ease-in-out"></button>
            <button onclick={() => viewIndex = 0} aria-label='income' class="size-2 {viewIndex == 0 ? 'dark:bg-zinc-50 bg-zinc-400' : 'dark:bg-white/25 bg-zinc-950'} rounded-full transition-all duration-200 ease-in-out"></button>
        </div>
    </div>
</div>

<!-- <style>
    .pie {
        display: flex;
        justify-content: center;
        align-items: center;
        aspect-ratio: 1/1;
    }

    .pie::after {
        content: '';
        position: relative;
        width: 70%;
        aspect-ratio: 1/1;
        border-radius: 50%;
        background-color: theme('colors.zinc.800');
    }
</style> -->