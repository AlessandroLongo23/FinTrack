import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';

export const budgets = writable([]);

export const fetchBudgets = async (accountId) => {
    const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('account_id', accountId);

    if (error) throw error;

    return data;
}

export const addBudget = async (budget, accountId) => {
    try {
        let { data, error } = await supabase
            .from('budgets')
            .insert({
                account_id: accountId,
                name: budget.name,
                color: budget.color,
                startDate: budget.startDate,
                endDate: budget.endDate,
                amount: budget.amount,
            })
            .select();

        if (error) {
            console.error(error);
            return;
        }

        budgets.update(currentBudgets => {
            const newBudgets = [...currentBudgets, data[0]];
            return newBudgets;
        });
    } catch (error) {
        console.error(error);
    }
}

