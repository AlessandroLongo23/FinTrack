<script lang="ts">
    import Feature from '$lib/components/home/Feature.svelte';
    import { features } from '$lib/stores/features';
</script>

<section id="features" class="w-full py-20 md:py-28 lg:py-32 bg-background">
    <div class="container mx-auto px-4 md:px-6">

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
