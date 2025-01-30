<script>
    import { monthNames } from '$lib/data.svelte.js'

    let { spent, max, start, end } = $props();

    let percentage = $derived(Math.min((spent / max) * 100, 100));
    // let barColor = $derived(percentage >= 90 ? 'bg-red-500/70' : percentage >= 70 ? 'bg-yellow-500/70' : 'bg-green-500/75');

    let startMonth = $derived(monthNames[new Date(start).getMonth()].abbr);
    let startDay = $derived(new Date(start).getDate());

    let endMonth = $derived(monthNames[new Date(end).getMonth()].abbr);
    let endDay = $derived(new Date(end).getDate());
</script>

<div class="flex items-center gap-2">
    <span class="text-xs text-zinc-500">{startMonth} {startDay}</span>
    <div class="relative flex-1 h-2 overflow-hidden rounded-full bg-zinc-300 dark:bg-zinc-800">
        <div class='absolute inset-0 transition-all duration-300 ease-in-out' class:bg-green-500={spent <= max} class:bg-red-500={spent > max} style="right: {100 - (spent / max * 100)}%"></div>
    </div>
    <span class="text-xs text-zinc-500">{endMonth} {endDay}</span>
</div>