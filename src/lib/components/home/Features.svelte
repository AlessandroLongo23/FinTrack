<script lang="ts">
    import Feature from '$lib/components/home/Feature.svelte';
    import { features } from '$lib/stores/features';
</script>

<section id="features" class="w-full py-20 md:py-28 lg:py-32 bg-background relative overflow-hidden">

    <!-- Diamond crosshatch background -->
    <div class="features-bg" aria-hidden="true"></div>
    <!-- Corner accent glows -->
    <div class="features-glow features-glow--tl" aria-hidden="true"></div>
    <div class="features-glow features-glow--br" aria-hidden="true"></div>

    <div class="container relative mx-auto px-4 md:px-6">

        <!-- Section header -->
        <div class="mb-16">
            <span class="section-label">01 / Features</span>
            <h2 class="section-heading">
                Everything you need to<br />
                <span class="text-brand">track, plan, and save.</span>
            </h2>
            <p class="section-sub-copy">
                Eight powerful tools in one clean interface — built for people who want clarity, not complexity.
            </p>
        </div>

        <!-- Feature grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each $features as feature, i}
                <Feature {feature} index={i} />
            {/each}
        </div>

    </div>
</section>

<style>
    /* Diamond crosshatch — two diagonal line sets at 45° and -45° */
    .features-bg {
        position: absolute;
        inset: 0;
        background-image:
            repeating-linear-gradient(
                45deg,
                oklch(var(--foreground) / 0.045) 0,
                oklch(var(--foreground) / 0.045) 1px,
                transparent 0,
                transparent 32px
            ),
            repeating-linear-gradient(
                -45deg,
                oklch(var(--foreground) / 0.045) 0,
                oklch(var(--foreground) / 0.045) 1px,
                transparent 0,
                transparent 32px
            );
        mask-image: radial-gradient(ellipse 90% 85% at 50% 50%, black 20%, transparent 90%);
        pointer-events: none;
    }

    /* Soft brand radials from top-left and bottom-right corners */
    .features-glow {
        position: absolute;
        width: 480px;
        height: 480px;
        border-radius: 50%;
        pointer-events: none;
    }

    .features-glow--tl {
        top: -120px;
        left: -120px;
        background: radial-gradient(circle, oklch(var(--brand) / 0.05) 0%, transparent 65%);
    }

    .features-glow--br {
        bottom: -120px;
        right: -120px;
        background: radial-gradient(circle, oklch(var(--brand) / 0.04) 0%, transparent 65%);
    }
</style>
