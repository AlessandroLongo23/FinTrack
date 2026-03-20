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

    const handleRealtimeEvent = (payload: { eventType: string; new: unknown; old: unknown }): void => {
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
    };

    const setupRealtimeSubscription = (accountId?: string): void => {
        if (!browser || !supabase) return;

        if (subscription) {
            subscription.unsubscribe();
        }

        const channel = supabase.channel('transactions_channel');

        if (accountId) {
            channel.on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'transactions', filter: `account_id=eq.${accountId}` },
                handleRealtimeEvent
            );
        } else {
            channel.on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'transactions' },
                handleRealtimeEvent
            );
        }

        subscription = channel.subscribe();
    };

    const fetchTransactions = async (accountId: string): Promise<void> => {
        if (!browser || !supabase || !accountId) return;

        const PAGE_SIZE = 1000;
        const allData: Transaction[] = [];
        let from = 0;

        while (true) {
            const { data, error } = await supabase
                .from('transactions')
                .select('*')
                .eq('account_id', accountId)
                .order('date', { ascending: false })
                .range(from, from + PAGE_SIZE - 1);

            if (error) {
                console.error('Error fetching transactions:', error);
                return;
            }

            allData.push(...(data as Transaction[]));
            if (data.length < PAGE_SIZE) break;
            from += PAGE_SIZE;
        }

        set(allData);
        setupRealtimeSubscription(accountId);
    };

    const fetchAllTransactions = async (): Promise<void> => {
        if (!browser || !supabase) return;

        const PAGE_SIZE = 1000;
        const allData: Transaction[] = [];
        let from = 0;

        while (true) {
            const { data, error } = await supabase
                .from('transactions')
                .select('*')
                .order('date', { ascending: false })
                .range(from, from + PAGE_SIZE - 1);

            if (error) {
                console.error('Error fetching all transactions:', error);
                return;
            }

            allData.push(...(data as Transaction[]));
            if (data.length < PAGE_SIZE) break;
            from += PAGE_SIZE;
        }

        set(allData);
        setupRealtimeSubscription();
    };

    if (browser) {
        activeAccount.subscribe(account => {
            currentAccountId = account?.id ?? null;
            if (currentAccountId) {
                fetchTransactions(currentAccountId);
            } else {
                fetchAllTransactions();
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
