<script>
    import { monthNames } from '$lib/data.svelte.js'

    let props = $props();

    let percentage = $derived(Math.min((props.spent / props.max) * 100, 100));
    let barColor = $derived(percentage >= 90 ? 'bg-red-500/70' : percentage >= 70 ? 'bg-yellow-500/70' : 'bg-green-500/75');
</script>

<div class="flex items-center gap-2">
    <span class="text-xs text-zinc-500">{monthNames[props.start.getMonth()].abbr} {props.start.getDate()}</span>
    <div class="relative flex-1 h-2 overflow-hidden rounded-full bg-zinc-300 dark:bg-zinc-800">
        <div class='absolute inset-0 transition-all duration-300 ease-in-out' class:bg-green-500={props.spent <= props.max} class:bg-red-500={props.spent > props.max} style="right: {100 - (props.spent / props.max * 100)}%"></div>
    </div>
    <span class="text-xs text-zinc-500">{monthNames[props.end.getMonth()].abbr} {props.end.getDate()}</span>
</div>