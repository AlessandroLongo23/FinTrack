<script>
    import { widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.svelte.js';
    import { fetchBudgets } from '$lib/stores/budgets.svelte.js';

    import NewBudget from '$lib/components/widgets/NewBudget.svelte';
    import Budget from '$lib/components/widgets/Budget.svelte';

    let budgets = $state([]);

    $effect(async () => {
        if ($activeAccount) {
            budgets = await fetchBudgets($activeAccount.id);
        }
    });
</script>

<div class="flex flex-col p-2 transition-all duration-500 ease-in-out">
    <p class="{widgetTitleStyle}">Budgets</p>

    <div class="flex flex-col gap-4 rounded-lg overflow-scroll scroll-hidden">
        {#each budgets as budget}
            <Budget budget={budget}/>
        {/each}

        <NewBudget />
    </div>
</div>
