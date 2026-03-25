<script lang="ts">
    import { makeOklchColor, extractHueFromOklch } from '$lib/utils/color';

    let {
        hue = 0,
        onHueChange
    }: {
        hue?: number;
        onHueChange: (color: string) => void;
    } = $props();

    const HUES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

    function nearestHue(h: number): number {
        return HUES.reduce((prev, cur) =>
            Math.abs(cur - h) < Math.abs(prev - h) ? cur : prev
        );
    }

    let selected = $derived(nearestHue(hue));

    function pick(h: number) {
        onHueChange(makeOklchColor(h));
    }
</script>

<div class="hue-grid" role="radiogroup" aria-label="Pick a color" style="display: grid; grid-template-columns: repeat(12, 1fr); gap: 6px;">
    {#each HUES as h (h)}
        {@const isSelected = selected === h}
        <button
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label="Hue {h}"
            class="swatch"
            class:selected={isSelected}
            style="--swatch-color: {makeOklchColor(h)}; --swatch-ring: {makeOklchColor(h, 0.55, 0.18)};"
            onclick={() => pick(h)}
        >
            {#if isSelected}
                <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <polyline points="2,6 5,9 10,3" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            {/if}
        </button>
    {/each}
</div>

<style>
    .hue-grid {
        /* layout via inline style — grid fills full width */
    }

    .swatch {
        width: 100%;
        aspect-ratio: 1;
        border-radius: 7px;
        background-color: var(--swatch-color);
        border: 2px solid transparent;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 120ms ease, box-shadow 120ms ease;
        box-shadow: 0 1px 3px oklch(0 0 0 / 0.18);
        outline: none;
        padding: 0;
    }

    .swatch:hover {
        transform: scale(1.12);
        box-shadow: 0 3px 8px oklch(0 0 0 / 0.22);
    }

    .swatch:focus-visible {
        box-shadow: 0 0 0 3px oklch(var(--background)), 0 0 0 5px var(--swatch-color);
    }

    .swatch.selected {
        border-color: white;
        box-shadow:
            0 0 0 2.5px var(--swatch-ring),
            0 2px 6px oklch(0 0 0 / 0.22);
        transform: scale(1.08);
    }

    .swatch svg {
        width: 12px;
        height: 12px;
        filter: drop-shadow(0 1px 1px oklch(0 0 0 / 0.3));
    }
</style>
