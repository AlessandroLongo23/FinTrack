<script>
    import { transactions } from '$lib/stores/transactions.svelte.js';
    import { accounts } from '$lib/stores/accounts.svelte.js';
    import { supabase } from '$lib/supabase.js';

    import SpendingGraph from '$lib/components/widgets/SpendingGraph.svelte';
    import BalanceGraph from '$lib/components/widgets/BalanceGraph.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';

    let { data } = $props();

    // const saveAccountsToDatabase = async () => {
    //     const { data: accountsData, error } = await supabase
    //         .from('accounts')
    //         .insert($accounts.map(account => ({
    //             user_id: data.user.id,
    //             name: account.name,
    //             currency: account.currency,
    //             type: account.type,
    //             color: account.color
    //         })))

    //     if (error) throw error;

    //     console.log('Accounts saved to database');
    // }

    // const saveTransactionsToDatabase = async () => {
    //     const { data: transactionsData, error } = await supabase
    //         .from('transactions')
    //         .insert($transactions.map(transaction => ({
    //             account_id: accounts.find(account => account.name === transaction.account).id,
    //             title: transaction.title,
    //             amount: transaction.amount,
    //             date: transaction.date,
    //             currency: transaction.currency,
    //             income: transaction.income,
    //             color: transaction.color,
    //             category_name: transaction.category,
    //             subcategory_name: transaction.subCategory,
    //             objective: null,
    //             emoji: null,
    //             notes: null,
    //         })))
    //         .select('*');

    //     if (error) throw error;
    // }
</script>

<div class="flex flex-row w-full h-[calc(100vh-4.25rem)] bg-zinc-100 dark:bg-zinc-950">
    <div class="w-1/4">
        <AccountList user={data.user}/>
    </div>

    <div class="flex flex-col w-1/2 h-full justify-between">
        <SpendingGraph user={data.user} />
        <BalanceGraph user={data.user} />
    </div>
</div>