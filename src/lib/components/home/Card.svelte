<script lang="ts">
    import type { ComponentType, SvelteComponent } from 'svelte';
    import {
        Tag, Bell, TrendingUp, Building2, Globe, ArrowLeftRight,
        PieChart, Users, RefreshCw, BellRing, BarChart3, CreditCard
    } from 'lucide-svelte';

    let { title, description, icon = '' }: { title: string; description: string; icon?: string } = $props();

    const iconMap: Record<string, ComponentType<SvelteComponent>> = {
        Tag, Bell, TrendingUp, Building2, Globe, ArrowLeftRight,
        PieChart, Users, RefreshCw, BellRing, BarChart3, CreditCard
    };

    const IconComponent = $derived(icon ? iconMap[icon] : null);
</script>

<div class="budget-card">
    {#if IconComponent}
        <div class="budget-icon-wrap">
            <IconComponent class="size-4 text-brand" />
        </div>
    {/if}
    <p class="budget-title">{title}</p>
    <p class="budget-desc">{description}</p>
</div>

<style>
    .budget-card {
        display: flex;
        flex-direction: column;
        gap: 0.625rem;
        padding: 1.5rem;
        background-color: oklch(var(--card));
        border: 1px solid oklch(var(--border));
        border-radius: var(--radius);
        box-shadow: var(--shadow-card);
        transition: box-shadow 0.2s var(--ease-out), transform 0.2s var(--ease-out);
    }

    .budget-card:hover {
        box-shadow:
            0 6px 20px oklch(var(--brand) / 0.07),
            0 2px 6px oklch(0 0 0 / 0.05);
        transform: translateY(-1px);
    }

    .budget-icon-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 2rem;
        border-radius: var(--radius-sm);
        background-color: oklch(var(--brand) / 0.08);
        border: 1px solid oklch(var(--brand) / 0.15);
        flex-shrink: 0;
        margin-bottom: 0.25rem;
    }

    .budget-title {
        font-size: 0.9375rem;
        font-weight: 600;
        color: oklch(var(--foreground));
    }

    .budget-desc {
        font-size: 0.875rem;
        line-height: 1.6;
        color: oklch(var(--muted-foreground));
    }
</style>
