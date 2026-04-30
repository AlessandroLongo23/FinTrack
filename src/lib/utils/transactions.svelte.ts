import { supabase } from '$lib/supabase';
import { notificationPopup } from '$lib/stores/notificationPopup';
import { transactions } from '$lib/stores/transactions';
import type { Transaction, TransactionWithCategory } from '$lib/types';

const updateAccountBalance = async (accountId: string): Promise<void> => {
    if (!supabase) return;
    try {
        const PAGE_SIZE = 1000;
        const accountTransactions: Pick<Transaction, 'amount' | 'income'>[] = [];
        let from = 0;

        while (true) {
            const { data, error: fetchError } = await supabase
                .from('transactions')
                .select('amount, income')
                .eq('account_id', accountId)
                .range(from, from + PAGE_SIZE - 1);

            if (fetchError) {
                console.error('Error fetching transactions for balance update:', fetchError);
                notificationPopup.error('Error fetching transactions for balance update!');
                return;
            }

            accountTransactions.push(...(data as Pick<Transaction, 'amount' | 'income'>[]));
            if (data.length < PAGE_SIZE) break;
            from += PAGE_SIZE;
        }

        const balance = accountTransactions.reduce(
            (total, transaction) => {
                return total + (transaction.income ? transaction.amount : -transaction.amount);
            },
            0
        );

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

export const loadTransactions = async (accountId?: string): Promise<TransactionWithCategory[] | undefined> => {
    if (!supabase) return;
    const query = supabase
        .from('transactions')
        .select(`
            *,
            category:categories(*)
        `);

    if (accountId) {
        query.eq('account_id', accountId);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching transactions:', error);
        notificationPopup.error('Error fetching transactions!');
        return;
    }

    const transformedData = (data as TransactionWithCategory[]).map(transaction => ({
        ...transaction,
        category_name: transaction.category?.name,
        subcategory_name: transaction.category?.subcategory_name,
        hex_color: transaction.category?.hex_color
    }));

    return transformedData;
};

interface TransactionInput {
    account_id: string;
    income: boolean;
    amount: number;
    title: string;
    date: string;
    excluded?: boolean;
    category_id?: string | null;
    category_name?: string;
    subcategory_name?: string;
}

export const addTransaction = async (t: TransactionInput): Promise<void> => {
    if (!supabase) return;
    try {
        let categoryId = t.category_id;

        if (!categoryId || categoryId === '') {
            const randomHexColor = `0xff${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`;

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

            categoryId = (newCategory as { id: string }[])[0].id;
        }

        const { error } = await supabase
            .from('transactions')
            .insert({
                account_id: t.account_id,
                income: t.income,
                amount: t.amount,
                title: t.title,
                date: t.date,
                excluded: t.excluded ?? false,
                category_id: categoryId,
            })
            .select();

        if (error) {
            console.error('Error adding transaction:', error);
            notificationPopup.error('Error adding transaction!');
            return;
        }

        await updateAccountBalance(t.account_id);

        transactions.update(currentTransactions => {
            return [...currentTransactions, t as unknown as Transaction];
        });

        notificationPopup.success('Transaction added successfully!');
    } catch (error) {
        console.error('Error adding transaction:', error);
        notificationPopup.error('Error adding transaction!');
    }
};

interface TransactionUpdate extends Transaction {
    originalAccountId?: string;
}

export const updateTransaction = async (transaction: TransactionUpdate): Promise<void> => {
    if (!supabase) return;
    try {
        const isMovingAccounts = transaction.originalAccountId && transaction.originalAccountId !== transaction.account_id;

        const originalAccountId = transaction.originalAccountId;
        const { originalAccountId: _, ...transactionData } = transaction;

        const { error } = await supabase
            .from('transactions')
            .update(transactionData)
            .eq('id', transaction.id);

        if (error) {
            console.error('Error updating transaction:', error);
            notificationPopup.error('Error updating transaction!');
        } else {
            await updateAccountBalance(transaction.account_id);

            if (isMovingAccounts && originalAccountId) {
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
};

export const deleteTransaction = async (transaction: Transaction): Promise<void> => {
    if (!supabase) return;
    try {
        const { error } = await supabase
            .from('transactions')
            .delete()
            .eq('id', transaction.id);

        if (error) {
            console.error('Error deleting transaction:', error);
            notificationPopup.error('Error deleting transaction!');
            return;
        }

        await updateAccountBalance(transaction.account_id);

        transactions.update(currentTransactions => {
            return currentTransactions.filter(t => t.id !== transaction.id);
        });

        notificationPopup.success('Transaction deleted successfully!');
    } catch (error) {
        console.error('Error deleting transaction:', error);
        notificationPopup.error('Error deleting transaction!');
    }
};
