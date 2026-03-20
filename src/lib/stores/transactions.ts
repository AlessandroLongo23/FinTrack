import { writable } from 'svelte/store';
import { supabase } from '$lib/supabase';
import { activeAccount } from './accounts';
import { browser } from '$app/environment';
import type { Transaction, TransactionsStore } from '$lib/types';
import type { RealtimeChannel } from '@supabase/supabase-js';

function createTransactionsStore(): TransactionsStore {
    const { subscribe, set, update } = writable<Transaction[]>([]);
    let subscription: RealtimeChannel | null = null;
    let currentAccountId: string | null = null;

    const setupRealtimeSubscription = (accountId: string): void => {
        if (!browser || !supabase || !accountId) return;

        if (subscription) {
            subscription.unsubscribe();
        }

        subscription = supabase
            .channel('transactions_channel')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'transactions',
                    filter: `account_id=eq.${accountId}`
                },
                async (payload) => {
                    switch (payload.eventType) {
                        case 'INSERT':
                            update(transactions => [...transactions, payload.new as Transaction]);
                            break;
                        case 'UPDATE':
                            update(transactions =>
                                transactions.map(t =>
                                    t.id === (payload.new as Transaction).id ? payload.new as Transaction : t
                                )
                            );
                            break;
                        case 'DELETE':
                            update(transactions =>
                                transactions.filter(t => t.id !== (payload.old as { id: string }).id)
                            );
                            break;
                    }
                }
            )
            .subscribe();
    };

    const fetchTransactions = async (accountId: string): Promise<void> => {
        if (!browser || !supabase || !accountId) return;

        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('account_id', accountId)
            .order('date', { ascending: false });

        if (error) {
            console.error('Error fetching transactions:', error);
            return;
        }

        set((data as Transaction[]) || []);
        setupRealtimeSubscription(accountId);
    };

    const fetchAllTransactions = async (): Promise<void> => {
        if (!browser || !supabase) return;

        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .order('date', { ascending: false });

        if (error) {
            console.error('Error fetching all transactions:', error);
            return;
        }

        set((data as Transaction[]) || []);
    };

    if (browser) {
        activeAccount.subscribe(account => {
            currentAccountId = account?.id ?? null;
            if (currentAccountId) {
                fetchTransactions(currentAccountId);
            } else {
                fetchAllTransactions();
                if (subscription) {
                    subscription.unsubscribe();
                    subscription = null;
                }
            }
        });
    }

    return {
        subscribe,
        refresh: () => {
            if (!browser || !supabase) return;

            if (currentAccountId) {
                fetchTransactions(currentAccountId);
            } else {
                fetchAllTransactions();
            }
        },
        update,
        destroy: () => {
            if (subscription) {
                subscription.unsubscribe();
                subscription = null;
            }
        }
    };
}

export const transactions: TransactionsStore = createTransactionsStore();
