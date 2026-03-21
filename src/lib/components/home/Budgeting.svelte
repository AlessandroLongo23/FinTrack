<script lang="ts">
    import Card from '$lib/components/home/Card.svelte';
    import { budgetingCards, investingCards } from '$lib/stores/cards';
</script>

<section id="budgeting" class="w-full py-20 md:py-28 lg:py-32 bg-card">
    <div class="container mx-auto px-4 md:px-6">

        <!-- Section header -->
        <div class="mb-16">
            <span class="section-label">02 / Budgeting</span>
            <h2 class="section-heading">
                Smart Budgeting <span class="text-brand">&</span> Account Management
            </h2>
            <p class="section-sub-copy">
                Set limits, track progress, and manage every account — all from one place.
            </p>
        </div>

        <!-- Budgeting cards -->
        <p class="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Budgeting</p>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each $budgetingCards as card}
                <Card title={card.title} description={card.description} icon={card.icon} />
            {/each}
        </div>

        <hr class="border-border my-10" />

        <!-- Account cards -->
        <p class="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Account Management</p>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each $investingCards as card}
                <Card title={card.title} description={card.description} icon={card.icon} />
            {/each}
        </div>

    </div>
</section>
