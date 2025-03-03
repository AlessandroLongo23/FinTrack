import { writable, get } from 'svelte/store';
import { supabase } from '$lib/supabase';
import { browser } from '$app/environment';

// Active account store with initial null value
export const activeAccount = writable(null);

function createAccountsStore() {
    const { subscribe, set, update } = writable([]);
    let subscription = null;
    let initialized = false;

    const setupRealtimeSubscription = () => {
        if (!browser || !supabase) return;
        
        // Clean up existing subscription if any
        if (subscription) {
            subscription.unsubscribe();
        }

        // Set up new subscription
        subscription = supabase
            .channel('accounts_channel')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'accounts'
                },
                async (payload) => {
                    // Handle different types of changes
                    switch (payload.eventType) {
                        case 'INSERT':
                            update(accounts => {
                                const newAccounts = [...accounts, payload.new];
                                // If no active account, set the first one as active
                                if (!get(activeAccount) && newAccounts.length === 1) {
                                    activeAccount.set(payload.new);
                                }
                                return newAccounts;
                            });
                            break;
                        case 'UPDATE':
                            update(accounts => 
                                accounts.map(a => 
                                    a.id === payload.new.id ? payload.new : a
                                )
                            );
                            // Update active account if it was modified
                            activeAccount.update(current => 
                                current?.id === payload.new.id ? payload.new : current
                            );
                            break;
                        case 'DELETE':
                            update(accounts => {
                                const remainingAccounts = accounts.filter(a => a.id !== payload.old.id);
                                // If active account was deleted, switch to another if available
                                activeAccount.update(current => {
                                    if (current?.id === payload.old.id) {
                                        return remainingAccounts.length > 0 ? remainingAccounts[0] : null;
                                    }
                                    return current;
                                });
                                return remainingAccounts;
                            });
                            break;
                    }
                }
            )
            .subscribe();
    };

    // Initial fetch of accounts
    const fetchAccounts = async () => {
        if (!browser || !supabase) return;
        
        const { data, error } = await supabase
            .from('accounts')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching accounts:', error);
            return;
        }

        set(data || []);
        
        // Set first account as active if no active account is set
        if (!get(activeAccount) && data && data.length > 0) {
            activeAccount.set(data[0]);
        }
        
        setupRealtimeSubscription();
        initialized = true;
    };

    // Initialize the store when in browser
    if (browser) {
        fetchAccounts();
    }

    return {
        subscribe,
        refresh: fetchAccounts,
        isInitialized: () => initialized,
        destroy: () => {
            if (subscription) {
                subscription.unsubscribe();
                subscription = null;
            }
        }
    };
}

export const accounts = createAccountsStore();