<script>
    import { accounts } from '$lib/stores/accounts.svelte.js';
    import { editing } from '$lib/stores.svelte.js';
    import { supabase } from '$lib/supabase';
    import { onMount } from 'svelte';
 
    import NewAccount from '$lib/components/widgets/NewAccount.svelte';
    import Account from '$lib/components/widgets/Account.svelte';
    
    let { width, height, user } = $props();

    onMount(async () => {
        let { data: accountsData, error } = await supabase
            .from('accounts')
            .select('*')
            .eq('user_id', user.id);

        if (error) 
            throw error;

        $accounts = accountsData;
    });
</script>

<div class="flex flex-col {width} {height} p-2 transition-all duration-500 ease-in-out">
    <p class="text-lg transition-all duration-500 ease-in-out {$editing ? 'mb-2' : '-mb-6 opacity-0'} dark:text-zinc-50 text-zinc-900">
        Accounts
    </p>
    
    <div class="flex flex-col gap-4 rounded-lg w-full h-full overflow-scroll scroll-hidden">
        {#each $accounts as account}
            <Account account={account}/>
        {/each}

        <NewAccount user={user}/>
    </div>
</div>