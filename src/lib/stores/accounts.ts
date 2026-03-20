import { writable, get } from 'svelte/store';
import { supabase } from '$lib/supabase';
import { browser } from '$app/environment';
import type { Account, AccountsStore } from '$lib/types';
import type { RealtimeChannel } from '@supabase/supabase-js';

export const activeAccount = writable<Account | undefined>(undefined);

function createAccountsStore(): AccountsStore {
    const { subscribe, set, update } = writable<Account[]>([]);
    let subscription: RealtimeChannel | null = null;
    let initialized = false;

    const setupRealtimeSubscription = (): void => {
        if (!browser || !supabase) return;

        if (subscription) {
            subscription.unsubscribe();
        }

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
                    switch (payload.eventType) {
                        case 'INSERT':
                            update((accounts: Account[]): Account[] => {
                                const newAccounts = [...accounts, payload.new as Account];
                                if (!get(activeAccount) && newAccounts.length === 1) {
                                    activeAccount.set(payload.new as Account);
                                }
                                return newAccounts;
                            });
                            break;
                        case 'UPDATE':
                            update((accounts: Account[]): Account[] =>
                                accounts.map(a =>
                                    a.id === (payload.new as Account).id ? payload.new as Account : a
                                )
                            );
                            activeAccount.update((current: Account | undefined): Account | undefined =>
                                current?.id === (payload.new as Account).id ? payload.new as Account : current
                            );
                            break;
                        case 'DELETE':
                            update(accounts => {
                                const remainingAccounts = accounts.filter(a => a.id !== (payload.old as Account).id);
                                activeAccount.update((current: Account | undefined): Account | undefined => {
                                    if (current?.id === (payload.old as Account).id) {
                                        return remainingAccounts.length > 0 ? remainingAccounts[0] : undefined;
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

    const fetchAccounts = async (): Promise<void> => {
        if (!browser || !supabase) return;

        const { data, error } = await supabase
            .from('accounts')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching accounts:', error);
            return;
        }

        set((data as Account[]) || []);

        if (!get(activeAccount) && data && data.length > 0) {
            activeAccount.set(data[0] as Account);
        }

        setupRealtimeSubscription();
        initialized = true;
    };

    if (browser) {
        fetchAccounts();
    }

    return {
        subscribe,
        update,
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
