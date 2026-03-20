<script lang="ts">
    import { monthNames } from '$lib/data.svelte'

    let { spent, max, start, end }: { spent: number; max: number; start: string; end: string } = $props();

    let startMonth = $derived(monthNames[new Date(start).getMonth()].abbr);
    let startDay = $derived(new Date(start).getDate());
    let endMonth = $derived(monthNames[new Date(end).getMonth()].abbr);
    let endDay = $derived(new Date(end).getDate());
</script>

<div class="flex items-center gap-2">
    <span class="text-xs text-zinc-500">{startMonth} {startDay}</span>
    <div class="relative flex-1 h-2 overflow-hidden rounded-full bg-zinc-300 dark:bg-zinc-800">
        <div 
            class='
                absolute inset-0 transition-all duration-300 ease-in-out 
                {
                    spent <= max * 0.5 ? 'bg-green-500/75' : 
                    spent <= max * 0.75 ? 'bg-yellow-500/70' : 
                    spent <= max ? 'bg-orange-500/70' : 'bg-red-500/70'
                }
            '
            style="right: {100 - (spent / max * 100)}%"
        >
        </div>
    </div>
    <span class="text-xs text-zinc-500">{endMonth} {endDay}</span>
</div>