import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';
import { activeAccount } from '$lib/stores/accounts.js';

export const allTransactions = writable({});
export const allBudgets = writable({});
export const allCategories = writable({});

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
};

export const loadAllCategories = async (accounts) => {
    console.log(accounts)
    
    const { data, error } = await supabase
        .from('categories')
        .select('*')

    if (error)
        console.error('Error fetching categories:', error);

    console.log(data);

    allCategories.set(data);
};

export const switchActiveAccountData = (accountId) => {
    activeAccount.update(current => {
        if (current && current.id === accountId) {
            return current;
        }
        return { ...current, id: accountId };
    });
}; 