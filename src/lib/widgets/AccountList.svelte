<script>
    import Account from '$lib/components/Account.svelte'
    import { accounts } from '$lib/stores.svelte.js'
    
    let props = $props();
</script>

<div class="{props.width} {props.height} p-2">
    <div class="flex flex-col gap-8 bg-neutral-800/60 p-8 rounded-xl w-full h-full overflow-scroll scroll-hidden animate-appear">
        {#each $accounts as account, index}
            <Account name={account.name} type={account.type} color={account.color} transactions={account.transactions} index={index}/>
        {/each}
    </div>
</div>