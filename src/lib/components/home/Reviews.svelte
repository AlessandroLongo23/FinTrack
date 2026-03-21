<script lang="ts">
    import Review from '$lib/components/home/Review.svelte';
    import { reviews } from '$lib/stores/reviews';
</script>

<section id="reviews" class="w-full py-20 md:py-28 lg:py-32 bg-background">
    <div class="container mx-auto px-4 md:px-6">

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
