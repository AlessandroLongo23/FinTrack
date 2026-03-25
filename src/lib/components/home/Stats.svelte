<script lang="ts">
    import { onMount } from 'svelte';

    interface Stat {
        prefix: string;
        value: number;
        suffix: string;
        decimals: number;
        label: string;
    }

    const stats: Stat[] = [
        { prefix: '', value: 12400, suffix: '+', decimals: 0, label: 'Active users' },
        { prefix: '', value: 3.2,   suffix: 'M+', decimals: 1, label: 'Transactions logged' },
        { prefix: '$', value: 2.1,  suffix: 'M', decimals: 1, label: 'Saved by our users' },
        { prefix: '', value: 99.9,  suffix: '%', decimals: 1, label: 'Platform uptime' },
    ];

    let counters = $state(stats.map(() => 0));
    let hasAnimated = $state(false);
    let sectionEl: HTMLElement;

    onMount(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !hasAnimated) {
                    hasAnimated = true;
                    animateCounters();
                    observer.disconnect();
                }
            },
            { threshold: 0.3 }
        );
        observer.observe(sectionEl);
        return () => observer.disconnect();
    });

    function animateCounters() {
        const duration = 1800;
        const start = performance.now();

        function tick(now: number) {
            const progress = Math.min((now - start) / duration, 1);
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);

            counters = stats.map((stat) => parseFloat((eased * stat.value).toFixed(stat.decimals)));

            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                counters = stats.map((stat) => stat.value);
            }
        }

        requestAnimationFrame(tick);
    }

    function format(value: number, decimals: number): string {
        if (decimals === 0) {
            return Math.floor(value).toLocaleString();
        }
        return value.toFixed(decimals);
    }
</script>

<section
    bind:this={sectionEl}
    class="w-full border-y border-border py-16 relative overflow-hidden"
>
    <!-- Graph paper background -->
    <div class="stats-bg" aria-hidden="true"></div>

    <div class="container relative mx-auto px-4 md:px-6">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0">
            {#each stats as stat, i}
                <div
                    class="stat-item"
                    class:lg-border-r={i < stats.length - 1}
                >
                    <div class="stat-number">
                        <span class="text-brand">{stat.prefix}</span>{format(counters[i], stat.decimals)}<span class="text-brand">{stat.suffix}</span>
                    </div>
                    <div class="stat-label">{stat.label}</div>
                </div>
            {/each}
        </div>
    </div>
</section>

<style>
    /* Graph paper — major 40px grid + minor 8px grid */
    .stats-bg {
        position: absolute;
        inset: 0;
        background-image:
            linear-gradient(oklch(var(--foreground) / 0.055) 1px, transparent 1px),
            linear-gradient(90deg, oklch(var(--foreground) / 0.055) 1px, transparent 1px),
            linear-gradient(oklch(var(--foreground) / 0.02) 1px, transparent 1px),
            linear-gradient(90deg, oklch(var(--foreground) / 0.02) 1px, transparent 1px);
        background-size: 40px 40px, 40px 40px, 8px 8px, 8px 8px;
        mask-image: radial-gradient(ellipse 85% 120% at 50% 50%, black 10%, transparent 85%);
        pointer-events: none;
    }

    .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 0 2rem;
        gap: 0.375rem;
    }

    .lg-border-r {
        border-right: none;
    }

    @media (min-width: 1024px) {
        .lg-border-r {
            border-right: 1px solid oklch(var(--border));
        }
    }

    .stat-number {
        font-size: clamp(2.25rem, 4vw, 3rem);
        font-weight: 800;
        letter-spacing: -0.03em;
        line-height: 1;
        color: oklch(var(--foreground));
        font-variant-numeric: tabular-nums;
    }

    .stat-label {
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: oklch(var(--muted-foreground));
        font-weight: 500;
    }
</style>
