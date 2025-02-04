<script>
    import { widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
    import { budgets } from '$lib/stores/budgets.svelte.js';
    import { Wallet } from 'lucide-svelte';

    import NewBudget from '$lib/components/widgets/NewBudget.svelte';
    import Budget from '$lib/components/widgets/Budget.svelte';
</script>

<div class="flex flex-col transition-all duration-500 ease-in-out">
    <div class="flex flex-row items-center gap-2 p-2">
        <Wallet class="w-5 h-5 {widgetTitleStyle}" />
        <p class="{widgetTitleStyle}">Budgets</p>
    </div>

    <div class="flex flex-col gap-4 rounded-lg overflow-scroll scroll-hidden">
        {#each $budgets as budget}
            <Budget budget={budget}/>
        {/each}

        <NewBudget />
    </div>
</div>
