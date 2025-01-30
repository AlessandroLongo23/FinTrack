<script>
    import { accounts, initializeAccounts } from '$lib/stores/accounts.svelte.js';
    import { widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
    import { onMount } from 'svelte';
 
    import NewAccount from '$lib/components/widgets/NewAccount.svelte';
    import Account from '$lib/components/widgets/Account.svelte';
    
    let { user } = $props();

    onMount(async () => {
        await initializeAccounts(user);
    });
</script>

<div class="flex flex-col p-2 transition-all duration-500 ease-in-out">
    <p class="{widgetTitleStyle}">Accounts</p>
    
    <div class="flex flex-col gap-2 rounded-lg overflow-y-scroll scroll-hidden">
        {#each $accounts as account}
            <Account account={account}/>
        {/each}

        <NewAccount user={user}/>
    </div>
</div>