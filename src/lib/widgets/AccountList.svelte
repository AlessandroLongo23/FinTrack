<script>
    import Account from '$lib/components/Account.svelte'
    import NewAccount from '$lib/components/NewAccount.svelte'
    import { accounts, editing } from '$lib/stores.svelte.js'
    
    let props = $props();
</script>

<div class="flex flex-col {props.width} {props.height} p-2 transition-all duration-500 ease-in-out">
    <p class=" text-lg transition-all duration-500 ease-in-out {$editing ? 'mb-2' : '-mb-6 opacity-0'} dark:text-zinc-50 text-zinc-900">
        Accounts
    </p>
    
    <div class="flex flex-col gap-4 rounded-lg w-full h-full overflow-scroll scroll-hidden">
        {#each $accounts as account, index}
            <Account name={account.name} type={account.type} color={account.color} transactions={account.transactions} index={index}/>
        {/each}

        <NewAccount/>
    </div>
</div>