<script lang="ts">
    import { TrendingUp, TrendingDown } from 'lucide-svelte';

    interface Props {
        label: string;
        value: string;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        icon: any;
        /** Hex color used to tint the icon background */
        iconColor?: string;
        /** Percentage change (positive = up, negative = down). Omit to hide trend. */
        trend?: number;
        trendLabel?: string;
    }

    let {
        label,
        value,
        icon: Icon,
        iconColor = '#6B7280',
        trend,
        trendLabel = 'vs last month'
    }: Props = $props();

    const hasTrend = $derived(trend !== undefined && trend !== null);
    const trendUp   = $derived(hasTrend && (trend ?? 0) >= 0);
    const trendText = $derived(hasTrend
        ? `${trendUp ? '+' : ''}${(trend ?? 0).toFixed(1)}%`
        : null
    );

    /** Lightened version of iconColor for the icon container background */
    function iconBg(hex: string): string {
        return hex + '1a'; /* 10% opacity hex */
    }
</script>

<div class="card-padded flex flex-row gap-2 md:gap-4 animate-appear !p-3 md:!p-6">
    <!-- Top row: icon + label -->
    <div class="flex items-center justify-between">
        <div
            class="size-8 md:size-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style="background-color: {iconBg(iconColor)};"
            aria-hidden="true"
        >
            <Icon class="size-4 md:size-5" style="color: {iconColor};" />
        </div>

        {#if hasTrend && trendText}
            <span class={trendUp ? 'trend-up' : 'trend-down'} aria-label="{trendText} {trendLabel}">
                {#if trendUp}
                    <TrendingUp class="size-3" aria-hidden="true" />
                {:else}
                    <TrendingDown class="size-3" aria-hidden="true" />
                {/if}
                {trendText}
            </span>
        {/if}
    </div>

    <!-- Bottom row: value + label -->
    <div class="flex flex-col gap-0.5">
        <p class="kpi-label">{label}</p>
        <!-- eslint-disable-next-line svelte/no-at-html-tags -->
        <p class="kpi-value !text-lg md:!text-3xl">{@html value}</p>
        {#if hasTrend && trendLabel}
            <p class="text-xs mt-0.5" style="color: oklch(var(--muted-foreground));">{trendLabel}</p>
        {/if}
    </div>
</div>
