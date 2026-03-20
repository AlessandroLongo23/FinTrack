import { notificationPopup } from '$lib/stores/notificationPopup';
import { supabase } from '$lib/supabase';
import { budgets } from '$lib/stores/budgets';
import type { Budget } from '$lib/types';

export const loadBudgets = async (accountId: string): Promise<Budget[] | undefined> => {
    if (!supabase) return;
    const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('account_id', accountId);

    if (error) {
        console.error('Error fetching budgets:', error);
        notificationPopup.error('Error fetching budgets!');
        return;
    }

    return data as Budget[];
};

export const addBudget = async (budget: Partial<Budget>, accountId: string): Promise<void> => {
    if (!supabase) return;
    try {
        const { data, error } = await supabase
            .from('budgets')
            .insert({
                account_id: accountId,
                name: budget.name,
                hex_color: budget.hex_color,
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
            return [...currentBudgets, (data as Budget[])[0]];
        });

        notificationPopup.success('Budget added successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error adding budget!');
    }
};

export const deleteBudget = async (budget: Budget): Promise<void> => {
    if (!supabase) return;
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
            return currentBudgets.filter(b => b.id !== budget.id);
        });

        notificationPopup.success('Budget deleted successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error deleting budget!');
    }
};

export const updateBudget = async (budget: Budget): Promise<void> => {
    if (!supabase) return;
    try {
        const { error } = await supabase
            .from('budgets')
            .update({
                name: budget.name,
                amount: budget.amount,
                startDate: budget.startDate,
                endDate: budget.endDate,
                hex_color: budget.hex_color
            })
            .eq('id', budget.id);

        if (error) {
            console.error(error);
            notificationPopup.error('Error updating budget!');
        }

        budgets.update(currentBudgets => {
            return currentBudgets.map(b => b.id === budget.id ? budget : b);
        });

        notificationPopup.success('Budget updated successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error updating budget!');
    }
};

export const reorderBudgets = async (reorderedBudgets: Budget[]): Promise<void> => {
    if (!supabase) return;
    try {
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
