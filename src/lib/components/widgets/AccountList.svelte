<script>
    import { accounts } from '$lib/stores/accounts.svelte.js';
    import { widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
 
    import NewAccount from '$lib/components/widgets/NewAccount.svelte';
    import Account from '$lib/components/widgets/Account.svelte';
    
    let { user } = $props();
</script>

<div class="flex flex-col transition-all duration-500 ease-in-out">
    <p class="{widgetTitleStyle}">Accounts</p>
    
    <div class="flex flex-col gap-2 rounded-lg overflow-y-scroll scroll-hidden">
        {#each $accounts as account}
            <Account account={account}/>
        {/each}

        <NewAccount user={user}/>
    </div>
</div>