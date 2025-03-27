import { supabase } from '$lib/supabase.js';
import { notificationPopup } from '$lib/stores/notificationPopup.js';
import { transactions } from '$lib/stores/transactions.js';

const updateAccountBalance = async (accountId) => {
    try {
        const { data: accountTransactions, error: fetchError } = await supabase
            .from('transactions')
            .select('amount, income')
            .eq('account_id', accountId);

        if (fetchError) {
            console.error('Error fetching transactions for balance update:', fetchError);
            notificationPopup.error('Error fetching transactions for balance update!');
            return;
        }

        const balance = accountTransactions.reduce((total, transaction) => {
            return total + (transaction.income ? transaction.amount : -transaction.amount);
        }, 0);

        const { error: updateError } = await supabase
            .from('accounts')
            .update({ balance })
            .eq('id', accountId);

        if (updateError) {
            console.error('Error updating account balance:', updateError);
            notificationPopup.error('Error updating account balance!');
        }
    } catch (error) {
        console.error('Error in updateAccountBalance:', error);
        notificationPopup.error('Error in updateAccountBalance!');
    }
};

export const loadTransactions = async (accountId) => {
    // If accountId is not provided, fetch all transactions
    const query = supabase
        .from('transactions')
        .select(`
            *,
            category:categories(*)
        `);
        
    // If accountId is provided, filter by account
    if (accountId) {
        query.eq('account_id', accountId);
    }
    
    const { data, error } = await query;

    if (error) {
        console.error('Error fetching transactions:', error);
        notificationPopup.error('Error fetching transactions!');
        return;
    }

    // Transform data to maintain compatibility with old format
    const transformedData = data.map(transaction => ({
        ...transaction,
        category_name: transaction.category?.name,
        subcategory_name: transaction.category?.subcategory_name,
        hex_color: transaction.category?.hex_color
    }));

    return transformedData;
}

export const addTransaction = async (t) => {
    try {
        let categoryId = t.category_id;

        // Check if category_id is empty
        if (!categoryId || categoryId === '') {
            // Generate a random hex color
            const randomHexColor = `0xff${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`;
            
            // Create a new category
            const { data: newCategory, error: categoryError } = await supabase
                .from('categories')
                .insert({
                    name: t.category_name || 'Uncategorized',
                    subcategory_name: t.subcategory_name || '',
                    hex_color: randomHexColor
                })
                .select();

            if (categoryError) {
                console.error('Error creating new category:', categoryError);
                notificationPopup.error('Error creating new category!');
                return;
            }

            // Use the new category ID
            categoryId = newCategory[0].id;
        }

        const { data, error } = await supabase
            .from('transactions')
            .insert({
                account_id: t.account_id,
                income: t.income,
                amount: t.amount,
                title: t.title,
                date: t.date,
                category_id: categoryId,
            })
            .select();

        if (error) {
            console.error('Error adding transaction:', error);
            notificationPopup.error('Error adding transaction!');
        } else {
            await updateAccountBalance(t.account_id);
        }

        transactions.update(currentTransactions => {
            const newTransactions = [...currentTransactions, t];
            return newTransactions;
        });

        notificationPopup.success('Transaction added successfully!');
    } catch (error) {
        console.error('Error adding transaction:', error);
        notificationPopup.error('Error adding transaction!');
    }
}

export const updateTransaction = async (transaction) => {
    try {   
        const isMovingAccounts = transaction.originalAccountId && transaction.originalAccountId !== transaction.account_id;
        
        const originalAccountId = transaction.originalAccountId;
        if (isMovingAccounts) {
            delete transaction.originalAccountId;
        }
        
        const { error } = await supabase
            .from('transactions')
            .update(transaction)
            .eq('id', transaction.id);

        if (error) {
            console.error('Error updating transaction:', error);
            notificationPopup.error('Error updating transaction!');
        } else {
            await updateAccountBalance(transaction.account_id);
            
            if (isMovingAccounts) {
                await updateAccountBalance(originalAccountId);
                notificationPopup.success('Transaction moved successfully!');
            } else {
                notificationPopup.success('Transaction updated successfully!');
            }
        }
    } catch (error) {
        console.error('Error updating transaction:', error);
        notificationPopup.error('Error updating transaction!');
    }
}

export const deleteTransaction = async (transaction) => {
    try {   
        const { error } = await supabase
            .from('transactions')
            .delete()
            .eq('id', transaction.id);

        if (error) {
            console.error('Error deleting transaction:', error);
            notificationPopup.error('Error deleting transaction!');
        } else {
            await updateAccountBalance(transaction.account_id);
        }

        transactions.update(currentTransactions => {
            const newTransactions = currentTransactions.filter(t => t.id !== transaction.id);
            return newTransactions;
        });

        notificationPopup.success('Transaction deleted successfully!');
    } catch (error) {
        console.error('Error deleting transaction:', error);
        notificationPopup.error('Error deleting transaction!');
    }
}
