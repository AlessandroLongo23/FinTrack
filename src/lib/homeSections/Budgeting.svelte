<script>
    import Card from '$lib/components/Card.svelte';
    import { budgetingCards } from '$lib/stores/budgeting.svelte.js';
</script>

<section id="budgeting" class="w-full py-12 md:py-24 lg:py-32 dark:bg-zinc-900">
    <div class="container mx-auto px-4 md:px-6 text-black dark:text-white">
        <h2 class="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12">Smart Budgeting</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each $budgetingCards as card}
                <Card title={card.title} description={card.description} />
            {/each}
        </div>
    </div>
</section>