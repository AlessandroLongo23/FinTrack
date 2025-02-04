import { notificationPopup } from '$lib/stores/notificationPopup';
import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';

export const budgets = writable([]);

export const loadBudgets = async (accountId) => {
    const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('account_id', accountId);

    if (error) {
        console.error('Error fetching budgets:', error);
        notificationPopup.error('Error fetching budgets!');
    }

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
            notificationPopup.error('Error adding budget!');
            return;
        }

        budgets.update(currentBudgets => {
            const newBudgets = [...currentBudgets, data[0]];
            return newBudgets;
        });

        notificationPopup.success('Budget added successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error adding budget!');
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
            notificationPopup.error('Error deleting budget!');
            return;
        }

        budgets.update(currentBudgets => {
            const newBudgets = currentBudgets.filter(b => b.id !== budget.id);
            return newBudgets;
        });

        notificationPopup.success('Budget deleted successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error deleting budget!');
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

		if (error) {
			console.error(error);
            notificationPopup.error('Error updating budget!');
        }

        budgets.update(currentBudgets => {
            const newBudgets = currentBudgets.map(b => b.id === budget.id ? budget : b);
            return newBudgets;
        });

        notificationPopup.success('Budget updated successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error updating budget!');
    }
}

export const reorderBudgets = async (reorderedBudgets) => {
    try {
        budgets.set(reorderedBudgets);

        const { error } = await supabase
            .from('budgets')
            .upsert(
                reorderedBudgets.map((budget, index) => ({
                    id: budget.id,
                    order: index
                }))
            );

        if (error) {
            console.error('Error updating budget order:', error);
            notificationPopup.error('Error updating budget order!');
        }
    } catch (error) {
        console.error('Error reordering budgets:', error);
        notificationPopup.error('Error reordering budgets!');
    }
};
