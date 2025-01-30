import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';

export const transactions = writable([]);

export const fetchTransactions = async (accountId) => {
    const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('account_id', accountId);

    if (error)
        console.error('Error fetching transactions:', error);

    return data;
}

