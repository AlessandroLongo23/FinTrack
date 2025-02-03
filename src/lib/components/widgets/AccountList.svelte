<script>
    import { accounts } from '$lib/stores/accounts.svelte.js';
    import { widgetTitleStyle } from '$lib/stores/appearance.svelte.js';
 
    import NewAccount from '$lib/components/widgets/NewAccount.svelte';
    import Account from '$lib/components/widgets/Account.svelte';
    
    let { user } = $props();

    let sortedAccounts = $derived([...$accounts].sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance)));
</script>

<div class="flex flex-col transition-all duration-500 ease-in-out">
    <p class="{widgetTitleStyle}">Accounts</p>
    
    <div class="flex flex-col overflow-hidden">
        <div class="flex-1 overflow-y-auto scroll-hidden">
            <div class="flex flex-col gap-2 rounded-lg">
                {#each sortedAccounts as account}
                    <Account account={account}/>
                {/each}

                <NewAccount user={user}/>
            </div>
        </div>
    </div>
</div>