import { activeAccount } from '$lib/stores/accounts';
import { browser } from '$app/environment';
import { supabase } from '$lib/supabase';
import { writable } from 'svelte/store';
import type { Category, CategoriesStore } from '$lib/types';
import type { RealtimeChannel } from '@supabase/supabase-js';

function createCategoriesStore(): CategoriesStore {
    const { subscribe, set, update } = writable<Category[]>([]);
    let subscription: RealtimeChannel | null = null;
    let currentUserId: string | null = null;

    const setupRealtimeSubscription = (userId: string): void => {
        if (!browser || !supabase || !userId) return;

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
                    filter: `user_id=eq.${userId}`
                },
                async (payload) => {
                    switch (payload.eventType) {
                        case 'INSERT':
                            update(categories => [...categories, payload.new as Category]);
                            break;
                        case 'UPDATE':
                            update(categories =>
                                categories.map(c =>
                                    c.id === (payload.new as Category).id ? payload.new as Category : c
                                )
                            );
                            break;
                        case 'DELETE':
                            update(categories =>
                                categories.filter(c => c.id !== (payload.old as { id: string }).id)
                            );
                            break;
                    }
                }
            )
            .subscribe();
    };

    const fetchCategories = async (userId: string): Promise<void> => {
        if (!browser || !supabase || !userId) return;

        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching categories:', error);
            return;
        }

        set((data as Category[]) || []);
        setupRealtimeSubscription(userId);
    };

    const fetchAllCategories = async (): Promise<void> => {
        if (!browser || !supabase) return;

        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching all categories:', error);
            return;
        }

        set((data as Category[]) || []);
    };

    if (browser) {
        activeAccount.subscribe(account => {
            currentUserId = account?.user_id ?? null;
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
        update,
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
export const activeCategory = writable<Category | null>(null);
