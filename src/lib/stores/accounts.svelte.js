import { supabase } from '$lib/supabase.js';
import { writable } from 'svelte/store';

export const accountIndex = writable(0);
export const accounts = writable([]);

// export const getAccounts = async (user) => {
//     let { data: accountsData, error } = await supabase
//         .from('accounts')
//         .select('*')
//         .eq('user_id', user.id);

//     if (error) {
//         console.error(error);
//         return;
//     }

//     accounts.set(accountsData);
// }

export const addAccount = async (account, user) => {
    try {
        let { data, error } = await supabase
            .from('accounts')
            .insert({
                user_id: user.id,
                name: account.name,
                type: account.type,
                color: account.color,
            })
            .select();

        if (error) {
            console.error(error);
            return;
        }

        accounts.update(currentAccounts => [...currentAccounts, data[0]]);
    } catch (error) {
        console.error(error);
    }
}

export const editAccount = async (account) => {

}

export const deleteAccount = async (account) => {

}