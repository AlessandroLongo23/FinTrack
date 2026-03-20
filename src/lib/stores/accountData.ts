import { supabase } from '$lib/supabase';
import { writable } from 'svelte/store';
import { activeAccount } from '$lib/stores/accounts';
import type { Account, Transaction, Budget, Category } from '$lib/types';

export const allTransactions = writable<Record<string, Transaction[]>>({});
export const allBudgets = writable<Record<string, Budget[]>>({});
export const allCategories = writable<Category[] | null>(null);

export const loadAllTransactions = async (accounts: Account[]): Promise<void> => {
    if (!supabase) return;
    const accountTransactions: Record<string, Transaction[]> = {};

    for (const account of accounts) {
        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('account_id', account.id);

        if (error) {
            console.error('Error fetching transactions:', error);
            continue;
        }

        accountTransactions[account.id] = data as Transaction[];
    }

    allTransactions.set(accountTransactions);
};

export const loadAllBudgets = async (accounts: Account[]): Promise<void> => {
    if (!supabase) return;
    const accountBudgets: Record<string, Budget[]> = {};

    for (const account of accounts) {
        const { data, error } = await supabase
            .from('budgets')
            .select('*')
            .eq('account_id', account.id);

        if (error) {
            console.error('Error fetching budgets:', error);
            continue;
        }

        accountBudgets[account.id] = data as Budget[];
    }

    allBudgets.set(accountBudgets);
};

export const loadAllCategories = async (_accounts: Account[]): Promise<void> => {
    if (!supabase) return;
    const { data, error } = await supabase
        .from('categories')
        .select('*');

    if (error)
        console.error('Error fetching categories:', error);

    allCategories.set(data as Category[]);
};

export const switchActiveAccountData = (accountId: string): void => {
    activeAccount.update(current => {
        if (current && current.id === accountId) {
            return current;
        }
        return { ...current, id: accountId } as Account;
    });
};
