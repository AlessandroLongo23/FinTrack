import { writable } from 'svelte/store';
import { supabase } from '$lib/supabase';
import { activeAccount } from './accounts.js';
import { browser } from '$app/environment';

function createTransactionsStore() {
    const { subscribe, set, update } = writable([]);
    let subscription = null;
    let currentAccountId = null;

    const setupRealtimeSubscription = (accountId) => {
        if (!browser || !supabase || !accountId) return;
        
        // Clean up existing subscription if any
        if (subscription) {
            subscription.unsubscribe();
        }

        // Set up new subscription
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
                    // Handle different types of changes
                    switch (payload.eventType) {
                        case 'INSERT':
                            update(transactions => [...transactions, payload.new]);
                            break;
                        case 'UPDATE':
                            update(transactions => 
                                transactions.map(t => 
                                    t.id === payload.new.id ? payload.new : t
                                )
                            );
                            break;
                        case 'DELETE':
                            update(transactions => 
                                transactions.filter(t => t.id !== payload.old.id)
                            );
                            break;
                    }
                }
            )
            .subscribe();
    };

    const fetchTransactions = async (accountId) => {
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

        set(data || []);
        setupRealtimeSubscription(accountId);
    };
    
    const fetchAllTransactions = async () => {
        if (!browser || !supabase) return;
        
        const { data, error } = await supabase
            .from('transactions')
            .select('*')
            .order('date', { ascending: false });

        if (error) {
            console.error('Error fetching all transactions:', error);
            return;
        }

        set(data || []);
    };

    if (browser) {
        activeAccount.subscribe(account => {
            currentAccountId = account?.id;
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
        destroy: () => {
            if (subscription) {
                subscription.unsubscribe();
                subscription = null;
            }
        }
    };
}

export const transactions = createTransactionsStore();