import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';

export const transactions = writable([]);

export const loadTransactions = async (accountId) => {
    const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('account_id', accountId);

    if (error)
        console.error('Error fetching transactions:', error);

    transactions.set(data);
}

export const addTransaction = async (transaction) => {
    try {
        const { data, error } = await supabase
            .from('transactions')
            .insert({
                account_id: transaction.account_id,
                income: transaction.isIncome,
                amount: transaction.amount,
                title: transaction.title,
                date: transaction.date,
                category_name: transaction.categoryName,
                subcategory_name: transaction.subCategoryName,
            })
            .select();

        if (error) {
            console.error('Error adding transaction:', error);
        } else {
            console.log('Transaction added:', data);
        }

        transactions.update(currentTransactions => {
            const newTransactions = [...currentTransactions, transaction];
            return newTransactions;
        });
    } catch (error) {
        console.error('Error adding transaction:', error);
    }
}

export const updateTransaction = async (transaction) => {
    try {
        const { error } = await supabase
            .from('transactions')
            .update(transaction)
            .eq('id', transaction.id);

        if (error) {
            console.error('Error updating transaction:', error);
        } else {
            console.log('Transaction updated:', transaction);
        }

        transactions.update(currentTransactions => {
            const newTransactions = currentTransactions.map(t => t.id === transaction.id ? transaction : t);
            return newTransactions;
        });
    } catch (error) {
        console.error('Error updating transaction:', error);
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
        } else {
            console.log('Transaction deleted:', transaction);
        }

        transactions.update(currentTransactions => {
            const newTransactions = currentTransactions.filter(t => t.id !== transaction.id);
            return newTransactions;
        });
    } catch (error) {
        console.error('Error deleting transaction:', error);
    }
}
