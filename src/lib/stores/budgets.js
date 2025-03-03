import { writable } from 'svelte/store';
import { supabase } from '$lib/supabase';
import { activeAccount } from './accounts.js';
import { browser } from '$app/environment';

function createBudgetsStore() {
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
            .channel('budgets_channel')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'budgets',
                    filter: `account_id=eq.${accountId}`
                },
                async (payload) => {
                    // Handle different types of changes
                    switch (payload.eventType) {
                        case 'INSERT':
                            update(budgets => [...budgets, payload.new]);
                            break;
                        case 'UPDATE':
                            update(budgets => 
                                budgets.map(b => 
                                    b.id === payload.new.id ? payload.new : b
                                )
                            );
                            break;
                        case 'DELETE':
                            update(budgets => 
                                budgets.filter(b => b.id !== payload.old.id)
                            );
                            break;
                    }
                }
            )
            .subscribe();
    };

    // Initial fetch of budgets
    const fetchBudgets = async (accountId) => {
        if (!browser || !supabase || !accountId) return;
        
        const { data, error } = await supabase
            .from('budgets')
            .select('*')
            .eq('account_id', accountId)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching budgets:', error);
            return;
        }

        set(data || []);
        setupRealtimeSubscription(accountId);
    };

    // Subscribe to active account changes only in browser
    if (browser) {
        activeAccount.subscribe(account => {
            currentAccountId = account?.id;
            if (currentAccountId) {
                fetchBudgets(currentAccountId);
            } else {
                set([]);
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
            if (currentAccountId) {
                fetchBudgets(currentAccountId);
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

export const budgets = createBudgetsStore();