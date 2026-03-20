<script lang="ts">
    import Card from '$lib/components/home/Card.svelte';
    import { budgetingCards, investingCards } from '$lib/stores/cards';
</script>

<section id="budgeting" class="w-full flex flex-col py-12 md:py-24 lg:py-32 gap-12 bg-zinc-50 dark:bg-zinc-950">
    <div class="container mx-auto px-4 md:px-6 text-zinc-950 dark:text-zinc-50">
        <p class="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12">Smart Budgeting <span class="text-indigo-500">&</span> Account Management</p>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each $budgetingCards as card}
                <Card title={card.title} description={card.description} />
            {/each}
        </div>
    </div>

    <div class="container mx-auto px-4 md:px-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each $investingCards as card}
                <Card title={card.title} description={card.description} />
            {/each}
        </div>  
    </div>
</section>