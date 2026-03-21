<script lang="ts">
    import type { ComponentType, SvelteComponent } from 'svelte';
    import { onMount } from 'svelte';
    import {
        PieChart, Users, RefreshCw, BellRing, BarChart3, CreditCard,
        Tag, Bell, TrendingUp, Building2, Globe, ArrowLeftRight
    } from 'lucide-svelte';
    import type { FeatureCard } from '$lib/types';

    let { feature, index }: { feature: FeatureCard; index: number } = $props();

    const iconMap: Record<string, ComponentType<SvelteComponent>> = {
        PieChart, Users, RefreshCw, BellRing, BarChart3, CreditCard,
        Tag, Bell, TrendingUp, Building2, Globe, ArrowLeftRight
    };

    const IconComponent = $derived(feature.icon ? iconMap[feature.icon] : null);
    const padded = $derived(String(index + 1).padStart(2, '0'));

    let visible = $state(false);
    let el: HTMLElement;

    onMount(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    visible = true;
                    observer.disconnect();
                }
            },
            { threshold: 0.1 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    });
</script>

<div
    bind:this={el}
    class="feature-card"
    class:feature-visible={visible}
    style="transition-delay: {index * 80}ms;"
>
    <!-- Editorial number -->
    <span class="feature-number">{padded}</span>

    <!-- Icon -->
    {#if IconComponent}
        <div class="feature-icon-wrap">
            <IconComponent class="size-5 text-brand" />
        </div>
    {/if}

    <h3 class="feature-title">{feature.title}</h3>
    <p class="feature-desc">{feature.description}</p>
</div>

<style>
    .feature-card {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        padding: 1.5rem;
        background-color: oklch(var(--card));
        border: 1px solid oklch(var(--border));
        border-radius: var(--radius);
        overflow: hidden;
        opacity: 0;
        transform: translateY(24px);
        transition:
            opacity 0.55s var(--ease-out),
            transform 0.55s var(--ease-out),
            box-shadow 0.2s var(--ease-out);
        box-shadow:
            0 1px 3px oklch(0 0 0 / 0.05),
            0 0 0 1px oklch(var(--brand) / 0.03) inset;
    }

    .feature-card.feature-visible {
        opacity: 1;
        transform: translateY(0);
    }

    .feature-card:hover {
        box-shadow:
            0 8px 24px oklch(var(--brand) / 0.07),
            0 2px 6px oklch(0 0 0 / 0.06);
        transform: translateY(-2px);
    }

    .feature-card.feature-visible:hover {
        transform: translateY(-2px);
    }

    .feature-number {
        position: absolute;
        top: 1rem;
        right: 1rem;
        font-size: 0.7rem;
        font-family: ui-monospace, 'SF Mono', monospace;
        font-weight: 600;
        color: oklch(var(--muted-foreground) / 0.35);
        user-select: none;
    }

    .feature-icon-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: var(--radius-sm);
        background-color: oklch(var(--brand) / 0.08);
        border: 1px solid oklch(var(--brand) / 0.15);
        flex-shrink: 0;
    }

    .feature-title {
        font-size: 0.9375rem;
        font-weight: 600;
        color: oklch(var(--foreground));
        margin-top: 0.25rem;
    }

    .feature-desc {
        font-size: 0.875rem;
        line-height: 1.6;
        color: oklch(var(--muted-foreground));
    }
</style>
