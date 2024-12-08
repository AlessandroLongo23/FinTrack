import { writable } from 'svelte/store';

export const user = writable({
    name: 'Alessandro',
    email: 'longoa02@gmail.com',
    password: 'password'
});
