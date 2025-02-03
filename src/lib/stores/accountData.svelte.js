import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';
import { transactions } from '$lib/stores/transactions.svelte.js';
import { budgets } from '$lib/stores/budgets.svelte.js';

export const allTransactions = writable({});
export const allBudgets = writable({});

export const loadAllTransactions = async (accounts) => {
    const accountTransactions = {};
    
    for (const account of accounts) {
        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('account_id', account.id);

        if (error) {
            console.error('Error fetching transactions:', error);
            continue;
        }

        accountTransactions[account.id] = data;
    }

    allTransactions.set(accountTransactions);
    
    if (accounts.length > 0) {
        transactions.set(accountTransactions[accounts[0].id] || []);
    }
};

export const loadAllBudgets = async (accounts) => {
    const accountBudgets = {};
    
    for (const account of accounts) {
        const { data, error } = await supabase
            .from('budgets')
            .select('*')
            .eq('account_id', account.id);

        if (error) {
            console.error('Error fetching budgets:', error);
            continue;
        }

        accountBudgets[account.id] = data;
    }

    allBudgets.set(accountBudgets);
    
    if (accounts.length > 0) {
        budgets.set(accountBudgets[accounts[0].id] || []);
    }
};

export const switchActiveAccountData = (accountId) => {
    allTransactions.subscribe(transactions_data => {
        transactions.set(transactions_data[accountId] || []);
    })();

    allBudgets.subscribe(budgets_data => {
        budgets.set(budgets_data[accountId] || []);
    })();
}; 