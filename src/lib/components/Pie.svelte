<script>
    import { onMount } from 'svelte';

    let props = $props();
    let isLoaded = $state(false);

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
</script>

<div class="pie">
    <svg class="{props.height}"></svg>
</div>

<style>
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
        background-color: theme('colors.neutral.800');
    }
</style>