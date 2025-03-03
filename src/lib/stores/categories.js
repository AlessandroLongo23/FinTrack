import { activeAccount } from '$lib/stores/accounts.js';
import { browser } from '$app/environment';
import { supabase } from '$lib/supabase';
import { writable } from 'svelte/store';

function createCategoriesStore() {
    const { subscribe, set, update } = writable([]);
    let subscription = null;
    let currentAccountId = null;

    const setupRealtimeSubscription = (accountId) => {
        if (!browser || !supabase || !accountId) return;
        
        if (subscription) {
            subscription.unsubscribe();
        }

        subscription = supabase
            .channel('categories_channel')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'categories',
                    filter: `account_id=eq.${accountId}`
                },
                async (payload) => {
                    switch (payload.eventType) {
                        case 'INSERT':
                            update(categories => [...categories, payload.new]);
                            break;
                        case 'UPDATE':
                            update(categories => 
                                categories.map(c => 
                                    c.id === payload.new.id ? payload.new : c
                                )
                            );
                            break;
                        case 'DELETE':
                            update(categories => 
                                categories.filter(c => c.id !== payload.old.id)
                            );
                            break;
                    }
                }
            )
            .subscribe();
    };

    const fetchCategories = async (accountId) => {
        if (!browser || !supabase || !accountId) return;
        
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .eq('account_id', accountId)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching categories:', error);
            return;
        }

        set(data || []);
        setupRealtimeSubscription(accountId);
    };

    const fetchAllCategories = async () => {
        if (!browser || !supabase) return;
        
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching all categories:', error);
            return;
        }

        set(data || []);
    };

    if (browser) {
        activeAccount.subscribe(account => {
            currentAccountId = account?.id;
            if (currentAccountId) {
                fetchCategories(currentAccountId);
            } else {
                fetchAllCategories();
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
                fetchCategories(currentAccountId);
            } else {
                fetchAllCategories();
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

export const categories = createCategoriesStore();
export const activeCategory = writable(null);