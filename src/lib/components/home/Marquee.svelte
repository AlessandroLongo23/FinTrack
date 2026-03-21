<script lang="ts">
    import {
        PieChart, Users, RefreshCw, Bell,
        BarChart2, Globe, ArrowLeftRight, Zap
    } from 'lucide-svelte';

    const items = [
        { label: 'Category Tracking', Icon: PieChart },
        { label: 'Budget Alerts', Icon: Bell },
        { label: 'Shared Expenses', Icon: Users },
        { label: 'Multi-Currency', Icon: Globe },
        { label: 'Subscription Tracker', Icon: RefreshCw },
        { label: 'Spending Analytics', Icon: BarChart2 },
        { label: 'Account Transfers', Icon: ArrowLeftRight },
        { label: 'Real-time Sync', Icon: Zap },
    ];

    // Duplicate for seamless loop
    const marqueeItems = [...items, ...items];
</script>

<div class="marquee-strip" aria-hidden="true">
    <div class="marquee-track">
        {#each marqueeItems as item}
            <span class="marquee-item">
                <svelte:component this={item.Icon} class="size-3.5 text-brand flex-shrink-0" />
                <span>{item.label}</span>
            </span>
            <span class="marquee-sep" aria-hidden="true">·</span>
        {/each}
    </div>
</div>

<style>
    .marquee-strip {
        position: relative;
        overflow: hidden;
        border-top: 1px solid oklch(var(--brand) / 0.1);
        border-bottom: 1px solid oklch(var(--brand) / 0.1);
        background-color: oklch(var(--brand) / 0.04);
        padding: 0.625rem 0;
        /* Fade edges */
        mask-image: linear-gradient(
            to right,
            transparent 0%,
            black 8%,
            black 92%,
            transparent 100%
        );
    }

    .marquee-strip:hover .marquee-track {
        animation-play-state: paused;
    }

    .marquee-track {
        display: flex;
        align-items: center;
        gap: 0;
        width: max-content;
        animation: marquee-scroll 35s linear infinite;
        will-change: transform;
    }

    .marquee-item {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.75rem;
        font-weight: 500;
        color: oklch(var(--muted-foreground));
        white-space: nowrap;
        padding: 0 0.75rem;
    }

    .marquee-sep {
        font-size: 0.6rem;
        color: oklch(var(--brand) / 0.4);
        user-select: none;
        flex-shrink: 0;
    }
</style>
