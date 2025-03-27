import { activeAccount } from '$lib/stores/accounts.js';
import { browser } from '$app/environment';
import { supabase } from '$lib/supabase';
import { writable } from 'svelte/store';

function createCategoriesStore() {
    const { subscribe, set, update } = writable([]);
    let subscription = null;
    let currentUserId = null;

    const setupRealtimeSubscription = (UserId) => {
        if (!browser || !supabase || !UserId) return;
        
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
                    filter: `user_id=eq.${UserId}`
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

    const fetchCategories = async (UserId) => {
        if (!browser || !supabase || !UserId) return;
        
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .eq('user_id', UserId)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching categories:', error);
            return;
        }

        set(data || []);
        setupRealtimeSubscription(UserId);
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
            currentUserId = account?.user_id;
            if (currentUserId) {
                fetchCategories(currentUserId);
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
            
            if (currentUserId) {
                fetchCategories(currentUserId);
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