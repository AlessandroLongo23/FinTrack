import { writable } from 'svelte/store';
import { supabase } from '$lib/supabase';
import { activeAccount } from './accounts';
import { browser } from '$app/environment';
import type { Budget, BudgetsStore } from '$lib/types';
import type { RealtimeChannel } from '@supabase/supabase-js';

function createBudgetsStore(): BudgetsStore {
    const { subscribe, set, update } = writable<Budget[]>([]);
    let subscription: RealtimeChannel | null = null;
    let currentAccountId: string | null = null;

    const setupRealtimeSubscription = (accountId: string): void => {
        if (!browser || !supabase || !accountId) return;

        if (subscription) {
            subscription.unsubscribe();
        }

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
                    switch (payload.eventType) {
                        case 'INSERT':
                            update(budgets => [...budgets, payload.new as Budget]);
                            break;
                        case 'UPDATE':
                            update(budgets =>
                                budgets.map(b =>
                                    b.id === (payload.new as Budget).id ? payload.new as Budget : b
                                )
                            );
                            break;
                        case 'DELETE':
                            update(budgets =>
                                budgets.filter(b => b.id !== (payload.old as { id: string }).id)
                            );
                            break;
                    }
                }
            )
            .subscribe();
    };

    const fetchBudgets = async (accountId: string): Promise<void> => {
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

        set((data as Budget[]) || []);
        setupRealtimeSubscription(accountId);
    };

    if (browser) {
        activeAccount.subscribe(account => {
            currentAccountId = account?.id ?? null;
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
        update,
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
