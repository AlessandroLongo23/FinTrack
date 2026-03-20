<script lang="ts">
    import { monthNames } from '$lib/data.svelte';

    let { spent, max, start, end }: { spent: number; max: number; start: string; end: string } = $props();

    let startMonth = $derived(monthNames[new Date(start).getMonth()].abbr);
    let startDay   = $derived(new Date(start).getDate());
    let endMonth   = $derived(monthNames[new Date(end).getMonth()].abbr);
    let endDay     = $derived(new Date(end).getDate());

    /** Progress fill color based on spend ratio */
    const fillColor = $derived(
        spent <= max * 0.5  ? 'oklch(var(--success) / 0.75)' :
        spent <= max * 0.75 ? 'oklch(0.72 0.17 75 / 0.75)'   :  /* amber */
        spent <= max        ? 'oklch(0.62 0.18 45 / 0.75)'   :  /* orange */
                              'oklch(var(--danger) / 0.75)'
    );
</script>

<div class="flex items-center gap-2" aria-label="Budget progress: {spent.toFixed(2)} of {max.toFixed(2)} spent">
    <span class="text-xs" style="color: oklch(var(--muted-foreground));">{startMonth} {startDay}</span>

    <div
        class="relative flex-1 h-1.5 overflow-hidden rounded-full"
        style="background-color: oklch(var(--border));"
        role="progressbar"
        aria-valuenow={spent}
        aria-valuemin={0}
        aria-valuemax={max}
    >
        <div
            class="absolute inset-0 transition-all duration-300 ease-in-out"
            style="right: {Math.max(0, 100 - (spent / max * 100))}%; background-color: {fillColor};"
        ></div>
    </div>

    <span class="text-xs" style="color: oklch(var(--muted-foreground));">{endMonth} {endDay}</span>
</div>
