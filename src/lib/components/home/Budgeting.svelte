<script lang="ts">
    import Card from '$lib/components/home/Card.svelte';
    import { budgetingCards, investingCards } from '$lib/stores/cards';
</script>

<section id="budgeting" class="w-full py-20 md:py-28 lg:py-32 bg-card relative overflow-hidden">

    <!-- Ledger paper background -->
    <div class="budgeting-bg" aria-hidden="true"></div>
    <!-- Corner glows -->
    <div class="budgeting-glow budgeting-glow--br" aria-hidden="true"></div>
    <div class="budgeting-glow budgeting-glow--tl" aria-hidden="true"></div>

    <div class="container relative mx-auto px-4 md:px-6">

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

        <!-- Account cards -->
        <p class="text-xs font-semibold uppercase tracking-widest text-muted-foreground mt-14 mb-4">Account Management</p>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each $investingCards as card}
                <Card title={card.title} description={card.description} icon={card.icon} />
            {/each}
        </div>

    </div>
</section>

<style>
    /* Ledger paper — horizontal rules at 44px, column dividers at 88px */
    .budgeting-bg {
        position: absolute;
        inset: 0;
        background-image:
            repeating-linear-gradient(
                0deg,
                oklch(var(--foreground) / 0.055) 0,
                oklch(var(--foreground) / 0.055) 1px,
                transparent 0,
                transparent 44px
            ),
            repeating-linear-gradient(
                90deg,
                oklch(var(--foreground) / 0.035) 0,
                oklch(var(--foreground) / 0.035) 1px,
                transparent 0,
                transparent 88px
            );
        mask-image: linear-gradient(
            to bottom,
            transparent 0%,
            black 8%,
            black 92%,
            transparent 100%
        );
        pointer-events: none;
    }

    /* Corner brand glows — both corners for balance */
    .budgeting-glow {
        position: absolute;
        width: 560px;
        height: 560px;
        border-radius: 50%;
        pointer-events: none;
    }

    .budgeting-glow--br {
        bottom: -100px;
        right: -100px;
        background: radial-gradient(circle, oklch(var(--brand) / 0.09) 0%, transparent 60%);
    }

    .budgeting-glow--tl {
        top: -100px;
        left: -100px;
        background: radial-gradient(circle, oklch(var(--brand) / 0.06) 0%, transparent 60%);
    }
</style>
