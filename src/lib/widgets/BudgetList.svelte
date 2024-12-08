<script>
    import Budget from '$lib/components/Budget.svelte'
    import { accounts, accountIndex, editing } from '$lib/stores.svelte.js'

    let props = $props();
</script>

<div class="flex flex-col {props.width} {props.height} p-2 transition-all duration-500 ease-in-out">
    <p class="text-zinc-50 text-lg transition-all duration-500 ease-in-out {$editing ? 'mb-2' : '-mb-6 opacity-0'}">Budgets</p>

    <div class="flex flex-col gap-4 rounded-lg w-full h-full overflow-scroll scroll-hidden">
        {#each $accounts[$accountIndex].budgets as budget}
            <Budget name={budget.name} amount={budget.amount} start={budget.start} end={budget.end}/>
        {/each}
    </div>
</div>

<!-- Color Picker -->
<!-- <input type="color" class="p-1 h-10 w-14 block cursor-pointer rounded-lg bg-zinc-925 border border-zinc-900" id="hs-color-input" value="#2563eb" title="Choose your color"> -->