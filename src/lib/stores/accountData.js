import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';
import { transactions } from '$lib/stores/transactions.js';
import { budgets } from '$lib/stores/budgets.js';
import { activeAccount } from '$lib/stores/accounts.js';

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
    
    // The transactions store will be updated via its subscription to activeAccount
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
    
    // The budgets store will be updated via its subscription to activeAccount
};

export const switchActiveAccountData = (accountId) => {
    // Update the active account, which will trigger the transactions and budgets stores
    // to refresh via their subscriptions to activeAccount
    activeAccount.update(current => {
        if (current && current.id === accountId) {
            return current; // No change needed
        }
        // Find the account with this ID and set it as active
        // This will be handled by the activeAccount subscribers
        return { ...current, id: accountId };
    });
}; 