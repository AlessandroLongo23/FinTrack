<script>
    import { budgets } from '$lib/stores/budgets.svelte.js';
    import { editing } from '$lib/stores.svelte.js';

    import Budget from '$lib/components/widgets/Budget.svelte';

    let { width, height } = $props();
</script>

<div class="flex flex-col {width} {height} p-2 transition-all duration-500 ease-in-out">
    <p class="text-zinc-50 text-lg transition-all duration-500 ease-in-out {$editing ? 'mb-2' : '-mb-6 opacity-0'}">Budgets</p>

    <div class="flex flex-col gap-4 rounded-lg w-full h-full overflow-scroll scroll-hidden">
        {#each budgets as budget}
            <Budget name={budget.name} amount={budget.amount} start={budget.start} end={budget.end}/>
        {/each}
    </div>
</div>
