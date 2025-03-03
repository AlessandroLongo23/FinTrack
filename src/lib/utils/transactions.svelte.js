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
    const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('account_id', accountId);

    if (error) {
        console.error('Error fetching transactions:', error);
        notificationPopup.error('Error fetching transactions!');
        return;
    }

    return data;
}

export const addTransaction = async (transaction) => {
    try {
        const { data, error } = await supabase
            .from('transactions')
            .insert({
                account_id: transaction.account_id,
                income: transaction.income,
                amount: transaction.amount,
                title: transaction.title,
                date: transaction.date,
                hexColor: transaction.hexColor,
                category_name: transaction.category_name,
                subcategory_name: transaction.subcategory_name,
            })
            .select();

        if (error) {
            console.error('Error adding transaction:', error);
            notificationPopup.error('Error adding transaction!');
        } else {
            await updateAccountBalance(transaction.account_id);
        }

        transactions.update(currentTransactions => {
            const newTransactions = [...currentTransactions, transaction];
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
        // Check if the transaction is being moved to a different account
        const isMovingAccounts = transaction.originalAccountId && transaction.originalAccountId !== transaction.account_id;
        
        // Remove the originalAccountId property before sending to Supabase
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
            // Update the balance of the current account
            await updateAccountBalance(transaction.account_id);
            
            // If the transaction was moved from another account, update that account's balance too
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
