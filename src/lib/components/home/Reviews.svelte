<script lang="ts">
    import Review from '$lib/components/home/Review.svelte';
    import { reviews } from '$lib/stores/reviews';
</script>

<section id="reviews" class="w-full py-20 md:py-28 lg:py-32 bg-background relative overflow-hidden">

    <!-- Concentric rings rising from bottom center (sonar / community feel) -->
    <svg class="reviews-rings" aria-hidden="true" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice">
        <circle class="ring" cx="600" cy="620" r="140" />
        <circle class="ring" cx="600" cy="620" r="260" />
        <circle class="ring" cx="600" cy="620" r="390" />
        <circle class="ring" cx="600" cy="620" r="530" />
        <circle class="ring" cx="600" cy="620" r="680" />
        <circle class="ring" cx="600" cy="620" r="840" />
    </svg>

    <!-- Soft brand glow at bottom center -->
    <div class="reviews-glow" aria-hidden="true"></div>

    <div class="container relative mx-auto px-4 md:px-6">

        <!-- Section header -->
        <div class="mb-16">
            <span class="section-label">03 / Reviews</span>
            <h2 class="section-heading">
                Trusted by people<br />
                <span class="text-brand">just like you.</span>
            </h2>
            <p class="section-sub-copy">
                Real users, real results. See how FinTrack is changing the way people think about money.
            </p>
        </div>

        <!-- Reviews grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {#each $reviews as review}
                <Review {review} />
            {/each}
        </div>

    </div>
</section>

<style>
    .reviews-rings {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
    }

    .ring {
        fill: none;
        stroke: oklch(var(--foreground) / 0.045);
        stroke-width: 1px;
    }

    /* Inner rings slightly more visible to suggest depth */
    .ring:nth-child(1) { stroke: oklch(var(--foreground) / 0.07); }
    .ring:nth-child(2) { stroke: oklch(var(--foreground) / 0.06); }
    .ring:nth-child(3) { stroke: oklch(var(--foreground) / 0.05); }
    .ring:nth-child(4) { stroke: oklch(var(--foreground) / 0.04); }
    .ring:nth-child(5) { stroke: oklch(var(--foreground) / 0.03); }
    .ring:nth-child(6) { stroke: oklch(var(--foreground) / 0.02); }

    /* Soft brand glow at bottom center */
    .reviews-glow {
        position: absolute;
        bottom: -100px;
        left: 50%;
        transform: translateX(-50%);
        width: 600px;
        height: 350px;
        background: radial-gradient(ellipse at center bottom, oklch(var(--brand) / 0.06) 0%, transparent 65%);
        pointer-events: none;
    }
</style>
