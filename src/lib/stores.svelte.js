import { writable } from 'svelte/store';

export const accounts = writable([]);
export const accountIndex = writable(0);
export const editing = writable(false);