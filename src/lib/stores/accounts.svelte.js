import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';

export const accounts = writable([]);
export const activeAccount = writable(null);

export const loadAccounts = async (user_id) => {
    const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('user_id', user_id);

    if (error)
        console.error('Error fetching accounts:', error);

    accounts.set(data);
}

export const initializeAccounts = async (user) => {
    try {
        await loadAccounts(user.id);

        let accountsList;
        accounts.subscribe(value => {
            accountsList = value;
        });

        if (accountsList?.length > 0) {
            activeAccount.set(accountsList[0]); 
        }
    } catch (error) {
        console.error(error);
    }
}

export const addAccount = async (account, user) => {
    try {
        let { data, error } = await supabase
            .from('accounts')
            .insert({
                user_id: user.id,
                name: account.name,
                type: account.type,
                hexColor: account.hexColor,
            })
            .select();

        if (error) {
            console.error(error);
            return;
        }

        accounts.update(currentAccounts => {
            const newAccounts = [...currentAccounts, data[0]];

            if (newAccounts.length === 1) {
                activeAccount.set(data[0]);
            }
            return newAccounts;
        });
    } catch (error) {
        console.error(error);
    }
}

export const editAccount = async (account) => {
    try {
        const { error } = await supabase
            .from('accounts')
            .update({
                name: account.name,
                type: account.type,
                hexColor: account.hexColor
            })
            .eq('id', account.id);

        if (error) {
            console.error(error);
            return;
        }

        accounts.update(currentAccounts => {
            const updatedAccounts = currentAccounts.map(a => 
                a.id === account.id ? account : a
            );
            return updatedAccounts;
        });

        activeAccount.update(current => {
            if (current && current.id === account.id) {
                return account;
            }
            return current;
        });
    } catch (error) {
        console.error(error);
    }
}

export const deleteAccount = async (account) => {
    try {
        const { error } = await supabase
            .from('accounts')
            .delete()
            .eq('id', account.id);

        if (error) {
            console.error(error);
            return;
        }

        accounts.update(currentAccounts => {
            const remainingAccounts = currentAccounts.filter(a => a.id !== account.id);
            if (remainingAccounts.length > 0) {
                activeAccount.update(current => {
                    if (current && current.id === account.id) {
                        activeAccount.set(remainingAccounts[0]);
                    }
                    return current;
                });
            } else {
                activeAccount.set(null);
            }
            return remainingAccounts;
        });
    } catch (error) {
        console.error(error);
    }
}