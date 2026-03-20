<script lang="ts">
    import Review from '$lib/components/home/Review.svelte';
    import { reviews } from '$lib/stores/reviews';
</script>

<section id="reviews" class="w-full py-12 md:py-24 lg:py-32 bg-zinc-100 dark:bg-zinc-925">
    <div class="container mx-auto px-4 md:px-6">
        <p class="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12">Success Stories</p>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {#each $reviews as review}
                <Review {review} />
            {/each}
        </div>
    </div>
</section>
