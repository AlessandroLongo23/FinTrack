import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';

export const budgets = writable([]);

export const loadBudgets = async (accountId) => {
    const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('account_id', accountId);

    if (error) 
        console.error('Error fetching budgets:', error);

    budgets.set(data);
}

export const addBudget = async (budget, accountId) => {
    try {
        let { data, error } = await supabase
            .from('budgets')
            .insert({
                account_id: accountId,
                name: budget.name,
                hexColor: budget.hexColor,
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

export const deleteBudget = async (budget) => {
    try {
        const { error } = await supabase
            .from('budgets')
            .delete()
            .eq('id', budget.id);

        if (error) {
            console.error(error);
            return;
        }

        budgets.update(currentBudgets => {
            const newBudgets = currentBudgets.filter(b => b.id !== budget.id);
            return newBudgets;
        });
    } catch (error) {
        console.error(error);
    }
}

export const updateBudget = async (budget) => {
    try {
        const { error } = await supabase
            .from('budgets')
			.update({
				name: budget.name,
				amount: budget.amount,
				startDate: budget.startDate,
				endDate: budget.endDate,
				hexColor: budget.hexColor
			})
			.eq('id', budget.id);

		if (error)
			console.error(error);

        budgets.update(currentBudgets => {
            const newBudgets = currentBudgets.map(b => b.id === budget.id ? budget : b);
            return newBudgets;
        });
    } catch (error) {
        console.error(error);
    }
}
