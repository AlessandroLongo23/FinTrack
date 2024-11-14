<script>
    import { monthNames } from '$lib/data.svelte.js'

    let props = $props();

    let percentage = $derived(Math.min((props.spent / props.max) * 100, 100));
    let barColor = $derived(percentage >= 90 ? 'bg-red-500' : percentage >= 75 ? 'bg-yellow-500' : 'bg-green-500');
</script>

<div class="flex flex-row items-center gap-4 w-full">
    <p class="text-white text-center">
        {monthNames[props.start.getMonth()].abbr} {props.start.getDate()}
    </p>
    
    <div class="relative w-full h-6 bg-gray-200 rounded-full overflow-hidden">
        <div class="h-full {barColor} transition-all duration-300 ease-in-out rounded-full" style="width: {percentage}%"></div>
        <div class="absolute inset-0 flex items-center justify-center">
            <p class="text-lg font-medium">{percentage.toFixed(0)}%</p>
        </div>
    </div>
    
    <p class="text-white text-center">
        {monthNames[props.end.getMonth()].abbr} {props.end.getDate()}
    </p>
</div>