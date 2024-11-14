<script>
    import Budget from '$lib/components/Budget.svelte'
    import { accounts, accountIndex, editing } from '$lib/stores.svelte.js'

    let props = $props();
</script>

<div class="flex flex-col {props.width} {props.height} p-2 transition-all duration-500 ease-in-out">
    <p class="text-white text-lg transition-all duration-500 ease-in-out {$editing ? 'mb-2' : '-mb-6 opacity-0'}">Budgets</p>

    <div class="flex flex-col gap-4 rounded-xl w-full h-full overflow-scroll scroll-hidden animate-appear">
        {#each $accounts[$accountIndex].budgets as budget}
            <Budget name={budget.name} amount={budget.amount} start={budget.start} end={budget.end}/>
        {/each}

        <!-- <input type="color" class="p-1 h-10 w-14 block cursor-pointer rounded-lg bg-neutral-900 border border-neutral-700" id="hs-color-input" value="#2563eb" title="Choose your color"> -->
    </div>
</div>