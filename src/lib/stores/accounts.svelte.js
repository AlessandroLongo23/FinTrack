import { switchActiveAccountData } from '$lib/stores/accountData.svelte.js';
import { notificationPopup } from '$lib/stores/notificationPopup';
import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';

export const accounts = writable([]);
export const activeAccount = writable(null);

export const loadAccounts = async (user_id) => {
    const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('user_id', user_id);

    if (error) {
        console.error('Error fetching accounts:', error);
        notificationPopup.error('Error fetching accounts!');
    }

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
            const accountWithHighestBalance = accountsList.reduce((prev, curr) => {
                return Math.abs(prev.balance || 0) > Math.abs(curr.balance || 0) ? prev : curr;
            });
            activeAccount.set(accountWithHighestBalance);
            switchActiveAccountData(accountWithHighestBalance.id);
        }
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error initializing accounts!');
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
            notificationPopup.error('Error adding account!');
            return;
        }

        accounts.update(currentAccounts => {
            const newAccounts = [...currentAccounts, data[0]];

            if (newAccounts.length === 1) {
                activeAccount.set(data[0]);
            }
            return newAccounts;
        });

        notificationPopup.success('Account added successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error adding account!');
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
            notificationPopup.error('Error editing account!');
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

        notificationPopup.success('Account updated successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error editing account!');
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
            notificationPopup.error('Error deleting account!');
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

        notificationPopup.success('Account deleted successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error deleting account!');
    }
}